import { latestSnapshot } from "../territorial-statistics/snapshots";
import type { MunicipalityWorkspace } from "../../domain/workspace/MunicipalityWorkspace";

export const ESCA_STRATEGY = "https://www.juntadeandalucia.es/organismos/transparencia/planificacion-evaluacion-estadistica/planes/detalle/613423.html";

const GRANADA_MAP = "https://www.sspa.juntadeandalucia.es/servicioandaluzdesalud/sites/default/files/sincfiles/wsas-media-pdf_publicacion/2020/MapaAPGranada.pdf#page=11";
const DISTRICT_DIRECTORY = "https://www.sspa.juntadeandalucia.es/servicioandaluzdesalud/distrito/granada-metropolitano/centros-y-servicios/centros-de-salud-y-consultorios";
const DISTRICT_ASSIGNMENTS = "https://simeg.org/wp/wp-content/uploads/2017/07/CONVOCATORIA-ACOPLAMIENTOS-DA-METROPOLITANO-MEDICOS-FAMILIA-2017.pdf";
const ZAGRA_RELAS = "https://www.juntadeandalucia.es/organismos/presidenciasanidadyemergencias/servicios/actualidad/noticias/detalle/667171.html";

// Adscripción de la resolución del Distrito de 2017 (Anexo IV), con municipios, no núcleos.
const atarfe = { name: "Atarfe", municipalities: ["Atarfe"], assignmentPage: 8 };
const alfacar = { name: "Alfacar", municipalities: ["Alfacar", "Cogollos Vega", "Güevéjar", "Nívar", "Víznar"], assignmentPage: 8 };
const loja = { name: "Loja", municipalities: ["Loja", "Zagra"], assignmentPage: 9, recentSource: ZAGRA_RELAS };
// Játar (2015) y Fornes (2018) se segregaron de Arenas del Rey: la resolución de 2017 los lista como núcleos.
const alhama = { name: "Alhama de Granada", municipalities: ["Alhama de Granada", "Arenas del Rey", "Cacín", "Fornes", "Játar", "Jayena", "Santa Cruz del Comercio", "Zafarraya"], assignmentPage: 8 };
const churriana = { name: "Churriana de la Vega", municipalities: ["Churriana de la Vega", "Cúllar Vega", "Escúzar", "Las Gabias", "La Malahá", "Vegas del Genil", "Ventas de Huelma", "Agrón"], assignmentPage: 8 };
const laZubia = { name: "La Zubia", municipalities: ["La Zubia", "Cájar", "Monachil"], assignmentPage: 9 };
const santaFe = { name: "Santa Fe", municipalities: ["Santa Fe", "Chauchina", "Chimeneas", "Cijuela", "Fuente Vaqueros", "Láchar"], assignmentPage: 10 };
const valleLecrin = { name: "Valle de Lecrín", municipalities: ["Dúrcal", "Padul", "Albuñuelas", "Nigüelas", "Villamena", "El Pinar", "El Valle", "Lecrín"], assignmentPage: 10 };
/** Clave: código INE del municipio o, si el expediente no lo tiene (mancomunidad), su identificador. */
const scopes = new Map<string, {
  name: string;
  municipalities: readonly string[];
  assignmentPage: number;
  recentSource?: string;
}>([
  ["18022", atarfe],
  ["18011", alfacar],
  ["18122", loja],
  ["18913", loja],
  ["18013", alhama],
  ["alhama-de-granada", alhama],
  ["18062", churriana],
  ["18193", laZubia],
  ["18079", santaFe],
  ["18115", santaFe],
  ["18150", valleLecrin],
  // Expedientes creados sin código INE en su identidad.
  ["la-zubia", laZubia],
  ["lachar", santaFe],
  ["padul", valleLecrin],
]);

export function readEscaCoverage(workspace: MunicipalityWorkspace) {
  const identity = workspace.municipality.identity;
  const scope = scopes.get(identity.ineCode ?? "") ?? scopes.get(identity.id);
  if (!scope) return undefined;

  const library = workspace.externalProfileLibrary;
  const profile = library?.profiles.find(p => p.id === library.activeId && !p.archivedAt);
  const documents = workspace.repository.documents.filter(d =>
    d.status !== "archived" && d.status !== "rejected"
  );
  const documentsByUgc = documents.filter(d =>
    d.documentNature === "ugc-clinical-assistance-report" && d.ugc?.trim().toLowerCase() === scope.name.toLowerCase()
  );
  return {
    ...scope,
    isSingleMunicipality: scope.municipalities.length === 1,
    sources: [
      { title: "Mapa de Atención Primaria del SAS · provincia de Granada", url: GRANADA_MAP },
      { title: "Directorio del Distrito · actualizado el 29/10/2026", url: DISTRICT_DIRECTORY },
      { title: "Adscripción de centros a UGC · resolución del Distrito de 2017", url: `${DISTRICT_ASSIGNMENTS}#page=${scope.assignmentPage}` },
      ...(scope.recentSource ? [{ title: "Trabajo comunitario de la UGC de Loja en Zagra · junio de 2026", url: scope.recentSource }] : []),
    ],
    profile,
    healthReportTitle: workspace.healthReport?.title,
    healthReportReferences: documents.filter(d => d.kind === "health-report"),
    snapshotDate: latestSnapshot(workspace.territorialStatistics)?.retrievedAt.slice(0, 10),
    actionPlanValidated: workspace.validatedActionPlans?.some(plan => plan.municipalityId === identity.id && plan.status === "validated") ?? false,
    documentsByUgc,
  };
}
