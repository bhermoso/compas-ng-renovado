import type { DeliberativePrioritySelection } from "../deliberative-prioritisation";
import type { LecturaEstrategicaLocal } from "../strategic-scenario";
import { getSupportDocument, supportDocumentIdsCitedIn } from "../strategy/SupportDocuments";
import { repertoireEntry, type RepertoireEntry, type RepertoireEntryKind } from "../strategy/StrategicRepertoire";
import { HEALTHY_HABITS_MEASURES } from "./HealthyHabitsMeasures";

export type CatalogDecisionStatus = "pending" | "accepted" | "adapted" | "rejected";

/**
 * Procedencia de un elemento del catálogo. «literal»: reproduce un objetivo o
 * indicador oficial; «adaptado»: parte de un objetivo o programa concreto con
 * redacción de COMPÁS; «propio»: redacción de COMPÁS sin texto oficial equivalente.
 */
export interface CatalogElementProvenance {
  kind: "literal" | "adaptado" | "propio";
  source: string;
  /** Documentos del repositorio común de documentación de apoyo citados en `source`. */
  documents?: readonly string[];
  /** Documento del que el catálogo toma el elemento, si no es la fuente de fondo (p. ej. un Plan Local). */
  via?: string;
  /** Entrada del repertorio estratégico que el elemento reproduce literalmente (§14). */
  repertoire?: string;
  /** Nivel del texto en su fuente cuando el Plan lo coloca en otro nivel (§14.5). */
  originLevel?: string;
}

/** Referencia metodológica propuesta; no constituye acuerdo municipal ni protocolo oficial validado. */
export interface IndicatorMeasureReference {
  correspondence: "directa" | "parcial" | "insuficiente";
  measureUnit: string;
  instrument: string;
  population: string;
  calculation: string;
  timing: string;
  suggestedCustodian: string;
  limitation: string;
}

export interface CatalogIndicatorTemplate {
  measureReference?: IndicatorMeasureReference;
  code: string;
  /** Visible notation; code remains the persistent identifier. */
  displayCode?: string;
  title: string;
  unit: "%" | "Nº" | "Puntos";
  suggestedSource: string;
  direction: "ascending" | "descending";
  periodicity: "Anual";
  operationalDefinition: string;
  calculationMethod: string;
  disaggregation: string;
  baseline: string;
  target: string;
  dataOwner: string;
  qualityCriterion: string;
  limitation: string;
  provenance?: CatalogElementProvenance;
}

export interface CatalogSpecificObjectiveTemplate {
  code: string;
  /** Código editorial mostrado en el Plan territorial; el código canónico se conserva en `code`. */
  displayCode?: string;
  title: string;
  indicator: CatalogIndicatorTemplate;
  provenance?: CatalogElementProvenance;
}

export interface CatalogGeneralObjectiveTemplate {
  code: string;
  displayCode?: string;
  /** Editorial label scoped to this module version, never inferred from a reused code. */
  thematicBlockName?: string;
  title: string;
  specificObjectives: readonly CatalogSpecificObjectiveTemplate[];
  provenance?: CatalogElementProvenance;
}

export interface ActionPlanCatalogModule {
  id: string;
  version: string;
  title: string;
  strategicObjective: string;
  strategicObjectiveDisplayCode?: string;
  strategicObjectiveProvenance?: CatalogElementProvenance;
  sourceLabel: string;
  sourceDate: string;
  /** Documentos para aplicar la línea, independientes de la procedencia de sus objetivos. */
  supportDocumentIds?: readonly string[];
  /** Objetivo e indicador literales del repertorio estratégico (identificadores) que sirven de referencia al marco de evaluación, fuera de la elección de objetivos e indicadores. */
  evaluationReference?: {
    objective: string;
    indicator: string;
  };
  generalObjectives: readonly CatalogGeneralObjectiveTemplate[];
  cautions: readonly string[];
}

export interface CatalogElementDecision {
  elementId: string;
  status: CatalogDecisionStatus;
  adaptedText?: string;
}

export interface MunicipalActionPlanModuleReview {
  id: string;
  municipalityId: string;
  moduleId: string;
  moduleVersion: string;
  sourceLecturaId: string;
  sourcePrioritySelectionId: string;
  sourceScenarioIds: string[];
  decisions: CatalogElementDecision[];
  reviewedBy: string;
  reviewedAt: string;
  requiresHumanValidation: true;
}

export interface EligibleActionPlanModule {
  module: ActionPlanCatalogModule;
  sourceScenarioIds: string[];
}

const sharedCautions = [
  "La arquitectura es una propuesta común y no se incorpora al Plan de Acción sin revisión expresa del Grupo Motor.",
  "Las definiciones operacionales, numeradores, denominadores y fuentes deben cerrarse antes de la primera medición.",
  "La línea base, la meta y la entidad responsable del dato deben acordarse en el municipio.",
  "El sistema no genera actuaciones, responsables, plazos, recursos ni presupuestos.",
] as const;

function indicator(
  code: string,
  title: string,
  source: string,
  unit: "%" | "Nº" | "Puntos" = "%",
  direction: "ascending" | "descending" = "ascending",
  overrides: Partial<Omit<CatalogIndicatorTemplate, "code" | "title" | "unit" | "suggestedSource" | "direction">> = {}
): CatalogIndicatorTemplate {
  return {
    code,
    title,
    unit,
    suggestedSource: source,
    direction,
    periodicity: "Anual",
    operationalDefinition: "Pendiente de cierre operativo antes de la primera medición. Deben fijarse la población o unidad elegible, el criterio de cumplimiento, el periodo de observación y el instrumento o registro utilizado.",
    calculationMethod: unit === "%"
      ? "Porcentaje = (nº de personas/unidades que cumplen el criterio definido / nº total de personas/unidades elegibles con dato válido) × 100. Numerador y denominador concretos pendientes de cierre."
      : "Recuento de unidades únicas que cumplen el criterio definido durante el periodo evaluado. Criterio concreto pendiente de cierre.",
    disaggregation: "Sexo y grupo de edad cuando el indicador se refiera a personas y la fuente lo permita; otras variables cuando sean pertinentes y justificadas.",
    baseline: "Por establecer mediante el primer corte consolidado con la definición operacional cerrada.",
    target: "Por acordar tras disponer de línea base y horizonte temporal del Plan.",
    dataOwner: "Pendiente de asignación formal a la entidad o recurso que custodie la fuente primaria.",
    qualityCriterion: "Evitar dobles recuentos; documentar numerador y denominador; mantener estable la definición; registrar datos faltantes y cambios de fuente.",
    limitation: "Evalúa el objetivo específico definido y no debe interpretarse aisladamente como medida global de la línea estratégica.",
    ...overrides,
  };
}

function oe(code: string, title: string, ind: CatalogIndicatorTemplate): CatalogSpecificObjectiveTemplate {
  return { code, title, indicator: ind };
}

function og(code: string, title: string, ...specificObjectives: CatalogSpecificObjectiveTemplate[]): CatalogGeneralObjectiveTemplate {
  return { code, title, specificObjectives };
}

const ENV_SOURCE = "Registro específico de la intervención/Plan";
const ADI_FAMILY = "Evaluación pre/post de competencias familiares";
const ADI_LEISURE = "Registros de ocio saludable";
const ADI_PERCEPTION = "Cuestionario pre/post de percepción/normalización";
const ADI_CONTROL = "Registros de control/inspección";
const ADI_ACCESS = "Registros de detección, derivación y acceso";
const ADI_COORDINATION = "Memoria técnica y registros de coordinación";

