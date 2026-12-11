import {
  collection,
  deleteDoc,
  doc,
  getDocFromServer,
  getDocs,
  getDocsFromServer,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  setDoc,
  writeBatch,
} from "firebase/firestore";
import type { MunicipalityWorkspace } from "../../domain/workspace";
import { parseWorkspaceJSON } from "../persistence/local-storage";
import {
  readAccessProfile,
  readMembership,
  type RelasClient,
} from "./RelasClient";

const REMOTE_WORKSPACE_SCHEMA = "compas-workspace-chunks/v1";
const CHUNK_SIZE = 180_000;
// Keep document batches well below the 10 MiB request limit, including UTF-8 and metadata.
// https://firebase.google.com/docs/firestore/quotas
const MAX_BATCH_WRITES = 8;
// Three bounded requests in parallel reduce the latency of large workspaces
// while preserving the manifest-last, all-fragments-first integrity protocol.
const MAX_CONCURRENT_BATCHES = 3;
const saveQueues = new WeakMap<RelasClient, Map<string, Promise<RemoteWorkspaceRevision>>>();

/** El ID del manifiesto leído identifica la revisión, incluso con fechas iguales. */
export type RemoteWorkspaceRevision = { snapshotId: string } | null;

export interface RemoteSaveProgress {
  phase: "waiting" | "writing" | "confirming" | "saved";
  completedChunks: number;
  totalChunks: number;
}
export type RemoteSaveProgressListener = (progress: RemoteSaveProgress) => void;

interface RemoteWorkspaceManifest {
  schema: typeof REMOTE_WORKSPACE_SCHEMA;
  municipalityId: string;
  snapshotId: string;
  chunkCount: number;
  characterLength: number;
  workspaceUpdatedAt: string;
  savedBy: string;
}

function splitText(value: string): string[] {
  const chunks: string[] = [];
  for (let start = 0; start < value.length; start += CHUNK_SIZE) {
    chunks.push(value.slice(start, start + CHUNK_SIZE));
  }
  return chunks.length > 0 ? chunks : [""];
}

function snapshotId(): string {
  return `${Date.now()}-${crypto.randomUUID()}`;
}

export async function readRemoteWorkspace(
  client: RelasClient,
  municipalityId: string
): Promise<MunicipalityWorkspace | null> {
  return (await readRemoteWorkspaceVersion(client, municipalityId))?.workspace ?? null;
}

export async function readRemoteWorkspaceVersion(
  client: RelasClient,
  municipalityId: string,
): Promise<{ workspace: MunicipalityWorkspace; revision: NonNullable<RemoteWorkspaceRevision> } | null> {
  if (!client.auth.currentUser) return null;
  await readMembership(client, municipalityId);
  const manifestRef = doc(
    client.db,
    "relas_scopes",
    municipalityId,
    "workspace",
    "current"
  );
  const manifestSnapshot = await getDocFromServer(manifestRef);
  if (!manifestSnapshot.exists()) return null;
  const manifest = manifestSnapshot.data() as RemoteWorkspaceManifest;
  if (
    manifest.schema !== REMOTE_WORKSPACE_SCHEMA ||
    manifest.municipalityId !== municipalityId ||
    !manifest.snapshotId ||
    !Number.isInteger(manifest.chunkCount) ||
    manifest.chunkCount < 1
  ) {
    throw new Error("El expediente remoto tiene un manifiesto no compatible.");
  }
  const chunksSnapshot = await getDocsFromServer(
    collection(
      client.db,
      "relas_scopes",
      municipalityId,
      "workspace_versions",
      manifest.snapshotId,
      "chunks"
    )
  );
  const chunks = chunksSnapshot.docs
    .map((entry) => ({
      id: entry.id,
      index: entry.data().index as number,
      content: entry.data().content as string,
    }))
    .sort((a, b) => a.index - b.index);
  if (
    chunks.length !== manifest.chunkCount ||
    chunks.some(
      (chunk, index) =>
        chunk.index !== index || typeof chunk.content !== "string"
    )
  ) {
    throw new Error("El expediente remoto está incompleto.");
  }
  const raw = chunks.map((chunk) => chunk.content).join("");
  if (raw.length !== manifest.characterLength) {
    throw new Error("El expediente remoto no supera la comprobación de integridad.");
  }
  const workspace = parseWorkspaceJSON(raw);
  if (
    workspace === null ||
    workspace.municipality.identity.id !== municipalityId
  ) {
    throw new Error("El expediente remoto no pertenece al ámbito solicitado.");
  }
  return { workspace, revision: { snapshotId: manifest.snapshotId } };
}

