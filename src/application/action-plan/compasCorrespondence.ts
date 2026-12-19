/**
 * Tabla de correspondencias declarada por COMPÁS (CONTRACT-ACTION-PLAN-CATALOG §22,
 * decisión del responsable de 2026-12-19).
 *
 * Dos vías, siempre comparadas:
 * - **Razonada:** declarada por Claude para una revisión concreta del Perfil,
 *   recomendación por recomendación, con el motivo escrito (DECLARED_CORRESPONDENCES).
 * - **Diccionario versionado:** términos declarados por objetivo del catálogo,
 *   aplicados al texto completo de cada recomendación; cada fila muestra el
 *   término que la justifica (CORRESPONDENCE_DICTIONARY).
 *
 * Se aplica directamente, como tabla validada por COMPÁS. Si existe la razonada,
 * se aplica la razonada y se listan sus discrepancias con el diccionario; si no,
 * se aplica la del diccionario. Una tabla que registre después el responsable
 * para la misma revisión la sustituye (corrección).
 */
import type { ExternalHealthProfile } from "../../domain/health-profile/ExternalHealthProfile";
import { parseProfileStructure, type ProfileRecommendation } from "../health-profile/profileStructure";
import { municipalChoiceLine, type MunicipalChoiceLine } from "./municipalChoice";
import { ACTION_PLAN_CATALOG } from "../../domain/action-plan-catalog/ActionPlanCatalog";
import { municipalActionPlanModule } from "../../domain/action-plan-catalog/MunicipalActionPlanModule";
import { normaliseRows, type CorrespondenceRow, type RecommendationLineCorrespondence } from "./recommendationLineCorrespondence";

export const CORRESPONDENCE_DICTIONARY_VERSION = "1.0.0";
export const COMPAS_AUTHOR = "COMPÁS";

interface DictionaryEntry {
  moduleId: string;
  /** Objetivos específicos que justifica; vacío: solo la línea. */
  specificCodes: string[];
  /** Términos, sobre el texto en minúsculas y sin tildes. */
  terms: RegExp[];
  /** Si se exige además otro término en el mismo texto (p. ej., «mayores»). */
  requires?: RegExp;
}

const ENV = "env-2027-2030", ADI = "adi-2027-2030", BEM = "bem-2027-2030", HAB = "hab-2027-2030", EQ = "equidad-2027-2030";
const MAYORES = /\bmayores\b|\b65 (?:o mas|y mas)|envejecid|vejez/;