const HEALTHY_AGING_BASE: ActionPlanCatalogModule = {
  id: "env-2027-2030",
  version: "3.1",
  title: "Envejecimiento saludable",
  strategicObjective: "Favorecer un envejecimiento saludable, promoviendo la autonomía, el bienestar, las relaciones sociales significativas, la participación y el reconocimiento social de las personas mayores, y fortaleciendo la capacidad comunitaria para prevenir y abordar situaciones de soledad y aislamiento social.",
  sourceLabel: "Catálogo estructural de COMPÁS · arquitectura y fichas técnicas (26/08/2026)",
  sourceDate: "2026-08-26",
  cautions: sharedCautions,
  generalObjectives: [
    og("ENV-OG1", "Preservar la autonomía y el bienestar de las personas mayores",
      oe("ENV-OE1.1", "Mantener la autonomía funcional de las personas mayores con riesgo de deterioro que participan en intervenciones preventivas.", indicator("ENV-I1.1", "% de participantes que mantienen o mejoran su nivel de autonomía funcional entre la valoración inicial y la de seguimiento.", ENV_SOURCE)),
      oe("ENV-OE1.2", "Mejorar el bienestar emocional de las personas mayores participantes en intervenciones específicamente dirigidas a este fin.", indicator("ENV-I1.2", "% de participantes que mejoran su situación de bienestar emocional entre la valoración inicial y la de seguimiento, de acuerdo con el instrumento establecido.", ENV_SOURCE))),
    og("ENV-OG2", "Prevenir y reducir la soledad no deseada",
      oe("ENV-OE2.1", "Aumentar la detección de situaciones de soledad o riesgo de soledad entre las personas mayores contactadas por los recursos y agentes participantes.", indicator("ENV-I2.1", "% de personas mayores susceptibles de valoración a las que se aplica el procedimiento acordado de detección de soledad. Referencia: CEL Tool/UCLA-3.", "CEL Tool/UCLA-3")),
      oe("ENV-OE2.2", "Reducir la soledad percibida entre las personas mayores incorporadas a una intervención por situación de soledad.", indicator("ENV-I2.2", "% de participantes que reducen su nivel de soledad entre la valoración inicial y el seguimiento. Referencia: De Jong Gierveld.", "De Jong Gierveld"))),
    og("ENV-OG3", "Fortalecer las relaciones sociales y el apoyo social",
      oe("ENV-OE3.1", "Mejorar la red social de las personas mayores identificadas con riesgo de aislamiento social.", indicator("ENV-I3.1", "% de participantes con riesgo inicial de aislamiento social que mejoran su puntuación en LSNS-6 en el seguimiento.", "LSNS-6")),
      oe("ENV-OE3.2", "Mejorar el apoyo social percibido por las personas mayores identificadas con apoyo insuficiente.", indicator("ENV-I3.2", "% de participantes con apoyo social insuficiente que mejoran su puntuación en Duke-UNC-11 durante el seguimiento.", "Duke-UNC-11"))),
    og("ENV-OG4", "Incrementar la vinculación y participación comunitaria de las personas mayores",
      oe("ENV-OE4.1", "Aumentar la participación de las personas mayores en actividades comunitarias significativas para ellas.", indicator("ENV-I4.1", "% de participantes que incorporan o recuperan al menos una actividad comunitaria significativa identificada en su proceso de intervención.", ENV_SOURCE)),
      oe("ENV-OE4.2", "Incrementar el protagonismo de las personas mayores como agentes activos de la comunidad.", indicator("ENV-I4.2", "% de participantes que desempeñan un papel activo de organización, dinamización, voluntariado, formación, representación o apoyo mutuo en alguna iniciativa comunitaria.", ENV_SOURCE))),
    og("ENV-OG5", "Reducir el edadismo y promover una imagen social positiva de las personas mayores",
      oe("ENV-OE5.1", "Reducir las actitudes edadistas entre las personas participantes en intervenciones comunitarias específicamente dirigidas a este fin.", indicator("ENV-I5.1", "% de participantes que reducen su nivel de actitudes edadistas entre la evaluación inicial y final.", ENV_SOURCE)),
      oe("ENV-OE5.2", "Incrementar la visibilidad de las personas mayores como personas capaces, diversas y socialmente activas en las iniciativas comunitarias.", indicator("ENV-I5.2", "% de iniciativas de sensibilización sobre envejecimiento incluidas en el Plan que incorporan participación directa de personas mayores en su diseño o desarrollo.", ENV_SOURCE))),
    og("ENV-OG6", "Fortalecer la capacidad comunitaria para prevenir y abordar la soledad y el aislamiento social",
      oe("ENV-OE6.1", "Aumentar la capacidad de los agentes comunitarios para identificar y canalizar situaciones de soledad o riesgo de aislamiento social.", indicator("ENV-I6.1", "Nº de agentes comunitarios activos que han detectado, orientado o derivado al menos una situación conforme al procedimiento establecido durante el periodo evaluado.", "Registro de agentes/activos comunitarios", "Nº")),
      oe("ENV-OE6.2", "Incrementar la implicación de los activos comunitarios en actuaciones orientadas a favorecer relaciones sociales y prevenir la soledad.", indicator("ENV-I6.2", "Nº de activos comunitarios que participan de forma efectiva en al menos una actuación de la estrategia comunitaria durante el periodo evaluado.", "Registro de agentes/activos comunitarios", "Nº"))),
    og("ENV-OG7", "Consolidar una respuesta comunitaria coordinada para el envejecimiento saludable",
      oe("ENV-OE7.1", "Consolidar la participación estable de los recursos sanitarios, sociales, municipales y comunitarios en la coordinación de la línea de envejecimiento saludable.", indicator("ENV-I7.1", "% de entidades y servicios comprometidos con la línea que cumplen el criterio establecido de participación regular en su estructura de coordinación.", "Actas y registro de coordinación/derivaciones")),
      oe("ENV-OE7.2", "Mejorar la continuidad entre la detección comunitaria, la valoración y la respuesta ante situaciones de soledad o aislamiento.", indicator("ENV-I7.2", "% de situaciones derivadas a la red en las que consta valoración y respuesta del recurso receptor dentro del plazo establecido.", "Actas y registro de coordinación/derivaciones"))),
    og("ENV-OG8", "Mejorar la accesibilidad de los entornos y recursos comunitarios para favorecer la autonomía y participación de las personas mayores",
      oe("ENV-OE8.1", "Reducir las barreras de accesibilidad identificadas como prioritarias en los espacios y equipamientos comunitarios.", indicator("ENV-I8.1", "% de barreras de accesibilidad priorizadas que han sido eliminadas o corregidas durante el periodo evaluado.", "Inventario/revisión de accesibilidad")),
      oe("ENV-OE8.2", "Mejorar la accesibilidad de los recursos y actividades comunitarias dirigidos o abiertos a las personas mayores.", indicator("ENV-I8.2", "% de recursos y actividades evaluados que cumplen los criterios de accesibilidad previamente establecidos.", "Inventario/revisión de accesibilidad"))),
    og("ENV-OG9", "Reducir las barreras digitales que limitan la autonomía y participación de las personas mayores",
      oe("ENV-OE9.1", "Mejorar las competencias digitales funcionales de las personas mayores con dificultades para utilizar servicios digitales.", indicator("ENV-I9.1", "% de participantes que mejoran su nivel de competencia en una prueba práctica de tareas digitales previamente definida.", "Prueba práctica/registro formativo")),
      oe("ENV-OE9.2", "Aumentar la autonomía de las personas mayores para realizar gestiones digitales esenciales.", indicator("ENV-I9.2", "% de participantes que, al finalizar la intervención, realizan autónomamente las gestiones digitales esenciales establecidas.", "Prueba práctica/registro formativo"))),
  ],
};

const ADDICTIONS_BASE: ActionPlanCatalogModule = {
  id: "adi-2027-2030",
  version: "3.1",
  title: "Prevención y abordaje de las adicciones",
  strategicObjective: "Reducir los factores de riesgo y las consecuencias asociadas a las adicciones, reforzando los factores de protección y la respuesta comunitaria.",
  sourceLabel: "Catálogo estructural de COMPÁS · arquitectura y fichas técnicas (26/08/2026)",
  sourceDate: "2026-08-26",
  cautions: sharedCautions,
  generalObjectives: [
    og("ADI-OG1", "Reforzar la capacidad preventiva de las familias",
      oe("ADI-OE1.1", "Mejorar las competencias de madres, padres y personas cuidadoras para prevenir conductas adictivas en menores.", indicator("ADI-I1.1", "% de participantes que mejoran sus competencias preventivas entre la evaluación inicial y final.", ADI_FAMILY)),
      oe("ADI-OE1.2", "Mejorar la capacidad de las familias para identificar precozmente situaciones de riesgo relacionadas con adicciones.", indicator("ADI-I1.2", "% de participantes que identifican correctamente las situaciones de riesgo definidas en la evaluación final.", ADI_FAMILY))),
    og("ADI-OG2", "Incrementar las alternativas protectoras de ocio",
      oe("ADI-OE2.1", "Aumentar la participación regular de adolescentes y jóvenes en alternativas de ocio saludable.", indicator("ADI-I2.1", "% de participantes que mantienen la frecuencia mínima establecida de participación en alternativas de ocio saludable.", ADI_LEISURE)),
      oe("ADI-OE2.2", "Aumentar la participación juvenil en el diseño y organización de alternativas de ocio saludable.", indicator("ADI-I2.2", "% de iniciativas de ocio en cuya planificación o desarrollo participan activamente adolescentes o jóvenes.", ADI_LEISURE))),
    og("ADI-OG3", "Reducir la normalización social de las adicciones y aumentar la percepción de riesgo",
      oe("ADI-OE3.1", "Aumentar la percepción de riesgo asociada a los consumos y conductas adictivas priorizados.", indicator("ADI-I3.1", "% de participantes que aumentan su percepción de riesgo entre la evaluación inicial y final.", ADI_PERCEPTION)),
      oe("ADI-OE3.2", "Reducir la aceptación o normalización social de los consumos y conductas adictivas priorizados.", indicator("ADI-I3.2", "% de participantes que reducen su nivel de aceptación o normalización entre la evaluación inicial y final.", ADI_PERCEPTION))),
    og("ADI-OG4", "Reducir la accesibilidad de menores a sustancias y actividades adictivas reguladas",
      oe("ADI-OE4.1", "Reducir el acceso de menores a alcohol, tabaco, nicotina y vapeadores en los ámbitos sometidos a control preventivo.", indicator("ADI-I4.1", "% de controles realizados en los que se detecta incumplimiento de la normativa de acceso o venta a menores.", ADI_CONTROL, "%", "descending")),
      oe("ADI-OE4.2", "Reducir el acceso de menores al juego con dinero en los ámbitos sometidos a control preventivo.", indicator("ADI-I4.2", "% de controles realizados en los que se detecta incumplimiento de las restricciones de acceso de menores al juego.", ADI_CONTROL, "%", "descending"))),
    og("ADI-OG5", "Mejorar la detección, orientación y vinculación con los recursos ante problemas de adicción",
      oe("ADI-OE5.1", "Aumentar la detección precoz de personas con consumos o conductas adictivas de riesgo en los recursos participantes.", indicator("ADI-I5.1", "% de población diana atendida a la que se aplica el procedimiento de detección establecido.", ADI_ACCESS)),
      oe("ADI-OE5.2", "Aumentar el acceso efectivo al recurso adecuado de las personas que requieren intervención.", indicator("ADI-I5.2", "% de personas derivadas de las que consta primer contacto o atención en el recurso receptor.", ADI_ACCESS))),
    og("ADI-OG6", "Fortalecer la calidad y coordinación de la prevención comunitaria",
      oe("ADI-OE6.1", "Aumentar la utilización de intervenciones preventivas con fundamento técnico o evidencia documentada.", indicator("ADI-I6.1", "% de intervenciones preventivas del Plan que cumplen los criterios técnicos previamente establecidos.", ADI_COORDINATION)),
      oe("ADI-OE6.2", "Aumentar la ejecución coordinada de intervenciones preventivas entre los agentes y entidades.", indicator("ADI-I6.2", "% de intervenciones preventivas del Plan desarrolladas conjuntamente por dos o más agentes o entidades.", ADI_COORDINATION))),
  ],
};


// ── Bienestar emocional y salud mental · versión 1.0, redacción literal ──────
// Decisiones del responsable de 30/11/2026 (CONTRACT-ACTION-PLAN-CATALOG §14): cada
// objetivo e indicador reproduce literalmente una entrada del repertorio estratégico
// (src/domain/strategy/StrategicRepertoire.ts), con su referencia exacta. El municipio
// y la población destinataria se declaran aparte, sin tocar la redacción.

