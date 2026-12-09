import methodology from "../../../docs/contracts/CONTRACT-LOCAL-HEALTH-PROFILE-METHODOLOGY.md?raw";
import custody from "../../../docs/contracts/CONTRACT-PROFILE-PRODUCTION-AND-CUSTODY.md?raw";
import assetCapacity from "../../../docs/contracts/CONTRACT-ASSET-CAPACITY.md?raw";
import updater from "../../../docs/contracts/CONTRACT-PROFILE-UPDATER.md?raw";
import guide from "../../../docs/guides/GUIA-ESCRITURA-PERFIL.md?raw";
import type {MunicipalityWorkspace} from "../../domain/workspace";
import type {TerritorialStatisticsSnapshot} from "../../domain/territorial-statistics/TerritorialStatistics";
import {makeExternalUpdateBrief,diagnoseProfileMaintenance} from "./profileFreshness";
import {profileAttachmentBlob} from "./externalProfiles";
import {compareMonitorSources} from "./profileMonitor";
import {latestSnapshot} from "../territorial-statistics/snapshots";

export const externalBriefContracts=[
 {path:"docs/contracts/CONTRACT-LOCAL-HEALTH-PROFILE-METHODOLOGY.md",text:methodology},
 {path:"docs/contracts/CONTRACT-PROFILE-PRODUCTION-AND-CUSTODY.md",text:custody},
 {path:"docs/contracts/CONTRACT-PROFILE-UPDATER.md",text:updater},
 {path:"docs/guides/GUIA-ESCRITURA-PERFIL.md",text:guide},
 {path:"docs/contracts/CONTRACT-ASSET-CAPACITY.md",text:assetCapacity},
];

/** Exportación local explícita, sin envío a terceros ni escritura en Firebase. */
export async function buildSharedExternalBrief(workspace:MunicipalityWorkspace,revision:string,municipalityId:string,fresh:TerritorialStatisticsSnapshot|undefined,includeOriginals:boolean,now:string){
 if(!revision||workspace.municipality.identity.id!==municipalityId)throw new Error("No se ha podido identificar el expediente compartido.");
 const library=workspace.externalProfileLibrary;
 const base=library?.profiles.find(p=>p.id===library.activeId&&!p.archivedAt);
 if(!library||!base||base.municipalityId!==municipalityId)throw new Error("No hay Perfil vigente en el expediente compartido.");
 const saved=latestSnapshot(workspace.territorialStatistics);
 const recent=fresh?.municipalityId===municipalityId&&(!saved||fresh.retrievedAt>=saved.retrievedAt)?fresh:undefined;
 const diagnosis=diagnoseProfileMaintenance(library,workspace.territorialStatistics,recent,compareMonitorSources(saved,recent));
 const brief=makeExternalUpdateBrief(library,workspace.territorialStatistics,recent,diagnosis,now,{workspace,revision,contracts:externalBriefContracts});
 if(!brief)throw new Error("No se ha podido generar el encargo.");
 const originalFiles=includeOriginals?library.attachments.filter(a=>base.attachmentIds.includes(a.id)):[];
 // No exportar automáticamente originales del Diagnóstico: pueden contener datos personales o microdatos.
 for(const file of originalFiles)await profileAttachmentBlob(file);
 const sourceDocuments=workspace.repository.documents.filter(d=>d.status!=="archived"&&d.status!=="rejected");
 return {...brief,originalFiles,sourceInventory:{...brief.sourceInventory,documents:sourceDocuments.map(d=>({id:d.id,kind:d.kind,status:d.status}))},limitations:[
 "Lectura del expediente compartido identificado por manifiesto de Firebase; no garantiza que siga siendo el vigente después de exportar.",
 "Textos normativos incorporados desde la versión instalada de COMPÁS. Verificar que continúan vigentes en el repositorio antes de redactar.",
 "Inventario de fuentes, no reproducción íntegra de las evidencias del Diagnóstico. Obtener sus documentos autorizados por separado; no se exportan automáticamente microdatos ni originales del Diagnóstico.",
 includeOriginals?"Incluye los originales adjuntos al Perfil vigente, con comprobación de tamaño y SHA-256.":"No incluye bytes de originales; obtenerlos del expediente compartido.",
 "Documento privado. Compartir únicamente con personal y servicios autorizados.",
 "No certifica conformidad metodológica integral ni equivalencia de formatos."
 ]};
}