/**
 * Avisa de cada revisión publicada del expediente en Firebase (por otro equipo,
 * por la vigilancia programada o por esta misma sesión). Devuelve la función
 * que deja de escuchar. Solo lee el manifiesto, no el expediente.
 */
export function watchRemoteWorkspaceRevision(
  client: RelasClient,
  municipalityId: string,
  onRevision: (snapshotId: string | null) => void,
  onError?: (error: Error) => void,
): () => void {
  if (!client.auth.currentUser) return () => undefined;
  const manifestRef = doc(client.db, "relas_scopes", municipalityId, "workspace", "current");
  return onSnapshot(
    manifestRef,
    { includeMetadataChanges: false },
    (snapshot) => {
      if (snapshot.metadata.hasPendingWrites) return;
      onRevision(snapshot.exists() ? ((snapshot.data() as RemoteWorkspaceManifest).snapshotId ?? null) : null);
    },
    (error) => onError?.(error),
  );
}

export async function saveRemoteWorkspace(
  client: RelasClient,
  workspace: MunicipalityWorkspace,
  onProgress?: RemoteSaveProgressListener,
  expectedRevision?: RemoteWorkspaceRevision | string,
): Promise<NonNullable<RemoteWorkspaceRevision>> {
  let queue = saveQueues.get(client);
  if (!queue) { queue = new Map(); saveQueues.set(client, queue); }
  const key = workspace.municipality.identity.id;
  const pending = queue.get(key);
  if (pending) onProgress?.({ phase: "waiting", completedChunks: 0, totalChunks: 0 });
  const previous = pending ?? Promise.resolve();
  const next = previous.catch(() => undefined).then(() => persistRemoteWorkspace(client, workspace, onProgress, expectedRevision));
  queue.set(key, next);
  try { return await next; } finally { if (queue.get(key) === next) queue.delete(key); }
}