const BEM_IBSE = "Encuesta Andaluza de Salud (referencia andaluza) o encuesta municipal con el mismo instrumento (IBSE, Bericat 2014, escala común 0–100)";
const BEM_EAS = "Encuesta Andaluza de Salud (referencia no local) o encuesta municipal con el mismo instrumento";
const BEM_SOLEDADES = "Sistema de seguimiento del Marco Estratégico Estatal de las Soledades (referencia estatal) o encuesta municipal con la misma pregunta";
const BEM_EDU = "Registro del Plan con los centros educativos";
const BEM_ASSETS = "Localiza Salud y registro de activos del Plan";
const BEM_LINK = "Registro de orientación y derivación del Plan";
const BEM_COORDINATION = "Memoria técnica y registros de coordinación del Plan";
const BEM_SUPPORT = "Cuestionarios de satisfacción del programa de apoyo mutuo";

const IBSE_POPULATION_INDICATOR = {
  operationalDefinition:
    "Media de la puntuación del Índice de Bienestar Socioemocional (IBSE) de las personas participantes en el monitor municipal. Cada pregunta se lleva a una escala 0–100 en la que más es mejor; cada factor es la media de sus dos preguntas y el índice, la media de los cuatro factores.",
  calculationMethod:
    "Suma de las puntuaciones IBSE de los registros válidos (ocho preguntas contestadas) / nº de registros válidos. Se informa también la media reponderada por edad y sexo con el padrón, separada de la observada.",
  disaggregation: "Para el PESMA-A, declarar el límite de edad aplicado y confirmar si incluye los 16 años. Presentar los tramos del monitor municipal por separado, así como el desglose por edad y sexo y los factores Vínculo, Situación, Control y Persona.",
  baseline: "Primer monitor municipal con el instrumento, la escala común y el procedimiento de recogida que se mantendrán en las mediciones siguientes.",
  qualityCriterion: "Mismo instrumento, escala y procedimiento en cada medición; declarar modo de respuesta, periodo y composición de la muestra (SAM).",
  limitation: "Con muestra voluntaria no estima la media de la población. Solo es comparable con mediciones que usen el mismo procedimiento; no con encuestas de otro modo de administración sin declararlo.",
} as const;

const REPERTOIRE_LEVEL: Readonly<Record<RepertoireEntryKind, string>> = {
  "objetivo-estrategico": "objetivo estratégico",
  "objetivo-general": "objetivo general",
  "objetivo-especifico": "objetivo específico",
  "objetivo-programa": "objetivo de programa",
  "linea-accion": "línea de acción",
  "linea-estrategica": "línea estratégica",
  indicador: "indicador",
};
type PlanLevel = "estrategico" | "general" | "especifico" | "indicador";
const SAME_LEVEL: Readonly<Record<PlanLevel, RepertoireEntryKind>> = {
  estrategico: "objetivo-estrategico", general: "objetivo-general", especifico: "objetivo-especifico", indicador: "indicador",
};

function repertoireText(id: string): RepertoireEntry {
  const entry = repertoireEntry(id);
  if (!entry) throw new Error(`Entrada del repertorio estratégico inexistente: ${id}`);
  return entry;
}

/** Procedencia literal de un elemento: documento, referencia exacta y nivel en su fuente cuando cambia (§14.5). */
function literalProvenance(id: string, level: PlanLevel, note?: string): CatalogElementProvenance {
  const entry = repertoireText(id);
  const document = getSupportDocument(entry.document)?.shortName ?? entry.document;
  const origin = entry.kind === SAME_LEVEL[level] ? "" : ` En su fuente es ${REPERTOIRE_LEVEL[entry.kind]}.`;
  return {
    kind: "literal",
    source: `${document}, ${entry.reference}.${origin}${note ? ` ${note}` : ""}`,
    documents: [entry.document],
    repertoire: entry.id,
    ...(entry.kind === SAME_LEVEL[level] ? {} : { originLevel: REPERTOIRE_LEVEL[entry.kind] }),
  };
}

const BEM_STRATEGIC = "sns-salud-mental:2.1";

// Cotejo metodológico preliminar: mantener las unidades persistidas hasta revisar
// los consumidores de medidas binarias y compuestas. No inventar valores locales.
const BEM_MEASURE_REFERENCES: Readonly<Record<string, IndicatorMeasureReference>> = {
  "BEM-I1.1": {
    correspondence: "directa",
    measureUnit: "Puntos (0–100)",
    instrument: "Índice de Bienestar Socioemocional, Eduardo Bericat (2014), ocho preguntas y cuatro factores. El PESMA-A usa la EAS 2023 como referencia; comprobar equivalencia del cuestionario, de la codificación y de la entrevista antes de comparar.",
    population: "El PESMA-A imprime «> 16 años» en el OE1, indicador 2. La muestra adulta de la EAS empieza a los 16 años. Confirmar si el cálculo publicado para el PESMA-A aplicó un filtro distinto. Mantener aparte los demás tramos del monitor municipal.",
    calculation: "Para el monitor municipal, transformar las ocho respuestas válidas a la misma escala de 0 a 100 y calcular los cuatro factores de dos ítems y el índice. Informar el número de casos válidos, su media y, si existe, la media ajustada por edad y sexo por separado.",
    timing: "Primer corte municipal comparable y repetición con el mismo procedimiento y periodo de recogida. Referencia PESMA-A: EAS 2023.",
    suggestedCustodian: "Equipo municipal responsable de la encuesta o del monitor; designar responsable de recogida y consolidación.",
    limitation: "Una muestra voluntaria informa sobre sus participantes. Mantener el valor 75,94 como referencia andaluza publicada por el PESMA-A y documentar las diferencias antes de compararlo con la media municipal.",
  },
  "BEM-I2.1": {"correspondence":"parcial","measureUnit":"%","instrument":"Pregunta del sistema de seguimiento de las Soledades; verificar texto completo, opciones y universo.","population":"Población general elegible según la encuesta de referencia.","calculation":"100 × respuestas siempre o casi siempre / respuestas válidas.","timing":"Cortes comparables acordados.","suggestedCustodian":"Equipo de encuesta municipal.","limitation":"Mide soledad percibida, no directamente oportunidades de participación."},
  "BEM-I2.2": {
    correspondence: "parcial",
    measureUnit: "%",
    instrument: "Duke-UNC-11 de apoyo social funcional, Broadhead y colaboradores, con validación española de Bellón y colaboradores (1996). La EPVSA emplea la EAS; su informe publica el resultado, pero no especifica el punto de corte aplicado.",
    population: "Población adulta de la EAS (16 años o más en la muestra). Documentar el filtro exacto de publicación y permitir el desglose por sexo, edad y estudios.",
    calculation: "100 × personas clasificadas con apoyo bajo / personas con puntuación global válida. Confirmar primero la codificación de la EPVSA. La recodificación reconstruida por COMPÁS (global <55 para la variable P57GLOBAL_R) y el criterio de la validación española se documentan aparte.",
    timing: "Primer corte con la regla confirmada y cortes posteriores con el mismo procedimiento. Referencia EPVSA: EAS 2023, 64,8 % en Andalucía.",
    suggestedCustodian: "Equipo responsable de la encuesta municipal. Solicitar a la unidad responsable de la EAS o EPVSA la definición oficial de la clasificación.",
    limitation: "Mide el apoyo percibido por las personas. La existencia, el alcance y el funcionamiento de redes comunitarias de apoyo mutuo requieren evidencias propias.",
  },
  "BEM-I2.3": {"correspondence":"insuficiente","measureUnit":"%","instrument":"Pregunta del sistema de seguimiento de las Soledades; verificar cuestionario original.","population":"Personas de 65 años o más.","calculation":"100 × respuestas siempre o casi siempre / respuestas válidas en ese grupo.","timing":"Cortes comparables acordados.","suggestedCustodian":"Equipo de encuesta municipal.","limitation":"No mide detección temprana ni cubre todo el ciclo vital."},
  "BEM-I3.1": {"correspondence":"parcial","measureUnit":"Nº","instrument":"Registro de implantación de GEA y GRUBEA, con identificador de centro.","population":"Centros escolares del ámbito acordado.","calculation":"Contar centros únicos que cumplen el criterio de implantación; confirmar si la fuente exige ambos programas.","timing":"Corte por curso escolar.","suggestedCustodian":"Centros educativos y coordinación de los programas.","limitation":"No mide la totalidad de programas preventivos ni sus resultados."},
  "BEM-I3.2": {"correspondence":"directa","measureUnit":"%","instrument":"Registro de docentes y acreditaciones de formación; confirmar criterio oficial.","population":"Docentes del ámbito y periodo acordados.","calculation":"100 × docentes únicos con formación específica acreditada / docentes elegibles; comparar cortes.","timing":"Corte por curso escolar.","suggestedCustodian":"Administración educativa y centros.","limitation":"La tasa no mide competencias adquiridas ni detección efectiva."},
  "BEM-I3.3": {
    correspondence: "parcial",
    measureUnit: "% entre semana y % en fin de semana",
    instrument: "Pregunta P.25a del cuestionario EAS 2023 de menores (IP25B01_2023 e IP25B02_2023). Uso de aparatos electrónicos fuera de los deberes, informado por la persona adulta que responde por el menor.",
    population: "Población de 8 a 15 años. El informe de seguimiento EPVSA publica por separado los grupos de 8–11 y 12–15 años.",
    calculation: "Por tramo de edad y tipo de día: 100 × respuestas clasificadas por encima de dos horas / respuestas válidas del mismo tramo y tipo de día. Confirmar en la ficha de explotación cómo codificó la EAS la categoría «de 2 a 3 h». Mantener separados los dos resultados.",
    timing: "Primer corte con el mismo cuestionario y repetición en un periodo comparable. Referencia EPVSA: EAS 2023.",
    suggestedCustodian: "Equipo designado para la encuesta municipal, con apoyo de los centros educativos cuando participen en la recogida.",
    limitation: "Recoge tiempo de uso declarado. El efecto sobre el tiempo compartido con familiares y amistades exige otra evidencia. El informe de seguimiento posterior confirma que se busca una disminución.",
  },
  "BEM-I3.4": {"correspondence":"directa","measureUnit":"Nº","instrument":"Registro de actuaciones difundidas y justificantes de difusión.","population":"Actuaciones elegibles de sensibilización y prevención en el ámbito local.","calculation":"Recuento de actuaciones únicas difundidas durante el periodo; no contar publicaciones duplicadas como actuaciones nuevas.","timing":"Corte anual propuesto.","suggestedCustodian":"Centros y entidades que realizan la difusión.","limitation":"Mide actividad difundida, no reducción de abuso o conductas adictivas."},
  "BEM-I4.1": {"correspondence":"parcial","measureUnit":"Nº","instrument":"Localiza Salud: registro con identificador y estado de validación; EPVSA, programa P04, indicador 2.","population":"Activos del ámbito territorial acordado.","calculation":"Recuento acumulativo de activos únicos registrados y validados; confirmar tratamiento de bajas y cambios de estado en la fuente.","timing":"Corte anual propuesto.","suggestedCustodian":"Equipo custodio del mapa de activos.","limitation":"El volumen acumulado no acredita actualización anual ni vigencia de todos los activos."},
  "BEM-I4.2": {"correspondence":"directa","measureUnit":"Nº","instrument":"Registro de recomendaciones del SSPA; confirmar disponibilidad y cobertura.","population":"Recomendaciones emitidas por profesionales del SSPA en el ámbito acordado.","calculation":"Recuento de recomendaciones documentadas; diferenciar recomendaciones de personas únicas.","timing":"Corte anual propuesto.","suggestedCustodian":"Servicios sanitarios custodios del registro.","limitation":"Sin registro disponible, dato no calculable; no sustituir por encuesta ni por número de activos."},
  "BEM-I5.1": {"correspondence":"directa","measureUnit":"SÍ/NO","instrument":"Actas o documentación verificable de espacios de coordinación.","population":"Espacio de colaboración entre salud mental, adicciones y atención primaria del ámbito local.","calculation":"Sí si existe evidencia de un espacio conforme al criterio acordado; no si se verifica su inexistencia; sin evidencia suficiente, no calculable.","timing":"Corte anual propuesto.","suggestedCustodian":"Servicios participantes en la coordinación.","limitation":"La existencia no acredita calidad ni continuidad asistencial."},
  "BEM-I6.1": {"correspondence":"parcial","measureUnit":"Nº y % (dos componentes)","instrument":"Registro de campañas y estimación documentada de alcance.","population":"Campañas elegibles y población de referencia territorial.","calculation":"Separar número de campañas únicas y 100 × personas únicas alcanzadas / población de referencia; sin alcance deduplicado, porcentaje no calculable.","timing":"Corte anual propuesto.","suggestedCustodian":"Entidades responsables de campañas y registros de alcance.","limitation":"No sumar ambos componentes; alcance no equivale a alfabetización ni cambio de actitudes."},
  "BEM-I6.2": {"correspondence":"directa","measureUnit":"% de variación","instrument":"Registro agregado de cribado e identificación en servicios sanitarios y sociales.","population":"Personas únicas identificadas en riesgo según criterio de cribado acordado.","calculation":"Propuesta: 100 × (identificadas en corte actual − identificadas en corte base) / identificadas en corte base; confirmar definición oficial; base cero, no calculable.","timing":"Periodos equivalentes acordados.","suggestedCustodian":"Servicios sanitarios y sociales custodios de datos agregados.","limitation":"Depende de cobertura de cribado; no interpreta el aumento como aumento del riesgo poblacional."},
  "BEM-I6.3": {"correspondence":"directa","measureUnit":"Nº","instrument":"Registro de acuerdos y protocolos firmados.","population":"Acuerdos y protocolos de prevención del suicidio en el ámbito acordado.","calculation":"Recuento de instrumentos únicos firmados en el periodo; evitar duplicar versiones o copias.","timing":"Corte anual propuesto.","suggestedCustodian":"Instituciones firmantes y coordinación local.","limitation":"No mide por sí solo implementación efectiva."},
  "BEM-I7.1": {"correspondence":"insuficiente","measureUnit":"Nº por comunidad","instrument":"Actas y registro de propuestas de comunidades de aprendizaje.","population":"Comunidades de aprendizaje sobre estigma en adicciones.","calculation":"Recuento de propuestas únicas resultantes por comunidad; conservar identificación de la comunidad.","timing":"Corte por ciclo de trabajo acordado.","suggestedCustodian":"Entidades y comunidades participantes.","limitation":"No mide reducción del estigma ni estigma en salud mental en general."},
  "BEM-I7.2": {"correspondence":"insuficiente","measureUnit":"Pendiente de instrumento","instrument":"Cuestionarios de satisfacción de apoyo mutuo; versión, autoría, validación y escala no identificadas.","population":"Personas receptoras, agentes y profesionales, por separado.","calculation":"No fijar puntuación agregada hasta identificar instrumento y reglas de cálculo; informar grupos por separado.","timing":"Primer trimestre de 2027 y primer trimestre de 2029 según fuente.","suggestedCustodian":"Equipo custodio del programa de apoyo mutuo.","limitation":"Satisfacción no equivale a bienestar ni recuperación; no asumir escala de puntos."},
};