/** Diccionario 1.0.0 (19/12/2026). Términos concretos: no se usan palabras sueltas de uso general. */
export const CORRESPONDENCE_DICTIONARY: readonly DictionaryEntry[] = [
  { moduleId: ENV, specificCodes: ["ENV-L-OE1.1"], terms: [/maltrato/, /buen trato/, /edadismo/] },
  { moduleId: ENV, specificCodes: ["ENV-L-OE2.1"], terms: [/soledad/], requires: MAYORES },
  { moduleId: ENV, specificCodes: ["ENV-L-OE3.1"], terms: [/ejercicio fisico/, /actividad fisica/], requires: MAYORES },
  { moduleId: ENV, specificCodes: ["ENV-L-OE4.1"], terms: [/voluntari/] },
  { moduleId: ADI, specificCodes: ["ADI-L-OE1.1"], terms: [/prevencion de (?:las )?adicciones/, /consumo de (?:alcohol|tabaco|cannabis|sustancias)/, /\badicciones\b/] },
  { moduleId: ADI, specificCodes: ["ADI-L-OE2.1"], terms: [/deteccion (?:temprana|precoz)[^.]{0,60}(?:adiccion|consumo)/] },
  { moduleId: ADI, specificCodes: ["ADI-L-OE3.1"], terms: [/familias?[^.]{0,40}(?:adiccion|consumo)/] },
  { moduleId: BEM, specificCodes: ["BEM-OE1.1"], terms: [/bienestar emocional/, /salud mental/, /malestar emocional/, /ansiedad/, /depresi/] },
  { moduleId: BEM, specificCodes: ["BEM-L-OE2.1"], terms: [/soledad/, /relaciones sociales/, /espacios? de encuentro/] },
  { moduleId: BEM, specificCodes: ["BEM-OE2.2"], terms: [/apoyo social/, /apoyo mutuo/, /redes de apoyo/, /relaciones y (?:el )?apoyo/] },
  { moduleId: BEM, specificCodes: ["BEM-L-OE2.3"], terms: [/deteccion (?:temprana|precoz)[^.]{0,60}(?:soledad|malestar|aislamiento)/] },
  { moduleId: BEM, specificCodes: ["BEM-L-OE3.1", "BEM-L-OE3.2"], terms: [/centros? escolar/, /centros? educativ/, /profesorado/, /alumnado/] },
  { moduleId: BEM, specificCodes: ["BEM-OE3.3", "BEM-L-OE3.4"], terms: [/pantallas/, /aparatos electronicos/, /\btic\b/, /uso del movil/] },
  { moduleId: BEM, specificCodes: ["BEM-L-OE4.1"], terms: [/mapa de activos/, /mapeo de activos/, /mapear (?:los )?activos/, /localiza salud/, /activos (?:para la salud|comunitarios)/] },
  { moduleId: BEM, specificCodes: ["BEM-L-OE4.2"], terms: [/recomendacion de activos/, /recomendar (?:los )?activos/, /prescripcion social/, /recursos de localiza salud/] },
  { moduleId: BEM, specificCodes: ["BEM-L-OE5.1"], terms: [/coordinacion[^.]{0,60}(?:salud mental|atencion primaria)/] },
  { moduleId: BEM, specificCodes: ["BEM-L-OE6.1", "BEM-L-OE6.2", "BEM-L-OE6.3"], terms: [/suicid/] },
  { moduleId: BEM, specificCodes: ["BEM-L-OE7.1"], terms: [/estigma/] },
  { moduleId: HAB, specificCodes: ["HAB-OE1.1", "HAB-OE1.2"], terms: [/alimentacion/, /dieta mediterranea/, /lactancia/, /obesidad/] },
  { moduleId: HAB, specificCodes: ["HAB-OE2.1", "HAB-OE2.2"], terms: [/actividad fisica/, /sedentari/, /ejercicio fisico/, /instalaciones deportivas/] },
  { moduleId: HAB, specificCodes: ["HAB-OE3.1", "HAB-OE3.2"], terms: [/\bsueno\b/, /\bdescanso\b/] },
  { moduleId: EQ, specificCodes: ["EQ-OE1.1"], terms: [/estudio de necesidades/, /diagnostico de salud comunitaria/, /perspectiva de genero/] },
  { moduleId: EQ, specificCodes: ["EQ-OE2.1"], terms: [/determinantes sociales[^.]{0,40}(?:historia|registr)/] },
  { moduleId: EQ, specificCodes: ["EQ-OE3.1"], terms: [/educacion para la salud grupal/, /actividades grupales/] },
  { moduleId: EQ, specificCodes: [], terms: [/equidad/, /desigualdad/, /seccion(?:es)? censal/, /barreras de (?:coste|acceso)/, /brecha/] },
];

const fold = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export interface DictionaryMatch extends CorrespondenceRow { terms: string[] }

/** Filas que el diccionario justifica para una recomendación, con el término que las justifica. */
export function dictionaryRows(rec: Pick<ProfileRecommendation, "id" | "title" | "text">): DictionaryMatch[] {
  const text = fold(`${rec.title ?? ""} ${rec.text}`);
  const out = new Map<string, DictionaryMatch>();
  for (const entry of CORRESPONDENCE_DICTIONARY) {
    if (entry.requires && !entry.requires.test(text)) continue;
    const hits = entry.terms.map(t => text.match(t)?.[0]).filter((t): t is string => Boolean(t));
    if (!hits.length) continue;
    const row = out.get(entry.moduleId) ?? { recommendationId: rec.id, moduleId: entry.moduleId, specificCodes: [], terms: [] };
    row.specificCodes = [...new Set([...row.specificCodes, ...entry.specificCodes])];
    row.terms = [...new Set([...row.terms, ...hits])];
    out.set(entry.moduleId, row);
  }
  return [...out.values()];
}

export interface DeclaredRow extends CorrespondenceRow { motivo: string }
export interface DeclaredCorrespondence {
  municipalityId: string;
  /** Revisión del Perfil («0.11.0»): se reconoce en el título de la revisión vigente. */
  revision: string;
  /** Identificador de la revisión, si se conoce; prevalece sobre la revisión. */
  profileId?: string;
  profileTitle: string;
  declaredAt: string;
  rows: DeclaredRow[];
}

