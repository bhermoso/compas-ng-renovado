/**
 * Conexión declarada entre un recurso de Localiza Salud y un determinante o tema
 * (CONTRACT-ASSET-CAPACITY §4; Art. 9 ter del contrato metodológico).
 *
 * La declara el equipo técnico, por recurso, con justificación, autoría y fecha.
 * COMPÁS no la deduce del nombre, de la descripción ni de las temáticas de
 * Localiza. Es una interpretación de capacidad: su efecto sobre el determinante
 * es una hipótesis salvo que se cite evidencia.
 */
import { THEMATIC_TOPICS } from "../../domain/thematic-prioritisation";

/** Determinante o tema; y, desde el 19/12/2026, conclusión, recomendación del Perfil o línea del Plan. */
export type ConnectionTargetKind = "determinante" | "tema" | "conclusion" | "recomendacion" | "linea";

export interface ConnectionTarget {
  kind: ConnectionTargetKind;
  id: string;
  label: string;
  /** Bloque del marco de determinantes (Art. 4 quater.1); solo para determinantes. */
  block?: string;
}

/** Determinantes del marco común, en el orden de lectura del Art. 4 quater.1. */
export const DETERMINANTS: readonly ConnectionTarget[] = [
  ["renta", "Renta y su distribución", "Ejes de desigualdad"],
  ["educacion", "Nivel educativo", "Ejes de desigualdad"],
  ["ocupacion", "Ocupación", "Ejes de desigualdad"],
  ["sexo", "Sexo", "Ejes de desigualdad"],
  ["edad", "Edad", "Ejes de desigualdad"],
  ["origen", "Origen", "Ejes de desigualdad"],
  ["territorio", "Territorio", "Ejes de desigualdad"],
  ["empleo", "Empleo y paro", "Condiciones de vida"],
  ["ingresos", "Ingresos y prestaciones", "Condiciones de vida"],
  ["hogares", "Hogares", "Condiciones de vida"],
  ["convivencia", "Convivencia y soledad", "Condiciones de vida"],
  ["vivienda", "Vivienda", "Condiciones de vida"],
  ["servicios", "Servicios sanitarios y sociales", "Servicios"],
].map(([id, label, block]) => ({ kind: "determinante" as const, id, label, block }));

export const TOPICS: readonly ConnectionTarget[] =
  THEMATIC_TOPICS.map(topic => ({ kind: "tema" as const, id: topic.id, label: topic.label }));

export const CONNECTION_TARGETS: readonly ConnectionTarget[] = [...DETERMINANTS, ...TOPICS];

export interface AssetConnection {
  id: string;
  municipalityId: string;
  /** Registro de Localiza Salud (átomo del listado) y su nombre tal como consta. */
  asset: { atomId: string; nombre: string };
  target: ConnectionTarget;
  justification: string;
  /** Grupo al que llega según su ficha, tal como lo declara la persona. */
  population?: string;
  /** Si atiende desigualdades de género y cómo (ESCA, indicador 2.1.B). */
  gender?: string;
  /** Evidencia citada que sostiene el efecto; sin ella, la conexión es una hipótesis (Art. 9 ter.2). */
  evidence?: string;
  status: "propuesta" | "validada" | "retirada";
  recordedBy: string;
  recordedAt: string;
  validatedBy?: string;
  validatedAt?: string;
  withdrawnBy?: string;
  withdrawnAt?: string;
}