/** Objetivo específico literal con su indicador literal. `code` del objetivo e indicador; `displayCode` posicional. */
function bemOe(
  code: string, displayCode: string, objectiveId: string,
  indicatorCode: string, indicatorDisplayCode: string, indicatorId: string,
  source: string, unit: "%" | "Nº" | "Puntos", direction: "ascending" | "descending",
  overrides: Partial<Omit<CatalogIndicatorTemplate, "code" | "title" | "unit" | "suggestedSource" | "direction">> = {},
  notes: { objective?: string; indicator?: string } = {}
): CatalogSpecificObjectiveTemplate {
  return {
    code, displayCode, title: repertoireText(objectiveId).text,
    provenance: literalProvenance(objectiveId, "especifico", notes.objective),
    indicator: {
      ...indicator(indicatorCode, repertoireText(indicatorId).text, source, unit, direction, overrides),
      displayCode: indicatorDisplayCode,
      measureReference: BEM_MEASURE_REFERENCES[indicatorDisplayCode],
      provenance: literalProvenance(indicatorId, "indicador", notes.indicator),
    },
  };
}

function bemOg(code: string, displayCode: string, objectiveId: string, ...specificObjectives: CatalogSpecificObjectiveTemplate[]): CatalogGeneralObjectiveTemplate {
  return { code, displayCode, title: repertoireText(objectiveId).text, provenance: literalProvenance(objectiveId, "general"), specificObjectives };
}

const MUNICIPAL_SURVEY = "Si la fuente no publica el dato por municipio, se mide con una encuesta municipal con el mismo instrumento (§14.6).";