/**
 * Tablas razonadas por Claude, recomendación por recomendación. Una
 * recomendación sin fila no se relaciona con el catálogo (su motivo va en `omitted`).
 */
export const DECLARED_CORRESPONDENCES: readonly (DeclaredCorrespondence & { omitted: Record<string, string> })[] = [
  {
    municipalityId: "atarfe",
    revision: "0.14.0",
    profileId: "b4bb726e-85e8-4b1a-877a-fd978b17dc36",
    profileTitle: "Perfil de Salud Local de Atarfe · revisión 0.14.0 · 17/12/2026 · cotejo de trazabilidad",
    declaredAt: "2026-12-19T09:00:00.000Z",
    rows: [
      { recommendationId: "R1", moduleId: BEM, specificCodes: ["BEM-OE1.1"], motivo: "Sitúa el bienestar emocional como asunto del Plan; el objetivo y su indicador (IBSE) miden exactamente eso." },
      { recommendationId: "R2", moduleId: BEM, specificCodes: ["BEM-OE1.1"], motivo: "Precisa la población (mujeres y personas de 25 a 64 años) dentro del mismo resultado de bienestar emocional." },
      { recommendationId: "R2", moduleId: EQ, specificCodes: ["EQ-OE1.1"], motivo: "Pide comprobar las diferencias con las mujeres: estudio de necesidades con perspectiva de género." },
      { recommendationId: "R3", moduleId: BEM, specificCodes: ["BEM-L-OE2.1", "BEM-OE2.2"], motivo: "Relaciones y apoyo social: espacios de encuentro y redes de apoyo mutuo, sin limitarlo a las personas mayores." },
      { recommendationId: "R4", moduleId: HAB, specificCodes: [], motivo: "La obesidad corresponde a hábitos saludables; asma y litiasis no tienen línea en el catálogo. Es una recomendación de conocer: solo la línea." },
      { recommendationId: "R6", moduleId: EQ, specificCodes: [], motivo: "Equidad territorial como criterio común (barreras de coste, horario, distancia y comprensión): línea de Equidad sin objetivo propio." },
      { recommendationId: "R8", moduleId: BEM, specificCodes: ["BEM-L-OE4.1", "BEM-L-OE4.2"], motivo: "Colaboración con los activos de Localiza Salud: mantener el mapa de activos y recomendarlos desde Atención Primaria." },
    ],
    omitted: {
      R5: "Cribados de cáncer de colon y mama: el catálogo no tiene línea de programas preventivos sanitarios.",
      R7: "Recomendación de método (incorporar voces poco representadas a la deliberación); no es un objetivo del Plan.",
    },
  },
  // 0.15.0: misma redacción que la 0.14.0 salvo los nombres de las dimensiones del IBSE (Bericat, 2014).
  {
    municipalityId: "atarfe",
    revision: "0.15.0",
    profileTitle: "Perfil de Salud Local de Atarfe · revisión 0.15.0 · 19/12/2026 · cotejo de trazabilidad",
    declaredAt: "2026-12-19T09:00:00.000Z",
    rows: [
      { recommendationId: "R1", moduleId: BEM, specificCodes: ["BEM-OE1.1"], motivo: "Sitúa el bienestar emocional como asunto del Plan; el objetivo y su indicador (IBSE) miden exactamente eso." },
      { recommendationId: "R2", moduleId: BEM, specificCodes: ["BEM-OE1.1"], motivo: "Precisa la población (mujeres y personas de 25 a 64 años) dentro del mismo resultado de bienestar emocional." },
      { recommendationId: "R2", moduleId: EQ, specificCodes: ["EQ-OE1.1"], motivo: "Pide comprobar las diferencias con las mujeres: estudio de necesidades con perspectiva de género." },
      { recommendationId: "R3", moduleId: BEM, specificCodes: ["BEM-L-OE2.1", "BEM-OE2.2"], motivo: "Relaciones y apoyo social: espacios de encuentro y redes de apoyo mutuo, sin limitarlo a las personas mayores." },
      { recommendationId: "R4", moduleId: HAB, specificCodes: [], motivo: "La obesidad corresponde a hábitos saludables; asma y litiasis no tienen línea en el catálogo. Es una recomendación de conocer: solo la línea." },
      { recommendationId: "R6", moduleId: EQ, specificCodes: [], motivo: "Equidad territorial como criterio común (barreras de coste, horario, distancia y comprensión): línea de Equidad sin objetivo propio." },
      { recommendationId: "R8", moduleId: BEM, specificCodes: ["BEM-L-OE4.1", "BEM-L-OE4.2"], motivo: "Colaboración con los activos de Localiza Salud: mantener el mapa de activos y recomendarlos desde Atención Primaria." },
    ],
    omitted: {
      R5: "Cribados de cáncer de colon y mama: el catálogo no tiene línea de programas preventivos sanitarios.",
      R7: "Recomendación de método (incorporar voces poco representadas a la deliberación); no es un objetivo del Plan.",
    },
  },
  {
    municipalityId: "zagra", revision: "0.11.0", declaredAt: "2026-12-19T09:40:00.000Z",
    profileTitle: "Perfil de Salud Local de Zagra · revisión 0.11.0 · 16/12/2026",
    rows: [
      { recommendationId: "R1", moduleId: BEM, specificCodes: ["BEM-OE1.1", "BEM-L-OE2.1", "BEM-OE2.2"], motivo: "Bienestar emocional, soledad y apoyos existentes: resultado de bienestar (IBSE), espacios de encuentro y redes de apoyo." },
      { recommendationId: "R2", moduleId: HAB, specificCodes: ["HAB-OE1.1", "HAB-OE2.1", "HAB-OE3.2"], motivo: "Actividad física, alimentación y descanso practicables para residentes: un objetivo de hábitos por cada asunto." },
      { recommendationId: "R3", moduleId: ENV, specificCodes: ["ENV-L-OE2.1"], motivo: "Necesidades de cuidado y compañía de las personas mayores: soledad no deseada en la línea de envejecimiento." },
      { recommendationId: "R3", moduleId: BEM, specificCodes: ["BEM-OE2.2"], motivo: "Apoyo a quienes cuidan: redes de apoyo mutuo." },
      { recommendationId: "R6", moduleId: EQ, specificCodes: [], motivo: "Barreras de coste, horario, desplazamiento y comprensión como criterio común: línea de Equidad sin objetivo propio." },
      { recommendationId: "R7", moduleId: BEM, specificCodes: ["BEM-L-OE4.1", "BEM-L-OE4.2"], motivo: "Colaboración con ZAHRA, el complejo deportivo y el Punto Vuela y registro de otros recursos en Localiza Salud: mapa de activos y recomendación." },
      { recommendationId: "R9", moduleId: ADI, specificCodes: [], motivo: "Conocer el consumo de tabaco, alcohol y otras drogas: solo la línea, hasta tener datos locales." },
      { recommendationId: "R9", moduleId: BEM, specificCodes: ["BEM-OE3.3"], motivo: "Uso de pantallas: el objetivo y su indicador miden el tiempo ante aparatos electrónicos." },
    ],
    omitted: {
      R5: "Recomendación de método: comprobar la representatividad de la consulta antes de priorizar.",
      R8: "Actualización de indicadores sanitarios: es un requisito de datos, no un objetivo del catálogo.",
    },
  },
  {
    municipalityId: "loja", revision: "0.11.0", declaredAt: "2026-12-19T09:40:00.000Z",
    profileTitle: "Perfil de Salud Local de Loja · revisión 0.11.0 · 13/12/2026",
    rows: [
      { recommendationId: "R1", moduleId: HAB, specificCodes: ["HAB-OE1.1", "HAB-OE2.1"], motivo: "Prevención cardiometabólica desde el municipio: alimentación y actividad física. El catálogo no tiene objetivos clínicos de dislipemia, hipertensión o diabetes." },
      { recommendationId: "R2", moduleId: HAB, specificCodes: ["HAB-OE1.1", "HAB-OE2.1", "HAB-OE3.2"], motivo: "Medir alimentación, actividad física y descanso: los indicadores de estos objetivos son la medición que pide." },
      { recommendationId: "R2", moduleId: ADI, specificCodes: [], motivo: "Consumo de tabaco: solo la línea, hasta tener medición actual." },
      { recommendationId: "R3", moduleId: BEM, specificCodes: ["BEM-OE1.1"], motivo: "Bienestar emocional como asunto del Plan: resultado medido con el IBSE." },
      { recommendationId: "R3", moduleId: EQ, specificCodes: ["EQ-OE1.1"], motivo: "Trabajo con perspectiva de género (mujeres, ansiedad): estudio de necesidades con perspectiva de género." },
      { recommendationId: "R4", moduleId: ENV, specificCodes: ["ENV-L-OE2.1"], motivo: "Cuidado y compañía de las personas mayores en cada núcleo: soledad no deseada." },
      { recommendationId: "R7", moduleId: EQ, specificCodes: [], motivo: "Equidad entre zonas y grupos como criterio común: línea de Equidad sin objetivo propio." },
      { recommendationId: "R9", moduleId: BEM, specificCodes: ["BEM-L-OE4.1", "BEM-L-OE4.2"], motivo: "Colaboración con los cinco activos y vigencia del catálogo anterior: mapa de activos y recomendación." },
    ],
    omitted: {
      R5: "Salud sexual: el catálogo no tiene línea de salud sexual.",
      R6: "Cribado de mama: el catálogo no tiene línea de programas preventivos sanitarios.",
      R8: "Recomendación de método: revisar la priorización de 2022 antes de priorizar.",
    },
  },
  {
    municipalityId: "alfacar", revision: "0.14.0", declaredAt: "2026-12-19T09:40:00.000Z",
    profileTitle: "Perfil de Salud Local de Alfacar · revisión 0.14.0 · 17/12/2026",
    rows: [
      { recommendationId: "R1", moduleId: BEM, specificCodes: ["BEM-OE1.1"], motivo: "Bienestar emocional y salud mental como asunto del Plan: resultado medido con el IBSE." },
      { recommendationId: "R1", moduleId: EQ, specificCodes: ["EQ-OE1.1"], motivo: "Perspectiva de género (mujeres, ansiedad): estudio de necesidades con perspectiva de género." },
      { recommendationId: "R2", moduleId: HAB, specificCodes: ["HAB-OE1.1", "HAB-OE2.1", "HAB-OE3.2"], motivo: "Actividad física, alimentación y descanso practicables: un objetivo de hábitos por cada asunto." },
      { recommendationId: "R3", moduleId: ADI, specificCodes: [], motivo: "Exposición al tabaco y a los vapeadores: solo la línea; el asma no tiene línea en el catálogo." },
      { recommendationId: "R4", moduleId: BEM, specificCodes: [], motivo: "Escucha de jóvenes sobre bienestar emocional, relaciones y pantallas: solo la línea hasta concretar con ellos." },
      { recommendationId: "R4", moduleId: ADI, specificCodes: [], motivo: "Tabaco, vapeadores, alcohol y otras drogas en jóvenes: solo la línea hasta tener medición local." },
      { recommendationId: "R7", moduleId: EQ, specificCodes: [], motivo: "Barreras de coste, horario, distancia y comprensión como criterio común: línea de Equidad sin objetivo propio." },
      { recommendationId: "R8", moduleId: ENV, specificCodes: ["ENV-L-OE2.1"], motivo: "Personas mayores que viven solas: comprobar si hay soledad no deseada." },
      { recommendationId: "R9", moduleId: BEM, specificCodes: ["BEM-L-OE4.1", "BEM-L-OE4.2"], motivo: "Colaboración con los once activos: mapa de activos y recomendación." },
    ],
    omitted: {
      R5: "Cribado de mama: el catálogo no tiene línea de programas preventivos sanitarios.",
      R10: "Violencia de género: el catálogo no tiene línea propia.",
    },
  },
  {
    municipalityId: "padul", revision: "0.2.0", declaredAt: "2026-12-19T09:40:00.000Z",
    profileTitle: "Perfil de Salud Local de Padul · revisión 0.2.0 · 13/12/2026",
    rows: [
      { recommendationId: "R1", moduleId: BEM, specificCodes: ["BEM-L-OE4.2"], motivo: "Cómo se informa y orienta hacia los apoyos de bienestar emocional que existen: recomendación de activos." },
      { recommendationId: "R2", moduleId: HAB, specificCodes: [], motivo: "Prevención cardiovascular desde el municipio: solo la línea de hábitos; el catálogo no tiene objetivos clínicos." },
      { recommendationId: "R3", moduleId: EQ, specificCodes: [], motivo: "Información y orientación ante el desempleo en la sección 01-001: línea de Equidad sin objetivo propio." },
    ],
    omitted: {},
  },
  // 0.3.0: revisión del Actualizador con la estadística del 19/12/2026; recomendaciones sin cambios.
  {
    municipalityId: "padul", revision: "0.3.0", declaredAt: "2026-12-19T10:20:00.000Z",
    profileTitle: "Perfil de Salud Local de Padul · revisión 0.3.0 · 19/12/2026",
    rows: [
      { recommendationId: "R1", moduleId: BEM, specificCodes: ["BEM-L-OE4.2"], motivo: "Cómo se informa y orienta hacia los apoyos de bienestar emocional que existen: recomendación de activos." },
      { recommendationId: "R2", moduleId: HAB, specificCodes: [], motivo: "Prevención cardiovascular desde el municipio: solo la línea de hábitos; el catálogo no tiene objetivos clínicos." },
      { recommendationId: "R3", moduleId: EQ, specificCodes: [], motivo: "Información y orientación ante el desempleo en la sección 01-001: línea de Equidad sin objetivo propio." },
    ],
    omitted: {},
  },
  {
    municipalityId: "fuente-vaqueros", revision: "0.2.0", declaredAt: "2026-12-19T09:40:00.000Z",
    profileTitle: "Perfil de Salud Local de Fuente Vaqueros · revisión 0.2.0 · 13/12/2026",
    rows: [
      { recommendationId: "R2", moduleId: EQ, specificCodes: [], motivo: "Barreras de acceso y apoyos en distintas condiciones de vida: línea de Equidad sin objetivo propio." },
    ],
    omitted: {
      R1: "Contrastar series de población: es un requisito de datos, no un objetivo del catálogo.",
      R3: "Acceso a cribados: el catálogo no tiene línea de programas preventivos sanitarios.",
    },
  },
  {
    municipalityId: "churriana", revision: "0.2.0", declaredAt: "2026-12-19T09:40:00.000Z",
    profileTitle: "Perfil de Salud Local de Churriana de la Vega · revisión 0.2.0 · 13/12/2026",
    rows: [
      { recommendationId: "R1", moduleId: BEM, specificCodes: ["BEM-L-OE2.1"], motivo: "Uso de espacios de ocio, cultura y actividad por edades: la comunidad como espacio de encuentro." },
      { recommendationId: "R1", moduleId: HAB, specificCodes: ["HAB-OE2.1"], motivo: "Acceso a espacios de actividad: uso de instalaciones y equipamientos." },
      { recommendationId: "R2", moduleId: HAB, specificCodes: ["HAB-OE2.1"], motivo: "Accesibilidad de la actividad física: instalaciones y equipamientos para la población." },
      { recommendationId: "R2", moduleId: EQ, specificCodes: [], motivo: "Barreras económicas, de movilidad o de conciliación: línea de Equidad sin objetivo propio." },
    ],
    omitted: {
      R3: "Cribados: el catálogo no tiene línea de programas preventivos sanitarios.",
    },
  },
  {
    municipalityId: "prueba", revision: "0.6.0", declaredAt: "2026-12-19T09:40:00.000Z",
    profileTitle: "Perfil de Salud Local de Prueba · revisión 0.6.0 · 15/12/2026",
    rows: [
      { recommendationId: "R1", moduleId: ENV, specificCodes: ["ENV-L-OE2.1", "ENV-L-OE3.1"], motivo: "Autonomía y soledad no deseada de las personas mayores: soledad y autocuidado en la línea de envejecimiento." },
      { recommendationId: "R2", moduleId: BEM, specificCodes: ["BEM-OE1.1", "BEM-OE2.2"], motivo: "Bienestar emocional y apoyo social: IBSE y redes de apoyo." },
      { recommendationId: "R3", moduleId: HAB, specificCodes: ["HAB-OE2.1"], motivo: "Medición municipal de la actividad física." },
      { recommendationId: "R3", moduleId: ADI, specificCodes: [], motivo: "Consumo de tabaco: solo la línea hasta tener la medición." },
    ],
    omitted: {},
  },
];