async function persistRemoteWorkspace(
  client: RelasClient,
  workspace: MunicipalityWorkspace,
  onProgress?: RemoteSaveProgressListener,
  expectedRevision?: RemoteWorkspaceRevision | string,
): Promise<NonNullable<RemoteWorkspaceRevision>> {
  const raw = JSON.stringify(workspace);
  const chunks = splitText(raw);
  if (chunks.length > 400) throw new Error('El expediente supera la capacidad de 400 fragmentos de Firebase. Conserva la versión anterior y reduce el tamaño de los archivos.');
  const user = client.auth.currentUser;
  if (!user) throw new Error("Inicia sesión para guardar el expediente remoto.");
  const role = await readMembership(client, workspace.municipality.identity.id);
  if (role === "reader") {
    throw new Error("La cuenta tiene acceso de consulta y no puede guardar.");
  }
  await ensureRemoteScope(client, workspace).catch(() => undefined);
  const id = snapshotId();
  const previous = await readManifest(client, workspace.municipality.identity.id);
  const matches = typeof expectedRevision === "string"
    ? previous?.workspaceUpdatedAt === expectedRevision
    : (previous?.snapshotId ?? null) === (expectedRevision?.snapshotId ?? null);
  if (expectedRevision !== undefined && !matches) {
    throw new Error("Firebase contiene una revisión diferente del expediente. Conserva la copia local y concilia los cambios antes de guardar.");
  }
  if (previous && previous.workspaceUpdatedAt > workspace.updatedAt) {
    throw new Error("Firebase tiene una versión más reciente del expediente. Recupérala y concilia los cambios antes de guardar.");
  }
  const provisional: RemoteWorkspaceManifest = {
    schema: REMOTE_WORKSPACE_SCHEMA,
    municipalityId: workspace.municipality.identity.id,
    snapshotId: id,
    chunkCount: chunks.length,
    characterLength: raw.length,
    workspaceUpdatedAt: workspace.updatedAt,
    savedBy: user.uid,
  };
  onProgress?.({ phase: "writing", completedChunks: 0, totalChunks: chunks.length });
  // Nothing becomes readable as the current expediente until *all* chunk
  // batches have succeeded and the manifest transaction commits.
  for (let start = 0; start < chunks.length; start += MAX_BATCH_WRITES * MAX_CONCURRENT_BATCHES) {
    const attempts: Promise<void>[] = [];
    for (let batchStart = start;
      batchStart < Math.min(start + MAX_BATCH_WRITES * MAX_CONCURRENT_BATCHES, chunks.length);
      batchStart += MAX_BATCH_WRITES) {
      const batch = writeBatch(client.db);
      chunks.slice(batchStart, batchStart + MAX_BATCH_WRITES).forEach((chunk, offset) => {
        const index = batchStart + offset;
        batch.set(
          doc(
            client.db,
            "relas_scopes",
            workspace.municipality.identity.id,
            "workspace_versions",
            id,
            "chunks",
            String(index).padStart(6, "0")
          ),
          { index, content: chunk, savedBy: user.uid, savedAt: serverTimestamp() }
        );
      });
      attempts.push(batch.commit());
    }
    // All writes in this window must settle before failure cleanup starts.
    const settled = await Promise.allSettled(attempts);
    const failure = settled.find((result): result is PromiseRejectedResult => result.status === "rejected");
    if (failure) {
      // Orphan snapshots are not visible, but best-effort cleanup reduces
      // storage costs. Never publish a partially written snapshot.
      void deleteSnapshotChunks(client, workspace.municipality.identity.id, provisional).catch(() => undefined);
      throw failure.reason;
    }
    onProgress?.({
      phase: "writing",
      completedChunks: Math.min(start + MAX_BATCH_WRITES * MAX_CONCURRENT_BATCHES, chunks.length),
      totalChunks: chunks.length,
    });
  }
  const manifest: RemoteWorkspaceManifest = provisional;
  onProgress?.({ phase: "confirming", completedChunks: chunks.length, totalChunks: chunks.length });
  const currentRef = doc(
    client.db,
    "relas_scopes",
    workspace.municipality.identity.id,
    "workspace",
    "current"
  );
  // No publicar un snapshot construido sobre una versión que otro equipo
  // haya reemplazado entretanto. Firestore reintenta la transacción ante
  // cambios concurrentes: el lector debe recuperar y conciliar el expediente.
  try {
    await runTransaction(client.db, async (transaction) => {
      const current = await transaction.get(currentRef);
      const currentId = current.exists() ? (current.data() as RemoteWorkspaceManifest).snapshotId : null;
      if (currentId !== (previous?.snapshotId ?? null)) {
        throw new Error("El expediente de Firebase cambió en otro equipo. Recupera la versión compartida antes de volver a guardar; no se han sobrescrito sus cambios.");
      }
      transaction.set(currentRef, { ...manifest, savedAt: serverTimestamp() });
    });
  } catch (error) {
    void deleteSnapshotChunks(client, workspace.municipality.identity.id, manifest).catch(() => undefined);
    throw error;
  }
  // The transaction acknowledgement is the save confirmation. Removing
  // fragments of an older, no-longer-current snapshot must not delay that
  // confirmation; its cleanup is independent and best-effort.
  onProgress?.({ phase: "saved", completedChunks: chunks.length, totalChunks: chunks.length });
  if (previous !== null && previous.snapshotId !== id) {
    void deleteSnapshotChunks(
      client,
      workspace.municipality.identity.id,
      previous
    ).catch(() => undefined);
  }
  return { snapshotId: id };
}

async function readManifest(
  client: RelasClient,
  municipalityId: string
): Promise<RemoteWorkspaceManifest | null> {
  const snapshot = await getDocFromServer(
    doc(client.db, "relas_scopes", municipalityId, "workspace", "current")
  );
  if (!snapshot.exists()) return null;
  const data = snapshot.data() as RemoteWorkspaceManifest;
  return data.schema === REMOTE_WORKSPACE_SCHEMA &&
    typeof data.snapshotId === "string" &&
    Number.isInteger(data.chunkCount)
    ? data
    : null;
}

async function deleteSnapshotChunks(
  client: RelasClient,
  municipalityId: string,
  manifest: RemoteWorkspaceManifest
): Promise<void> {
  for (let start = 0; start < manifest.chunkCount; start += MAX_BATCH_WRITES) {
    const batch = writeBatch(client.db);
    for (
      let index = start;
      index < Math.min(start + MAX_BATCH_WRITES, manifest.chunkCount);
      index++
    ) {
      batch.delete(
        doc(
          client.db,
          "relas_scopes",
          municipalityId,
          "workspace_versions",
          manifest.snapshotId,
          "chunks",
          String(index).padStart(6, "0")
        )
      );
    }
    await batch.commit();
  }
}

/**
 * Elimina de Firebase el expediente de un ámbito: primero los fragmentos de la
 * copia vigente y, solo cuando ya no queda ninguno, el manifiesto. Si algo
 * falla, el manifiesto permanece y el expediente sigue siendo recuperable.
 * Solo el administrador general puede ejecutarlo.
 *
 * Límite verificado en el cliente web: no se pueden enumerar copias anteriores
 * huérfanas (creadas antes de la limpieza automática); solo se retira la vigente.
 */