export const EMOTIONAL_WELLBEING_MODULE: ActionPlanCatalogModule = {
  id: "bem-2027-2030",
  version: "1.0",
  title: "Bienestar emocional y salud mental",
  strategicObjective: repertoireText(BEM_STRATEGIC).text,
  strategicObjectiveProvenance: literalProvenance(BEM_STRATEGIC, "estrategico"),
  sourceLabel: "Repertorio estratégico de COMPÁS · redacción literal del I Plan Estratégico de Salud Mental y Adicciones de Andalucía 2026–2029, la Estrategia de Promoción de una Vida Saludable en Andalucía, la Estrategia de Salud Comunitaria de Andalucía 2026–2030, la Estrategia de Salud Mental del SNS 2022–2026 y el Marco Estratégico Estatal de las Soledades 2026–2030. Cada objetivo e indicador cita su referencia exacta",
  sourceDate: "2026-11-30",
  cautions: [
    "Versión 1.0: cada objetivo e indicador reproduce literalmente su fuente (CONTRACT-ACTION-PLAN-CATALOG §14). El municipio y la población destinataria se declaran en el Plan, sin cambiar la redacción.",
    "La línea se orienta a la promoción del bienestar emocional y a la prevención desde el ámbito local. Incluye objetivos que comprometen a los servicios sanitarios; la atención clínica es competencia del Sistema Sanitario Público de Andalucía y el Plan local coordina, no la sustituye.",
    "Las fichas incluyen una referencia metodológica propuesta; los instrumentos, criterios pendientes y acuerdos municipales deben verificarse antes de medir. Las encuestas sirven para indicadores de encuesta; los registros administrativos requieren su fuente correspondiente.",
    ...sharedCautions,
  ],
  generalObjectives: [
    bemOg("BEM-OG1", "BEM-OG1", "epvsa:OE1.4",
      bemOe("BEM-OE1.1", "BEM-OE1.1", "pesma-a:OE01", "BEM-I1.1", "BEM-I1.1", "pesma-a:OE1.I2", BEM_IBSE, "Puntos", "ascending", IBSE_POPULATION_INDICATOR)),
    bemOg("BEM-L-OG2", "BEM-OG2", "sns-salud-mental:2.2.4",
      bemOe("BEM-L-OE2.1", "BEM-OE2.1", "marco-soledades:2.2", "BEM-L-I2.1", "BEM-I2.1", "marco-soledades:I-soledad-general", BEM_SOLEDADES, "%", "descending", {}, { indicator: MUNICIPAL_SURVEY }),
      bemOe("BEM-OE2.2", "BEM-OE2.2", "marco-soledades:2.3", "BEM-I2.2", "BEM-I2.2", "epvsa:I1.4.5.a", BEM_EAS, "%", "descending", {}, { indicator: `Indicador de la EPVSA para su objetivo 1.4 (Duke-UNC-11). ${MUNICIPAL_SURVEY}` }),
      bemOe("BEM-L-OE2.3", "BEM-OE2.3", "marco-soledades:3.1", "BEM-L-I2.3", "BEM-I2.3", "marco-soledades:I-soledad-65", BEM_SOLEDADES, "%", "descending", {}, { indicator: MUNICIPAL_SURVEY })),
    bemOg("BEM-L-OG3", "BEM-OG3", "sns-salud-mental:2.2",
      bemOe("BEM-L-OE3.1", "BEM-OE3.1", "sns-salud-mental:2.2.6", "BEM-L-I3.1", "BEM-I3.1", "pesma-a:P.01.02.I4", BEM_EDU, "Nº", "ascending", {}, { indicator: "Indicador del programa P.01.02 del PESMA-A, de promoción del bienestar emocional en el ámbito escolar." }),
      bemOe("BEM-L-OE3.2", "BEM-OE3.2", "pesma-a:P.01.02.O2", "BEM-L-I3.2", "BEM-I3.2", "pesma-a:P.01.02.I1", BEM_EDU, "%", "ascending"),
      bemOe("BEM-OE3.3", "BEM-OE3.3", "epvsa:OE1.6", "BEM-I3.3", "BEM-I3.3", "epvsa:I1.6.3.a", BEM_EAS, "%", "descending", {}, { indicator: MUNICIPAL_SURVEY }),
      bemOe("BEM-L-OE3.4", "BEM-OE3.4", "pesma-a:P.01.02.O6", "BEM-L-I3.4", "BEM-I3.4", "pesma-a:P.01.02.I3", BEM_EDU, "Nº", "ascending")),
    bemOg("BEM-L-OG4", "BEM-OG4", "epvsa:OE1.7",
      bemOe("BEM-L-OE4.1", "BEM-OE4.1", "esca:LA2.1.2", "BEM-L-I4.1", "BEM-I4.1", "epvsa-indicadores:P04.I2", BEM_ASSETS, "Nº", "ascending", {}, { indicator: "Cotejado con el PDF oficial de indicadores de la EPVSA." }),
      bemOe("BEM-L-OE4.2", "BEM-OE4.2", "esca:LA2.2.3", "BEM-L-I4.2", "BEM-I4.2", "epvsa:I1.7.1.a", BEM_LINK, "Nº", "ascending", {}, { indicator: "La EPVSA declara que el SSPA aún no dispone de herramienta para contarlas." })),
    bemOg("BEM-L-OG5", "BEM-OG5", "pesma-a:OE05",
      bemOe("BEM-L-OE5.1", "BEM-OE5.1", "pesma-a:P.05.02.O1", "BEM-L-I5.1", "BEM-I5.1", "pesma-a:P.05.02.I1", BEM_COORDINATION, "Nº", "ascending", { operationalDefinition: "Existencia de espacios de colaboración y coordinación entre salud mental, adicciones y atención primaria en el municipio. La fuente lo formula como SÍ/NO; se registra así." })),
    bemOg("BEM-L-OG6", "BEM-OG6", "pesma-a:OE04",
      bemOe("BEM-L-OE6.1", "BEM-OE6.1", "pesma-a:P.04.01.OE6", "BEM-L-I6.1", "BEM-I6.1", "pesma-a:P.04.01.I-alfabetizacion", BEM_COORDINATION, "Nº", "ascending"),
      bemOe("BEM-L-OE6.2", "BEM-OE6.2", "pesma-a:P.04.01.OE7", "BEM-L-I6.2", "BEM-I6.2", "pesma-a:P.04.01.I-deteccion", BEM_LINK, "%", "ascending"),
      bemOe("BEM-L-OE6.3", "BEM-OE6.3", "pesma-a:P.04.01.OE8", "BEM-L-I6.3", "BEM-I6.3", "pesma-a:P.04.01.I-coordinacion", BEM_COORDINATION, "Nº", "ascending")),
    bemOg("BEM-L-OG7", "BEM-OG7", "pesma-a:OE10",
      bemOe("BEM-L-OE7.1", "BEM-OE7.1", "pesma-a:P.10.01.O", "BEM-L-I7.1", "BEM-I7.1", "pesma-a:P.10.01.I2", BEM_COORDINATION, "Nº", "ascending"),
      bemOe("BEM-L-OE7.2", "BEM-OE7.2", "pesma-a:P.10.05.O1", "BEM-L-I7.2", "BEM-I7.2", "pesma-a:P.10.05.I2", BEM_SUPPORT, "Puntos", "ascending")),
  ],
};

/** Versión anterior de la línea (0.2, 10/11/2026): redacción adaptada o propia, sustituida el 30/11/2026. */
export const EMOTIONAL_WELLBEING_PREVIOUS_VERSION = "0.2";

// Procedencia de las líneas de envejecimiento y adicciones (redacción adaptada o propia).
const ada = (source: string): CatalogElementProvenance => ({ kind: "adaptado", source });
const pro = (source: string): CatalogElementProvenance => ({ kind: "propio", source });

function withProvenance(
  module: ActionPlanCatalogModule,
  map: Readonly<Record<string, CatalogElementProvenance>>,
  via?: string
): ActionPlanCatalogModule {
  const complete = (p: CatalogElementProvenance | undefined): CatalogElementProvenance | undefined =>
    p && { ...p, documents: p.documents ?? supportDocumentIdsCitedIn(p.source), ...(via && !p.via ? { via } : {}) };
  const raw = map;
  map = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, complete(v)!]));
  return {
    ...module,
    strategicObjectiveProvenance: map[module.id],
    generalObjectives: module.generalObjectives.map((g) => ({
      ...g,
      provenance: map[g.code],
      specificObjectives: g.specificObjectives.map((s) => ({
        ...s,
        provenance: map[s.code],
        indicator: { ...s.indicator, provenance: map[s.indicator.code] },
      })),
    })),
  };
}


// ── Procedencia de las líneas de envejecimiento saludable y de adicciones ─────
// Ambas son líneas estructurales del catálogo de COMPÁS, comunes a todos los
// expedientes (arquitectura y fichas técnicas del 26/08/2026). Sus textos no nombran
// ningún territorio. La procedencia de fondo se contrastó el 10/11/2026 con el
// Plan de mayores, la EPVSA y la ESCA (PDF en COMPÁS), y con el PESMA-A y la ENA 2017–2024.

export const HEALTHY_AGING_PROVENANCE: Readonly<Record<string, CatalogElementProvenance>> = {
  "env-2027-2030": ada("Plan de mayores, objetivo estratégico 5.1 «Reducir el porcentaje de personas mayores que sufren soledad no deseada» y líneas L1 (Prevención de la dependencia) y L5 (Lucha contra la soledad no deseada); EPVSA, OE 1.4 (bienestar emocional)."),
  "ENV-OG1": ada("Plan de mayores, línea L1 «Prevención de la dependencia»; EPVSA, OE 1.4 «Incrementar la percepción de calidad de vida y de bienestar emocional»."),
  "ENV-OE1.1": ada("Plan de mayores, línea L1 «Prevención de la dependencia» (objetivos estratégicos 1.1 y 1.2, ejercicio físico y alimentación en mayores de 55 años)."),
  "ENV-I1.1": pro("Valoración inicial y de seguimiento de la autonomía funcional; sin indicador equivalente en las fuentes."),
  "ENV-OE1.2": ada("EPVSA, OE 1.4 «Incrementar la percepción de calidad de vida y de bienestar emocional», aplicado a personas mayores participantes."),
  "ENV-I1.2": pro("Valoración inicial y de seguimiento del bienestar emocional; la EPVSA mide el OE 1.4 en población general con la Encuesta Andaluza de Salud."),
  "ENV-OG2": ada("Plan de mayores, objetivo estratégico 5.1 «Reducir el porcentaje de personas mayores que sufren soledad no deseada» y línea L5."),
  "ENV-OE2.1": ada("Plan de mayores, programa P5_1, objetivo 4 «Establecer mecanismos y criterios para la detección, intervención, seguimiento y protección sobre la soledad no deseada y el aislamiento social»."),
  "ENV-I2.1": ada("Plan de mayores, P5_1, indicador de resultado «N.º de personas … detectadas»; COMPÁS lo expresa como porcentaje de personas valoradas con el procedimiento acordado (CEL Tool/UCLA-3)."),
  "ENV-OE2.2": ada("Plan de mayores, objetivo estratégico 5.1, aplicado a las personas incorporadas a una intervención."),
  "ENV-I2.2": pro("Escala de soledad de De Jong Gierveld antes y después; sin indicador equivalente en las fuentes."),
  "ENV-OG3": ada("EPVSA, indicador 1.4.5 (apoyo social y afectivo); Plan de mayores, P5_1 (programas que fomenten la convivencia, la integración y la relación con el medio social)."),
  "ENV-OE3.1": pro("Red social de las personas con riesgo de aislamiento; sin objetivo equivalente en las fuentes (el Plan de mayores trata el aislamiento dentro de la soledad no deseada, P5_1)."),
  "ENV-I3.1": pro("Escala LSNS-6 antes y después."),
  "ENV-OE3.2": ada("EPVSA, OE 1.4, indicador 1.4.5 «Porcentaje de población adulta que percibe como bajo su apoyo social y afectivo», aplicado a participantes."),
  "ENV-I3.2": ada("EPVSA, indicador 1.4.5 (Duke-UNC-11 en la Encuesta Andaluza de Salud); COMPÁS mide el cambio en participantes con apoyo insuficiente."),
  "ENV-OG4": ada("Plan de mayores, P5_1 y P5_2 (participación, convivencia y voluntariado de las personas mayores)."),
  "ENV-OE4.1": ada("Plan de mayores, P5_1 (programas que fomenten la participación y la relación con el medio social de las personas mayores)."),
  "ENV-I4.1": pro("Actividad comunitaria significativa incorporada o recuperada; sin indicador equivalente en las fuentes."),
  "ENV-OE4.2": ada("Plan de mayores, programa P5_2, objetivo 1 «Aumentar el n.º de personas mayores voluntarias en Andalucía»."),
  "ENV-I4.2": ada("Plan de mayores, P5_2, indicador «Incremento porcentual del voluntariado social» por parte de personas mayores; COMPÁS lo amplía a organización, dinamización, formación, representación y apoyo mutuo."),
  "ENV-OG5": ada("Plan de mayores, línea L4 y programa P4_1 «Sensibilización hacia el buen trato», que plantea «estrategias que combatan el edadismo» y una imagen positiva de las personas mayores."),
  "ENV-OE5.1": ada("Plan de mayores, P4_1 (campañas que cuestionen los mitos y estereotipos que dificultan la participación de las personas mayores)."),
  "ENV-I5.1": pro("Actitudes edadistas antes y después; los indicadores de P4_1 son de realización (campañas, anuncios, guías)."),
  "ENV-OE5.2": ada("Plan de mayores, P4_1, objetivo 2 «Incrementar la presencia en medios de comunicación la idea de fomentar el buen trato hacia las personas mayores»."),
  "ENV-I5.2": pro("Participación directa de personas mayores en las iniciativas de sensibilización; sin indicador equivalente en las fuentes."),
  "ENV-OG6": ada("Plan de mayores, P5_1, objetivos 2 (sensibilizar a profesionales), 3 (coordinación) y 4 (detección); ESCA, objetivo específico 2.4 «Facilitar el desarrollo del nivel comunitario en el territorio de adscripción»."),
  "ENV-OE6.1": ada("Plan de mayores, P5_1, objetivo 2 «Sensibilizar a los y las profesionales que intervienen con personas mayores sobre la realidad actual de la Soledad no Deseada» y objetivo 4 (detección)."),
  "ENV-I6.1": ada("Plan de mayores, P5_1, indicador «N.º de profesionales sensibilizados y formados en la detección y atención de personas mayores en situación de soledad no deseada»; COMPÁS cuenta agentes que detectan, orientan o derivan."),
  "ENV-OE6.2": ada("ESCA, líneas de acción 2.1.2 (mapa de activos para la salud de cada UGC) y 2.2.3 (recomendación de activos); EPVSA, OE 1.7."),
  "ENV-I6.2": pro("Activos que participan de forma efectiva en una actuación; sin indicador equivalente en las fuentes."),
  "ENV-OG7": ada("Plan de mayores, P5_1, objetivo 3 «Mejorar la coordinación entre los profesionales que atienden a las personas mayores en relación con la soledad no deseada»; ESCA, línea de acción 2.4.1."),
  "ENV-OE7.1": ada("ESCA, línea de acción 2.4.1 «Realizar acciones de participación y coordinación entre los actores del SSPA y su entorno comunitario en las redes intersectoriales existentes»."),
  "ENV-I7.1": pro("Participación regular en la estructura de coordinación; sin indicador equivalente en las fuentes."),
  "ENV-OE7.2": ada("Plan de mayores, P5_1, objetivo 4 (detección, intervención, seguimiento y protección)."),
  "ENV-I7.2": pro("Valoración y respuesta del recurso receptor en plazo; sin indicador equivalente en las fuentes."),
  "ENV-OG8": ada("Plan de mayores, programa P3_2 «Mejorar las condiciones de accesibilidad y eficiencia energética de los edificios donde residan personas mayores»; COMPÁS lo extiende a espacios y recursos comunitarios."),
  "ENV-OE8.1": pro("Barreras de accesibilidad en espacios y equipamientos comunitarios; el Plan de mayores trata la accesibilidad de los edificios de viviendas (P3_2)."),
  "ENV-I8.1": pro("Inventario de barreras priorizadas; sin indicador equivalente en las fuentes."),
  "ENV-OE8.2": pro("Accesibilidad de recursos y actividades comunitarias; sin objetivo equivalente en las fuentes."),
  "ENV-I8.2": pro("Criterios de accesibilidad previamente establecidos; sin indicador equivalente en las fuentes."),
  "ENV-OG9": pro("El Plan de mayores señala en su diagnóstico la necesidad de «superar la persistente brecha digital», pero no la formula como objetivo."),
  "ENV-OE9.1": pro("Competencias digitales funcionales; sin objetivo equivalente en las fuentes."),
  "ENV-I9.1": pro("Prueba práctica de tareas digitales; sin indicador equivalente en las fuentes."),
  "ENV-OE9.2": pro("Gestiones digitales esenciales; sin objetivo equivalente en las fuentes."),
  "ENV-I9.2": pro("Prueba práctica de gestiones digitales; sin indicador equivalente en las fuentes."),
};