export interface CompasCorrespondence {
  table: RecommendationLineCorrespondence;
  method: "razonada" | "diccionario";
  /** Motivo o términos de cada fila aplicada, por recomendación y línea. */
  reasons: Map<string, string>;
  /** Diferencias entre la razonada y el diccionario (solo con razonada). */
  discrepancies: string[];
  /** Recomendaciones que la razonada deja sin línea, con el motivo. */
  omitted?: Record<string, string>;
}

const key = (r: CorrespondenceRow) => `${r.recommendationId}·${r.moduleId}`;

/** Tabla declarada por COMPÁS para la revisión del Perfil, o nada si el Perfil no trae recomendaciones. */
export function compasCorrespondence(
  municipalityId: string,
  profile: Pick<ExternalHealthProfile, "id" | "text" | "validatedAt" | "createdAt"> & { title?: string } | undefined,
  lines: readonly MunicipalChoiceLine[],
): CompasCorrespondence | undefined {
  if (!profile?.text) return undefined;
  const recommendations = parseProfileStructure(profile.text).recommendations;
  if (!recommendations.length) return undefined;
  const dictionary = recommendations.flatMap(dictionaryRows);
  const declared = DECLARED_CORRESPONDENCES.find(d => d.municipalityId === municipalityId &&
    (d.profileId ? d.profileId === profile.id : new RegExp(`revisi[oó]n ${d.revision.replace(/\./g, "\\.")}\\b`).test(profile.title ?? "")));
  const reasons = new Map<string, string>();
  const discrepancies: string[] = [];
  let rows: CorrespondenceRow[];
  if (declared) {
    rows = declared.rows;
    declared.rows.forEach(r => reasons.set(key(r), r.motivo));
    const dict = new Map(dictionary.map(r => [key(r), r]));
    for (const r of declared.rows) {
      const d = dict.get(key(r));
      if (!d) discrepancies.push(`${r.recommendationId} → ${r.moduleId}: razonada; el diccionario no la encuentra.`);
      else {
        const missing = r.specificCodes.filter(c => !d.specificCodes.includes(c));
        if (missing.length) discrepancies.push(`${r.recommendationId} → ${missing.join(", ")}: razonada; el diccionario no la encuentra.`);
      }
    }
    for (const d of dictionary) {
      const r = declared.rows.find(x => key(x) === key(d));
      const extra = r ? d.specificCodes.filter(c => !r.specificCodes.includes(c)) : d.specificCodes;
      if (!r || extra.length) discrepancies.push(`${d.recommendationId} → ${r ? extra.join(", ") : d.moduleId}: el diccionario la propone («${d.terms.join("», «")}»); la razonada no.`);
    }
  } else {
    rows = dictionary;
    dictionary.forEach(r => reasons.set(key(r), `Diccionario ${CORRESPONDENCE_DICTIONARY_VERSION}: «${r.terms.join("», «")}».`));
  }
  const at = declared?.declaredAt ?? profile.validatedAt ?? profile.createdAt;
  const normalised = normaliseRows(rows, lines);
  if (!normalised.length) return undefined;
  const author = `${COMPAS_AUTHOR} (${declared ? "razonada" : `diccionario ${CORRESPONDENCE_DICTIONARY_VERSION}`})`;
  return {
    method: declared ? "razonada" : "diccionario",
    reasons,
    ...(declared ? { omitted: declared.omitted } : {}),
    discrepancies,
    table: {
      id: `correspondencia-compas-${municipalityId}-${profile.id}`,
      municipalityId, profileId: profile.id, rows: normalised,
      status: "validated", recordedBy: author, recordedAt: at, validatedBy: author, validatedAt: at,
    },
  };
}