export async function deleteRemoteWorkspace(
  client: RelasClient,
  municipalityId: string
): Promise<{ deleted: boolean }> {
  if (!client.auth.currentUser) {
    throw new Error("Inicia sesión para eliminar el expediente de Firebase.");
  }
  const profile = await readAccessProfile(client);
  if (!profile.administrator) {
    throw new Error(
      "Solo el administrador general puede eliminar un expediente de Firebase."
    );
  }
  // La lápida va primero: si el borrado se interrumpe, ningún equipo repone
  // el expediente a medio eliminar.
  await writeRemoteTombstone(client, municipalityId);
  const manifest = await readManifest(client, municipalityId);
  if (manifest === null) return { deleted: false };
  await deleteSnapshotChunks(client, municipalityId, manifest);
  await deleteDoc(
    doc(client.db, "relas_scopes", municipalityId, "workspace", "current")
  );
  return { deleted: true };
}

const SCOPE_TYPES = ["municipio", "mancomunidad", "distrito-municipal"] as const;

/** Crea el registro del ámbito si no existe (lo exige el listado de administración). */
export async function ensureRemoteScope(
  client: RelasClient,
  workspace: MunicipalityWorkspace
): Promise<void> {
  const user = client.auth.currentUser;
  if (!user) throw new Error("Inicia sesión para registrar el ámbito.");
  const identity = workspace.municipality.identity;
  const ref = doc(client.db, "relas_scopes", identity.id);
  if ((await getDocFromServer(ref)).exists()) return;
  const type = (SCOPE_TYPES as readonly string[]).includes(
    identity.territorialType ?? ""
  )
    ? identity.territorialType
    : "municipio";
  await setDoc(ref, {
    name: identity.name,
    type,
    createdBy: user.uid,
    createdAt: serverTimestamp(),
  });
}

/** Lista de ámbitos eliminados: evita que otro equipo reponga un expediente retirado. */
export async function readRemoteTombstones(
  client: RelasClient
): Promise<Set<string>> {
  const rows = await getDocs(collection(client.db, "compas_deleted_scopes"));
  return new Set(rows.docs.map((row) => row.id));
}

export async function writeRemoteTombstone(
  client: RelasClient,
  municipalityId: string
): Promise<void> {
  const user = client.auth.currentUser;
  if (!user) throw new Error("Inicia sesión para registrar la eliminación.");
  await setDoc(doc(client.db, "compas_deleted_scopes", municipalityId), {
    deletedBy: user.uid,
    deletedAt: serverTimestamp(),
  });
}

export async function clearRemoteTombstone(
  client: RelasClient,
  municipalityId: string
): Promise<void> {
  await deleteDoc(doc(client.db, "compas_deleted_scopes", municipalityId));
}

export async function hasRemoteWorkspace(
  client: RelasClient,
  municipalityId: string
): Promise<boolean> {
  return (await readManifest(client, municipalityId)) !== null;
}

export type RemoteUploadOutcome =
  | "subido"
  | "ya-actualizado"
  | "remoto-mas-reciente"
  | "error";

/**
 * Sube a Firebase los expedientes que existen en este navegador. No sustituye
 * una copia remota más reciente: se compara `updatedAt` antes de cada subida.
 */
export async function uploadLocalWorkspaces(
  client: RelasClient,
  workspaces: MunicipalityWorkspace[],
  onProgress?: (id: string, outcome: RemoteUploadOutcome, detail?: string) => void
): Promise<Record<string, RemoteUploadOutcome>> {
  const result: Record<string, RemoteUploadOutcome> = {};
  for (const workspace of workspaces) {
    const id = workspace.municipality.identity.id;
    let outcome: RemoteUploadOutcome;
    let detail: string | undefined;
    try {
      const reviewed = await readRemoteWorkspaceVersion(client, id);
      const remote = reviewed?.workspace;
      if (remote && remote.updatedAt > workspace.updatedAt) {
        outcome = "remoto-mas-reciente";
      } else if (remote && remote.updatedAt === workspace.updatedAt) {
        outcome = "ya-actualizado";
      } else {
        if (reviewed) throw new Error("El expediente ya existe en Firebase. Concilia los cambios en el ámbito antes de sustituirlo.");
        await saveRemoteWorkspace(client, workspace, undefined, null);
        outcome = "subido";
      }
    } catch (error) {
      outcome = "error";
      detail = error instanceof Error ? error.message : undefined;
    }
    result[id] = outcome;
    onProgress?.(id, outcome, detail);
  }
  return result;
}