export const ADDICTIONS_PROVENANCE: Readonly<Record<string, CatalogElementProvenance>> = {
  "adi-2027-2030": ada("ENA, área 10.1 «Prevención y reducción del riesgo»; PESMA-A, línea 1 «Promoción y prevención en Salud Mental y Adicciones» y programa P.01.01 «Programa ciudades ante las adicciones»."),
  "ADI-OG1": ada("PESMA-A, programas P.01.02 (asesoramiento, información y formación a familias) y P.02.01 («para reforzar sus habilidades y herramientas parentales»); ENA, objetivo 10.1.5."),
  "ADI-OE1.1": ada("PESMA-A, P.02.01, «para reforzar sus habilidades y herramientas parentales»; P.01.02, programa de familias."),
  "ADI-I1.1": pro("Competencias preventivas de las familias antes y después; sin indicador equivalente en las fuentes."),
  "ADI-OE1.2": ada("PESMA-A, P.01.02 («que contribuya a la detección temprana de casos»); ENA, objetivo 10.1.7 «Detectar precozmente y prevenir los consumos de mayor riesgo»."),
  "ADI-I1.2": pro("Identificación de situaciones de riesgo en la evaluación final; sin indicador equivalente en las fuentes."),
  "ADI-OG2": ada("ENA, objetivo 10.1.6 «Promover conductas y hábitos de vida saludables, uso saludable de las nuevas tecnologías y alternativas de ocio sanas»; PESMA-A, P.01.02 (actividades que promueven «alternativas al consumo de sustancias»)."),
  "ADI-OE2.1": ada("ENA, objetivo 10.1.6 (alternativas de ocio sanas)."),
  "ADI-I2.1": pro("Frecuencia mínima de participación en ocio saludable; sin indicador equivalente en las fuentes."),
  "ADI-OE2.2": pro("Participación juvenil en el diseño del ocio; sin objetivo equivalente en las fuentes."),
  "ADI-I2.2": pro("Iniciativas de ocio con participación activa de jóvenes; sin indicador equivalente en las fuentes."),
  "ADI-OG3": ada("ENA, objetivos 10.1.3 (percepción del riesgo) y 10.1.4 (percepción injustificada en la sociedad, especialmente en menores)."),
  "ADI-OE3.1": ada("ENA, objetivo 10.1.3: «aumentar la percepción del riesgo asociado al consumo y a determinadas conductas adictivas (juego, TICs)»."),
  "ADI-I3.1": pro("Percepción de riesgo antes y después; sin indicador equivalente en las fuentes."),
  "ADI-OE3.2": ada("ENA, objetivo 10.1.4 «Reducir la injustificada percepción en la sociedad y especialmente en menores»."),
  "ADI-I3.2": pro("Aceptación o normalización antes y después; sin indicador equivalente en las fuentes."),
  "ADI-OG4": ada("ENA, objetivo 10.1.2 «Limitar la accesibilidad de los menores a las drogas y a otras conductas susceptibles de adicción»."),
  "ADI-OE4.1": ada("ENA, objetivo 10.1.2, aplicado a alcohol, tabaco, nicotina y vapeadores en los ámbitos sometidos a control preventivo."),
  "ADI-I4.1": pro("Incumplimientos detectados en los controles; sin indicador equivalente en las fuentes."),
  "ADI-OE4.2": ada("ENA, objetivo 10.1.2, aplicado al juego con dinero."),
  "ADI-I4.2": pro("Incumplimientos de las restricciones de acceso de menores al juego; sin indicador equivalente en las fuentes."),
  "ADI-OG5": ada("PESMA-A, OE02 «Mejorar la detección y atención precoz de las personas con problemas de adicciones y/o salud mental» y programa P.02.01; ENA, objetivo 10.1.7."),
  "ADI-OE5.1": ada("ENA, objetivo 10.1.7 «Detectar precozmente y prevenir los consumos de mayor riesgo»; PESMA-A, P.02.01 «Implementar sistemas de detección temprana para identificar a adolescentes y jóvenes en riesgo de desarrollar adicciones»."),
  "ADI-I5.1": pro("Aplicación del procedimiento de detección a la población diana atendida; sin indicador equivalente en las fuentes."),
  "ADI-OE5.2": ada("PESMA-A, P.02.01 «Aumentar el número de adolescentes y jóvenes y familias con esta problemática derivados al programa»."),
  "ADI-I5.2": pro("Primer contacto o atención en el recurso receptor; sin indicador equivalente en las fuentes."),
  "ADI-OG6": ada("PESMA-A, P.01.01 «Planificar y coordinar todas las actuaciones que en materia de prevención de adicciones se desarrollen a nivel local»; ENA, área 10.1 (cobertura de los programas «avalados por la evidencia»)."),
  "ADI-OE6.1": ada("ENA, área 10.1 («garantizando la cobertura universal de aquellos avalados por la evidencia»); PESMA-A, P.01.01 (actuaciones que «la comunidad científica acepta de forma mayoritaria»)."),
  "ADI-I6.1": pro("Intervenciones que cumplen criterios técnicos previamente establecidos; sin indicador equivalente en las fuentes."),
  "ADI-OE6.2": ada("PESMA-A, P.01.01 «Planificar y coordinar todas las actuaciones que en materia de prevención de adicciones se desarrollen a nivel local», «creando estructuras de coordinación»."),
  "ADI-I6.2": pro("Intervenciones desarrolladas por dos o más agentes; sin indicador equivalente en las fuentes."),
};

export const HEALTHY_AGING_MODULE: ActionPlanCatalogModule = withProvenance(HEALTHY_AGING_BASE, HEALTHY_AGING_PROVENANCE);
export const ADDICTIONS_MODULE: ActionPlanCatalogModule = withProvenance(ADDICTIONS_BASE, ADDICTIONS_PROVENANCE);


const habitsSurvey = "Encuesta Andaluza de Salud (VI EAS 2022/23). Para el dato municipal, aplicar sus preguntas y reglas en una encuesta municipal.";

type HabitsPosition = keyof typeof HEALTHY_HABITS_MEASURES extends `HAB-I${infer Position}` ? Position : never;

function habitsSpecific(
  position: HabitsPosition, objective: string, metric: string, ...instrumentDocuments: string[]
): CatalogSpecificObjectiveTemplate {
  const code = `HAB-I${position}` as const;
  const measure = HEALTHY_HABITS_MEASURES[code];
  const indicatorProvenance = literalProvenance(metric, "indicador");
  return {
    code: `HAB-OE${position}`,
    title: repertoireText(objective).text,
    provenance: literalProvenance(objective, "especifico"),
    indicator: {
      ...indicator(code, repertoireText(metric).text, habitsSurvey, "%", "ascending", {
        operationalDefinition: measure.population,
        calculationMethod: measure.calculation,
        dataOwner: measure.suggestedCustodian,
        limitation: measure.limitation,
      }),
      provenance: {
        ...indicatorProvenance, documents: [...(indicatorProvenance.documents ?? []), ...instrumentDocuments],
      },
      measureReference: measure,
    },
  };
}