/**
 * Tablas del expediente con la de COMPÁS añadida cuando la revisión no tiene
 * otra registrada. Una tabla registrada por el responsable para la misma
 * revisión es su corrección y prevalece.
 */
export function withCompasCorrespondence(
  tables: readonly RecommendationLineCorrespondence[] | undefined,
  compas: CompasCorrespondence | undefined,
): RecommendationLineCorrespondence[] {
  const list = [...(tables ?? [])];
  if (!compas) return list;
  const own = list.some(t => t.municipalityId === compas.table.municipalityId && t.profileId === compas.table.profileId);
  return own ? list : [compas.table, ...list];
}

/** Las tablas que se aplican en el expediente: las registradas y, si procede, la de COMPÁS. */
export function effectiveCorrespondences(
  tables: readonly RecommendationLineCorrespondence[] | undefined,
  municipalityId: string,
  profile: Pick<ExternalHealthProfile, "id" | "text" | "validatedAt" | "createdAt"> & { title?: string } | undefined,
): RecommendationLineCorrespondence[] {
  const lines = ACTION_PLAN_CATALOG.map(m => municipalChoiceLine(municipalActionPlanModule(municipalityId, m)));
  return withCompasCorrespondence(tables, compasCorrespondence(municipalityId, profile, lines));
}