export function createConnection(input: {
  municipalityId: string;
  asset: { atomId: string; nombre: string };
  targetId: string;
  /** Destino fuera del marco común (conclusión, recomendación o línea), ya resuelto. */
  target?: ConnectionTarget;
  justification: string;
  population?: string;
  gender?: string;
  evidence?: string;
  by: string;
  validate: boolean;
  now?: string;
}): AssetConnection {
  const by = input.by.trim();
  if (!by) throw new Error("Indica quién declara la conexión.");
  if (!input.asset.atomId) throw new Error("Elige el recurso de Localiza Salud.");
  const target = input.target ?? CONNECTION_TARGETS.find(t => `${t.kind}:${t.id}` === input.targetId);
  if (!target) throw new Error("Elige el determinante o el tema.");
  const justification = input.justification.trim();
  if (!justification) throw new Error("La conexión necesita su justificación.");
  const now = input.now ?? new Date().toISOString();
  const optional = (key: "population" | "gender" | "evidence") => input[key]?.trim() ? { [key]: input[key]!.trim() } : {};
  return {
    id: `conexion-${input.municipalityId}-${now}-${input.asset.atomId}-${target.kind}-${target.id}`,
    municipalityId: input.municipalityId,
    asset: input.asset,
    target,
    justification,
    ...optional("population"), ...optional("gender"), ...optional("evidence"),
    status: input.validate ? "validada" : "propuesta",
    recordedBy: by,
    recordedAt: now,
    ...(input.validate ? { validatedBy: by, validatedAt: now } : {}),
  };
}

export function validateConnection(connection: AssetConnection, by: string, now = new Date().toISOString()): AssetConnection {
  if (!by.trim()) throw new Error("Indica quién valida la conexión.");
  if (connection.status !== "propuesta") throw new Error("Solo se valida una conexión propuesta.");
  return { ...connection, status: "validada", validatedBy: by.trim(), validatedAt: now };
}

/** Retirar conserva el registro: la conexión deja de contar, pero no desaparece. */
export function withdrawConnection(connection: AssetConnection, by: string, now = new Date().toISOString()): AssetConnection {
  if (!by.trim()) throw new Error("Indica quién retira la conexión.");
  return { ...connection, status: "retirada", withdrawnBy: by.trim(), withdrawnAt: now };
}

export interface CapacityPatterns {
  /** Determinantes y temas con al menos un recurso conectado, y cuáles. */
  connected: { target: ConnectionTarget; assets: { atomId: string; nombre: string }[] }[];
  /** Determinantes sin recurso conectado: una laguna del mapa declarado, no un hallazgo. */
  determinantsWithoutAsset: ConnectionTarget[];
  /** Conexiones validadas cuyo recurso no figura en el listado actual; conservadas, no contabilizadas. */
  unavailableConnections: AssetConnection[];
  /** Recursos de Localiza sin ninguna conexión validada. */
  assetsWithoutConnection: { atomId: string; nombre: string }[];
}

/**
 * Patrones del Art. 9 ter.3 a partir de las conexiones validadas, sin umbrales ni
 * puntuaciones. El tercer patrón del contrato (activo conectado a un determinante
 * sin problema documentado) necesita una relación declarada de problemas
 * documentados que el expediente aún no contiene: no se calcula.
 */
export function capacityPatterns(
  connections: readonly AssetConnection[],
  municipalityId: string,
  assets: readonly { atomId: string; nombre: string }[],
): CapacityPatterns {
  const assetById = new Map(assets.map(asset => [asset.atomId, asset]));
  const validated = connections.filter(c => c.municipalityId === municipalityId && c.status === "validada");
  const valid = validated.filter(c => assetById.has(c.asset.atomId));
  const unavailableConnections = validated.filter(c => !assetById.has(c.asset.atomId));
  const connected = CONNECTION_TARGETS
    .map(target => ({
      target,
      assets: valid.filter(c => c.target.kind === target.kind && c.target.id === target.id)
        .map(c => assetById.get(c.asset.atomId)!)
        .filter((asset, i, list) => list.findIndex(a => a.atomId === asset.atomId) === i),
    }))
    .filter(entry => entry.assets.length > 0);
  const withAsset = new Set(connected.map(entry => `${entry.target.kind}:${entry.target.id}`));
  return {
    connected,
    unavailableConnections,
    determinantsWithoutAsset: DETERMINANTS.filter(d => !withAsset.has(`determinante:${d.id}`)),
    assetsWithoutConnection: assets.filter(a => !valid.some(c => c.asset.atomId === a.atomId)),
  };
}