function habitsGeneral(
  position: number, block: string, objective: string, ...specificObjectives: CatalogSpecificObjectiveTemplate[]
): CatalogGeneralObjectiveTemplate {
  return {
    code: `HAB-OG${position}`,
    title: repertoireText(objective).text,
    thematicBlockName: block,
    provenance: literalProvenance(objective, "general"),
    specificObjectives,
  };
}

export const HEALTHY_HABITS_MODULE: ActionPlanCatalogModule = {
  id: "hab-2027-2030",
  version: "1.0",
  title: "Hábitos saludables",
  strategicObjective: repertoireText("epvsa:LE1").text,
  strategicObjectiveProvenance: literalProvenance("epvsa:LE1", "estrategico"),
  sourceLabel: "Estrategia de Promoción de una Vida Saludable en Andalucía 2024–2030 y En Plan Bien 2022–2030. Indicadores de la EPVSA y su seguimiento; instrumentos de la Encuesta Andaluza de Salud.",
  sourceDate: "2026-12-07",
  supportDocumentIds: ["orbita", "plan-infancia-andalucia"],
  evaluationReference: {
    objective: "plan-infancia-andalucia:L1.HVS.OE1",
    indicator: "plan-infancia-andalucia:A2.L1.HVS.comunitario.I3",
  },

  generalObjectives: [
    habitsGeneral(1, "Alimentación", "epvsa:OE1.1",
      habitsSpecific("1.1", "epvsa-p01:O5", "epvsa-indicadores:I1.1.5", "eas-2023-adultos"),
      habitsSpecific("1.2", "en-plan-bien:LE2", "epvsa-indicadores:I1.1.3", "eas-2023-menores")),
    habitsGeneral(2, "Actividad física", "epvsa:OE1.2",
      habitsSpecific("2.1", "epvsa-p01:O4", "epvsa-seguimiento:I1.2.2", "eas-2023-adultos"),
      habitsSpecific("2.2", "epvsa-p01:A17", "epvsa-seguimiento:I1.2.1", "eas-2023-menores")),
    habitsGeneral(3, "Sueño y descanso", "epvsa:OE1.3",
      habitsSpecific("3.1", "en-plan-bien:LE3", "epvsa-indicadores:I1.3.1", "eas-2023-menores", "ses-sueno-2016"),
      habitsSpecific("3.2", "epvsa-p03:A5", "epvsa-indicadores:I1.3.3", "eas-2023-adultos")),
  ],
  cautions: [
    "Esta versión cubre dieta, entrenamiento en tiempo libre y sueño. La EPVSA también formula objetivos sobre lactancia, sedentarismo y otros hábitos, que exceden el alcance de los indicadores seleccionados.",
    "Los indicadores son resultados de hábitos y su correspondencia con los objetivos de programa es parcial. El Plan describe por separado el alcance de las actuaciones, las barreras de acceso y el reparto de responsabilidades.",
    "Las fichas indican cómo obtener una línea base. El equipo técnico fija el diseño de recogida, custodia, periodicidad y metas antes de medir. Una consulta abierta de prioridades y una encuesta de hábitos cumplen funciones distintas.",
    ...sharedCautions,
  ],
};

function literalGeneral(prefix: string, position: number, block: string, objective: string, action: string, metric: string,
  unit: "%" | "Nº", measure: IndicatorMeasureReference, direction: CatalogIndicatorTemplate["direction"] = "ascending"
): CatalogGeneralObjectiveTemplate {
  return {
    code: `${prefix}-OG${position}`,
    thematicBlockName: block,
    title: repertoireText(objective).text,
    provenance: literalProvenance(objective, "general"),
    specificObjectives: [{
      code: `${prefix}-OE${position}.1`,
      title: repertoireText(action).text,
      provenance: literalProvenance(action, "especifico"),
      indicator: {
        ...indicator(`${prefix}-I${position}.1`, repertoireText(metric).text, measure.instrument, unit, direction, {
          operationalDefinition: measure.population,
          calculationMethod: measure.calculation,
          dataOwner: measure.suggestedCustodian,
          limitation: measure.limitation,
        }),
        provenance: literalProvenance(metric, "indicador"),
        measureReference: measure,
      },
    }],
  };
}

export const HEALTH_EQUITY_MODULE: ActionPlanCatalogModule = {
  id: "equidad-2027-2030",
  version: "1.0",
  title: "Equidad y reducción de las desigualdades en salud",
  strategicObjective: repertoireText("esa-2030:LE2").text,
  strategicObjectiveProvenance: literalProvenance("esa-2030:LE2", "estrategico"),
  sourceLabel: "Estrategia de Salud de Andalucía 2030 (ESA 2030) y Estrategia de Salud Comunitaria de Andalucía 2026–2030 (ESCA).",
  sourceDate: "2026-12-08",
  generalObjectives: [
    literalGeneral("EQ", 1, "Diagnóstico con perspectiva de género", "esca:OE2.1", "esca:LA2.1.1", "esca:I2.1.1.3", "%", {
      correspondence: "parcial",
      measureUnit: "% de UGC",
      instrument: "Estudio de necesidades de la UGC y lista de comprobación de contenidos de la línea 2.1.1 de la ESCA.",
      population: "UGC del ámbito de seguimiento. Confirmar con el Distrito qué UGC forman parte del denominador y cómo se tratan los casos RELAS.",
      calculation: "UGC cuyos estudios incorporan la perspectiva de género divididas por las UGC del denominador acordado, por 100. En un expediente municipal, conservar el resultado de comprobación por UGC y su ámbito.",
      timing: "Al revisar el estudio y su checklist. Repetir el cotejo cuando haya una nueva revisión.",
      suggestedCustodian: "UGC y Distrito Sanitario.",
      limitation: "Mide si el estudio incorpora la perspectiva de género. En una UGC de varios municipios, el resultado corresponde al conjunto de la UGC.",
    }),
    literalGeneral("EQ", 2, "Determinantes sociales en atención primaria", "esca:OE2.2", "esca:LA2.2.2", "esca:I2.2.2.1", "%", {
      correspondence: "directa",
      measureUnit: "% de personas",
      instrument: "Extracción agregada de los registros de determinantes sociales de la salud (DSS) en la historia clínica digital (HCD).",
      population: "Personas de la población de referencia definida para la extracción por el SSPA. Documentar el ámbito y la fecha del corte.",
      calculation: "Personas distintas con registro de DSS divididas por las personas de la población de referencia en el mismo corte, por 100.",
      timing: "En cada corte comparable que facilite el SSPA.",
      suggestedCustodian: "Servicio Andaluz de Salud. COMPÁS recoge exclusivamente totales agregados facilitados al municipio.",
      limitation: "Mide cobertura del registro. La ausencia de registro no permite estimar cuántas personas tienen necesidades sociales.",
    }),
    literalGeneral("EQ", 3, "Educación grupal con enfoque de determinantes sociales", "esca:OE2.3", "esca:LA2.3.3", "esca:I2.3.3.1", "Nº", {
      correspondence: "directa",
      measureUnit: "Actividades por equipo de atención primaria (EAP)",
      instrument: "Registro de actividades grupales del EAP con identificación del enfoque de determinantes sociales.",
      population: "Actividades realizadas por cada EAP durante el periodo convenido.",
      calculation: "Contar una vez cada actividad elegible realizada por el equipo. Acordar y documentar el criterio para programas que se desarrollan en varias sesiones.",
      timing: "Cierre anual, con el mismo periodo para cada EAP.",
      suggestedCustodian: "Equipo de atención primaria y referente de salud comunitaria de la UGC.",
      limitation: "Mide actividad realizada. Para valorar a quién alcanza, hace falta estudiar por separado las barreras de acceso y la cobertura de los grupos destinatarios.",
    }),
  ],
  cautions: [
    "Los tres indicadores son de realización según la ESCA. Su evolución no acredita que hayan disminuido las desigualdades en salud.",
    "Para valorar una brecha de cobertura, acordar grupos comparables, población de referencia, ámbito y fuente. Documentar esa evaluación en el Plan. Usar datos agregados y evitar la identificación de personas.",
    "La línea ayuda a mejorar el diagnóstico y los recursos que ya funcionan. Su adopción no obliga a multiplicar actividades ni convierte el Perfil municipal en el estudio de una UGC.",
  ],
};

