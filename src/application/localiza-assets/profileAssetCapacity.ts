import type { MunicipalityWorkspace } from "../../domain/workspace";
import { readLocalizaAssets, participationCounts } from "./localizaAssetRecord";
import { capacityPatterns } from "./assetConnections";

/** Material declarado del expediente, no una nueva interpretación ni un diagnóstico.
 * La selección de documentos replica la del panel de Diagnóstico.
 */
export function profileAssetCapacity(workspace: MunicipalityWorkspace) {
  const municipalityId = workspace.municipality.identity.id;
  const documents = workspace.repository.documents;
  const activeLocaliza = documents.filter(d =>
    d.kind === "localiza-salud" && d.status !== "archived" && d.status !== "rejected");
  const documentIds = new Set(activeLocaliza.map(d => d.id));
  const atoms = workspace.evidenceStore.atoms.filter(a => a.provenance?.documentId &&
    documentIds.has(a.provenance.documentId));
  const reading = readLocalizaAssets(atoms, workspace.repository.assetValidations, workspace.repository.assetParticipationChecks);
  const records = reading.records.map(r => ({
    ...r,
    documentId: atoms.find(a => a.id === r.atomId)?.provenance?.documentId,
  }));
  const assetsById = new Map(records.map(r => [r.atomId, r]));
  const validated = (workspace.assetConnections ?? []).filter(c =>
    c.municipalityId === municipalityId && c.status === "validada");
  const eligible = validated.filter(c => assetsById.has(c.asset.atomId));
  const patterns = capacityPatterns(eligible, municipalityId, records);
  const pendingCandidates = (workspace.assetCandidates ?? []).filter(c =>
    c.municipalityId === municipalityId && c.status === "pendiente").map(c => ({
      id: c.id, name: c.name, description: c.description, origin: c.origin,
      originStatus: documents.find(d => d.id === c.origin.documentId)?.status ?? "no-localizado",
      history: c.history,
    }));
  return {
    municipalityId,
    localizaDocuments: activeLocaliza.map(d => ({ id: d.id, title: d.title, status: d.status })),
    records,
    participationCounts: participationCounts(records),
    unstructured: reading.unstructured,
    validatedConnections: eligible.map(c => ({
      ...c, asset: { atomId: c.asset.atomId, nombre: assetsById.get(c.asset.atomId)!.nombre, identificacionParticipativa: assetsById.get(c.asset.atomId)!.identificacionParticipativa },
      sourceDocumentId: assetsById.get(c.asset.atomId)!.documentId,
      effectStatus: c.evidence?.trim() ? "evidencia-citada-pendiente-de-cotejo" : "hipotesis",
    })),
    patterns,
    pendingCandidates,
    unavailableValidatedConnectionCount: validated.length - eligible.length,
    limitations: [
      "Los candidatos pendientes no cuentan como activos.",
      "Distingue recursos (potencial), activos identificados participativamente (sí) y fichas sin constancia. Una validación documental histórica no sustituye el campo participativo. Integra los tres sin confundir su estatuto.",
      "Las conexiones son declaraciones técnicas; citar evidencia no acredita causalidad.",
      "La ausencia de conexión es una laguna del mapa declarado, no prueba de ausencia de recursos.",
      "No se calcula el patrón de activos conectados a determinantes sin problema documentado: falta la relación declarada de problemas.",
      "Las conexiones cuyo recurso no figura en el listado actual se excluyen sin modificar su historial.",
    ],
  };
}