export const LITERAL_AGING_MODULE: ActionPlanCatalogModule = {
  id: HEALTHY_AGING_MODULE.id,
  title: HEALTHY_AGING_MODULE.title,
  version: "literal-1.0",
  strategicObjective: repertoireText("esa-2030:LE1.O3").text,
  strategicObjectiveProvenance: literalProvenance("esa-2030:LE1.O3", "estrategico"),
  sourceLabel: "ESA 2030, I Plan Estratégico Integral para personas mayores en Andalucía 2020–2023 y Marco Estratégico Estatal de las Soledades",
  sourceDate: "2026-12-08",
  generalObjectives: [
    literalGeneral("ENV-L", 1, "Edadismo", "mayores:LE4", "mayores:P4.1.O1", "mayores:P4.1.I1", "Nº", {
      correspondence: "parcial", measureUnit: "Campañas", instrument: "Registro y memoria de las campañas de sensibilización sobre el buen trato.",
      population: "Campañas realizadas en el ámbito y periodo declarado.",
      calculation: "Contar cada campaña una sola vez, aunque incluya varias acciones o medios.",
      timing: "Cierre anual.", suggestedCustodian: "Entidad responsable de las campañas.",
      limitation: "Mide divulgación realizada. Los cambios de actitudes requieren una medición específica.",
    }),
    literalGeneral("ENV-L", 2, "Soledad no deseada", "mayores:LE5", "mayores:OE5.1", "marco-soledades:I-soledad-65", "%", {
      correspondence: "parcial", measureUnit: "% de personas de 65 y más años", instrument: BEM_SOLEDADES,
      population: "Personas de 65 y más años con respuesta válida, según el indicador estatal.",
      calculation: "Respuestas «Siempre» o «Casi siempre» divididas por el total de respuestas válidas del tramo de edad, por 100.",
      timing: "Línea base y repetición con el mismo instrumento.", suggestedCustodian: "Equipo responsable de la encuesta.",
      limitation: "El indicador estatal se refiere al sentimiento de soledad y a mayores de 65 años. Una consulta voluntaria describe a sus participantes.",
    }, "descending"),
    literalGeneral("ENV-L", 3, "Autonomía", "esa-2030:LE1.O3", "mayores:OE1.1", "mayores:I1", "%", {
      correspondence: "directa", measureUnit: "% de personas de 55 y más años", instrument: "Encuesta Europea de Salud 2014 o Encuesta Nacional de Salud 2017, según la ficha de impacto del Plan de Mayores. Para el dato municipal se replica el instrumento y su codificación.",
      population: "Personas de 55 años o más con respuesta válida.",
      calculation: "Personas con actividad física varias veces al mes o entrenamiento varias veces a la semana, sobre quienes tienen respuesta válida, por 100.",
      timing: "Primer corte comparable y repetición con el mismo procedimiento.", suggestedCustodian: "Equipo responsable de la encuesta.",
      limitation: "La actividad física es una dimensión relacionada con la autonomía. Se mantiene la definición propia del Plan de Mayores.",
    }),
    literalGeneral("ENV-L", 4, "Participación", "mayores:P5.2.O1", "mayores:P5.2.O2", "mayores:P5.2.I1", "Nº", {
      correspondence: "parcial", measureUnit: "Programas subvencionados", instrument: "Resoluciones de concesión y registro de programas de voluntariado contra la soledad.",
      population: "Programas subvencionados del ámbito y del periodo declarado.",
      calculation: "Contar los programas distintos que actúen sobre la soledad no deseada en el ámbito del programa de voluntariado.",
      timing: "Cierre anual.", suggestedCustodian: "Órgano gestor de las subvenciones.",
      limitation: "El recuento refleja oferta apoyada. El aumento de personas voluntarias que viven solas requiere un dato de participación.",
    }),
  ],
  cautions: ["Los cuatro bloques orientan la lectura. Los objetivos e indicadores reproducen las fuentes citadas. Las fichas documentan cualquier correspondencia parcial."],
};

export const LITERAL_ADDICTIONS_MODULE: ActionPlanCatalogModule = {
  id: ADDICTIONS_MODULE.id,
  title: ADDICTIONS_MODULE.title,
  version: "literal-1.0",
  strategicObjective: repertoireText("ena-2017-2024:OG2").text,
  strategicObjectiveProvenance: literalProvenance("ena-2017-2024:OG2", "estrategico"),
  sourceLabel: "Estrategia Nacional sobre Adicciones 2017–2024 y PESMA-A 2026–2029",
  sourceDate: "2026-12-08",
  generalObjectives: [
    literalGeneral("ADI-L", 1, "Prevención comunitaria", "ena-2017-2024:OG3", "pesma-a:P.01.01.O", "pesma-a:P.01.01.I2", "%", {
      correspondence: "parcial", measureUnit: "% de población andaluza", instrument: "Memoria de Ciudades ante las Adicciones y padrón de referencia del mismo periodo.",
      population: "Población de Andalucía, según el indicador original.",
      calculation: "Personas beneficiarias distintas de acciones del Programa divididas por la población andaluza, por 100. El expediente puede conservar el recuento de beneficiarios que aporta al agregado.",
      timing: "Cierre anual del Programa.", suggestedCustodian: "Coordinación de prevención de adicciones.",
      limitation: "Mide cobertura regional del Programa. La contribución municipal no equivale a ese porcentaje ni mide la edad de inicio.",
    }),
    literalGeneral("ADI-L", 2, "Detección precoz", "pesma-a:OE02", "pesma-a:P.02.01.O1", "pesma-a:P.02.01.I1", "Nº", {
      correspondence: "directa", measureUnit: "Evaluaciones", instrument: "Registro agregado del programa P.02.01. El PESMA-A enumera ADITEC, SENA y CUIQ como batería diagnóstica.",
      population: "Evaluaciones realizadas con adolescentes y jóvenes en entornos educativos, sanitarios y comunitarios en el ámbito del programa.",
      calculation: "Contar evaluaciones registradas con la batería del programa. Desglosar por sexo y año conforme a la fuente.",
      timing: "Cierre anual.", suggestedCustodian: "Equipo responsable del programa de prevención indicada.",
      limitation: "Mide evaluaciones efectuadas. La estimación de prevalencia y el seguimiento de las derivaciones necesitan otros datos.",
    }),
    literalGeneral("ADI-L", 3, "Familias y derivación", "pesma-a:P.02.01.O2", "pesma-a:P.01.02.O8", "pesma-a:P.02.01.I3", "Nº", {
      correspondence: "parcial", measureUnit: "Familias", instrument: "Registro agregado de solicitudes de información y asesoramiento del Programa P.02.01.",
      population: "Familias que solicitan asesoramiento por conductas adictivas de sus hijos e hijas.",
      calculation: "Contar una vez cada familia que solicita información y asesoramiento durante el periodo.",
      timing: "Cierre anual.", suggestedCustodian: "Equipo responsable del registro del Programa.",
      limitation: "Informa sobre demanda de orientación. La colaboración de las familias en el centro y las derivaciones efectivas requieren evidencia adicional.",
    }),
  ],
  cautions: ["La línea incorpora objetivos e indicadores con fuente explícita. Los registros de los programas se consultan en forma agregada y se conserva su ámbito de origen."],
};

export const ACTION_PLAN_CATALOG = [LITERAL_AGING_MODULE, LITERAL_ADDICTIONS_MODULE, EMOTIONAL_WELLBEING_MODULE, HEALTHY_HABITS_MODULE, HEALTH_EQUITY_MODULE] as const;

export function getEligibleActionPlanModules(
  lectura: LecturaEstrategicaLocal,
  selection: DeliberativePrioritySelection
): EligibleActionPlanModule[] {
  if (selection.sourceLecturaId !== lectura.id) return [];
  const selectedIds = new Set(selection.selectedScenarioIds);
  const links = selection.catalogModuleLinks ?? [];
  // Solo las líneas adoptadas. Relacionar una recomendación con una línea no la adopta.
  const adopted = new Set(selection.adoptedModuleIds ?? []);
  return ACTION_PLAN_CATALOG.flatMap((module) => {
    if (!adopted.has(module.id)) return [];
    const sourceScenarioIds = [
      ...links
        .filter((link) => link.moduleId === module.id && selectedIds.has(link.scenarioId))
        .map((link) => link.scenarioId),
      // Prioridades propias del Grupo Motor (no proceden del Perfil).
      ...(selection.ownPriorities ?? [])
        .filter((own) => own.catalogModuleIds.includes(module.id))
        .map((own) => own.id),
    ];
    // Las recomendaciones citadas son apoyo opcional: la línea adoptada pasa aunque no cite ninguna.
    return [{ module, sourceScenarioIds }];
  });
}

export function getCatalogElementIds(module: ActionPlanCatalogModule): string[] {
  return [
    module.id,
    ...module.generalObjectives.flatMap((general) => [
      general.code,
      ...general.specificObjectives.flatMap((specific) => [specific.code, specific.indicator.code]),
    ]),
  ];
}

export function createPendingModuleReview(
  municipalityId: string,
  eligible: EligibleActionPlanModule,
  lectura: LecturaEstrategicaLocal,
  selection: DeliberativePrioritySelection
): MunicipalActionPlanModuleReview {
  return {
    id: `module-review-${municipalityId}-${eligible.module.id}-${eligible.module.version}`,
    municipalityId,
    moduleId: eligible.module.id,
    moduleVersion: eligible.module.version,
    sourceLecturaId: lectura.id,
    sourcePrioritySelectionId: selection.id,
    sourceScenarioIds: [...eligible.sourceScenarioIds],
    decisions: getCatalogElementIds(eligible.module).map((elementId) => ({ elementId, status: "pending" })),
    reviewedBy: "",
    reviewedAt: "",
    requiresHumanValidation: true,
  };
}

export function validateModuleReview(
  review: MunicipalActionPlanModuleReview,
  module: ActionPlanCatalogModule
): readonly string[] {
  const validIds = new Set(getCatalogElementIds(module));
  const decisionIds = review.decisions.map((decision) => decision.elementId);
  const violations: string[] = [];
  if (decisionIds.length !== validIds.size || new Set(decisionIds).size !== validIds.size || decisionIds.some((id) => !validIds.has(id))) {
    violations.push("G-PCM-1: la revisión no cubre exactamente los elementos de la versión del módulo");
  }
  if (module.strategicObjectiveProvenance?.kind === "literal" && review.decisions.some(decision => decision.status === "adapted")) {
    violations.push("G-PCM-2: los elementos del catálogo literal solo se pueden aceptar, dejar pendientes o rechazar");
  }
  if (review.decisions.some((decision) => decision.status === "adapted" && !decision.adaptedText?.trim())) {
    violations.push("G-PCM-2: todo elemento adaptado debe conservar una redacción municipal explícita");
  }
  if (review.reviewedBy.trim().length === 0) {
    violations.push("G-PCM-3: debe identificarse al equipo o Grupo Motor que registra la revisión");
  }
  if (review.reviewedAt.trim().length === 0) {
    violations.push("G-PCM-4: la revisión debe conservar la fecha en que se registra");
  }
  return violations;
}

export function isModuleReviewStale(
  review: MunicipalActionPlanModuleReview,
  eligible: EligibleActionPlanModule,
  lectura: LecturaEstrategicaLocal,
  selection: DeliberativePrioritySelection
): boolean {
  return review.moduleId !== eligible.module.id ||
    review.moduleVersion !== eligible.module.version ||
    review.sourceLecturaId !== lectura.id ||
    review.sourcePrioritySelectionId !== selection.id ||
    review.sourceScenarioIds.length !== eligible.sourceScenarioIds.length ||
    review.sourceScenarioIds.some((id, index) => id !== eligible.sourceScenarioIds[index]);
}
