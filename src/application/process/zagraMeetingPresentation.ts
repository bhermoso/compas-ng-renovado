import { EMOTIONAL_WELLBEING_MODULE, LITERAL_AGING_MODULE } from "../../domain/action-plan-catalog/ActionPlanCatalog";
import { repertoireEntry } from "../../domain/strategy/StrategicRepertoire";
import type { Figure, Slide } from "./processPresentation";

const DOCUMENTS: Record<string, string> = {
  mayores: "Plan de Mayores de Andalucía 2020–2023",
  "esa-2030": "ESA 2030",
  "marco-soledades": "Marco Estatal de las Soledades 2026–2030",
  "sns-salud-mental": "Estrategia de Salud Mental del SNS 2022–2026",
  epvsa: "EPVSA",
  esca: "ESCA 2026–2030",
};
function literal(id: string) {
  const entry = repertoireEntry(id);
  if (!entry) throw new Error(`Entrada del repertorio no encontrada: ${id}`);
  return { text: entry.text, source: `${DOCUMENTS[entry.document] ?? entry.document} · ${entry.reference}` };
}

type Block = Extract<Slide, { type: "objective-block" }>;
function pair(code: string, objectiveId: string, indicatorId: string, comparison: string, caution: string, catalogChange = false): Block["objectives"][number] {
  return { code, title: literal(objectiveId).text, recommended: true, source: literal(objectiveId).source,
    indicator: { title: literal(indicatorId).text, source: literal(indicatorId).source, comparison, caution }, catalogChange };
}
function block(line: string, title: string, generalId: string, basis: string, objectives: Block["objectives"]): Block {
  const general = literal(generalId);
  return { type: "objective-block", line, title, generalObjective: general.text, generalSource: general.source, basis, objectives };
}

/** Propuesta técnica de reunión. No sustituye una decisión registrada ni modifica las versiones del catálogo activas. */
export const ZAGRA_PROPOSAL_BLOCKS: readonly Block[] = [
  block("Envejecimiento saludable", "Soledad no deseada", "mayores:LE5", "C1 · R3: envejecimiento y necesidades de apoyo; vivir solo no equivale a sentirse solo.", [
    pair("ENV-L-OE2.1", "mayores:OE5.1", "marco-soledades:I-soledad-65", "ECV 2022, INE · España, 65 y más años: 7,7 %. Replicar pregunta, opciones, edad y codificación.", "Correspondencia parcial: sentimiento frecuente de soledad, no prevalencia de toda soledad no deseada."),
    pair("P5_1 · OG4", "mayores:P5.1.OG4", "mayores:P5.1.I-deteccion", "Registro de detecciones, personas únicas de 55 y más años y desglose por sexo; comparar periodos equivalentes.", "Mide detección; el recuento no es una tasa ni acredita intervención o seguimiento.", true),
  ]),
  block("Envejecimiento saludable", "Autonomía personal y autocuidado", "esa-2030:LE1.O3", "C1 y C3 · R2: envejecimiento y preferencias por actividad física y alimentación.", [
    pair("ENV-L-OE3.1", "mayores:OE1.1", "mayores:I1", "Encuesta Europea de Salud 2014 / ENS 2017, según ficha del Plan de Mayores; replicar pregunta, codificación y grupo de 55 y más años.", "Obtener referencia del mismo tramo de edad; los datos nacionales publicados por otros tramos no son directamente comparables."),
    pair("Mayores · OE1.2", "mayores:OE1.2", "mayores:I2", "Encuesta de Condiciones de Vida en Andalucía: fruta fresca (sin zumos) dos o más veces al día, personas de 55 y más años.", "Mide consumo de fruta, una dimensión de la alimentación. EAS solo si coincide la definición.", true),
  ]),
  block("Bienestar emocional y salud mental", "Capital social y apoyo mutuo", "sns-salud-mental:2.2.4", "C2 · R1: bienestar emocional y relaciones; contrastar qué apoyos necesita la población.", [
    pair("BEM-OE2.1", "marco-soledades:2.2", "marco-soledades:I-voluntariado-organizaciones", "ESE 2024 · España: 19,8 %. Replicar pregunta, universo y codificación.", "Correspondencia parcial: voluntariado es una modalidad de participación, no toda la vida comunitaria.", true),
    pair("BEM-OE2.2", "marco-soledades:2.3", "marco-soledades:I-posibilidad-ayuda", "ECV 2022, INE · España: 93,1 %. Replicar pregunta, universo y codificación.", "Correspondencia parcial: disponibilidad percibida de apoyo; no acredita el funcionamiento de redes formales.", true),
  ]),
  block("Bienestar emocional y salud mental", "Activos comunitarios", "epvsa:OE1.7", "C7 · R7: tres activos validados; completar el mapa y facilitar su recomendación.", [
    pair("BEM-OE4.1", "esca:LA2.1.2", "esca:I2.1.2.1", "Registro y mapa de activos; verificar actualización en la UGC de referencia. Comparar entre UGC con el criterio ESCA.", "El indicador oficial es de UGC, no de habitantes ni de número de activos. Para una UGC, verificar el estado.", true),
    pair("BEM-OE4.2", "esca:LA2.2.3", "esca:I2.2.A", "Registro de profesionales de APyC que recomiendan activos / profesionales elegibles, con criterio ESCA. Comparación entre ámbitos asistenciales equivalentes.", "Requiere registro y denominador de APyC, no una encuesta a residentes.", true),
  ]),
];

function figure(id: string, value: string, unit: string, title: string, period: string, comparisons: Figure["comparisons"] = []): Figure {
  return { id, value, unit, title, period, source: "Perfil 0.11.0", numeric: Number(value.replace(",", ".")), comparisons };
}

export function zagraMeetingSlides(slides: Slide[]): Slide[] {
  const cover = slides.find(slide => slide.type === "cover");
  if (!cover || cover.municipality !== "Zagra") return [];
  return [
    { ...cover, meetingLabel: "Grupo Motor · 17 de diciembre de 2026 · Propuesta de Plan de Acción" },
    { type: "journey", items: [
      { label: "Perfil", detail: "Síntesis de resultados y recomendaciones" },
      { label: "28 de octubre", detail: "Dos líneas priorizadas por el Grupo Motor" },
      { label: "17 de diciembre", detail: "Aceptar o modificar la propuesta de 4 OG y 8 OE" },
      { label: "Después", detail: "Acciones, responsables y primera medición comparable" },
    ] },
    { type: "comparison", eyebrow: "Perfil de Salud Local · 843 habitantes (2025)", title: "Una población especialmente envejecida", source: "Perfil 0.11.0 · C1 · Padrón 2025. En 2024 el 33,4 % de hogares son unipersonales; no es una medida de soledad no deseada.", rows: [
      figure("edad65", "23,49", "% de habitantes", "65 años o más", "2025", [{ label: "Granada", value: 19.95 }, { label: "Andalucía", value: 19.13 }]),
      figure("edad80", "7,71", "% de habitantes", "80 años o más", "2025", [{ label: "Granada", value: 5.61 }, { label: "Andalucía", value: 5.19 }]),
    ] },
    { type: "sections", eyebrow: "Consulta local · mayo de 2026", title: "Qué priorizaron quienes participaron", unit: "% de papeletas completas", period: "158 papeletas completas", participation: true, bars: [
      { section: "Bienestar emocional", value: 84.8, label: "84,8 %" },
      { section: "Actividad física", value: 74.7, label: "74,7 %" },
      { section: "Alimentación", value: 71.5, label: "71,5 %" },
      { section: "Descanso", value: 65.8, label: "65,8 %" },
    ], source: "Perfil 0.11.0 · C2–C3 · Preferencias de participantes, no prevalencias ni estimaciones poblacionales." },
    { type: "figures", eyebrow: "Perfil · conclusiones y recomendaciones", title: "Qué sabemos y qué falta contrastar", source: "Perfil 0.11.0 · C1–C3 y C7 · R1–R3 y R7. No hay una medida municipal actual de malestar psicológico, soledad no deseada o dependencia.", figures: [
      figure("hogares", "33,4", "% de hogares", "Unipersonales", "2024 · convivencia, no soledad"),
      figure("renta", "10.656", "€ por persona", "Renta media", "2024 · Granada 13.509 € · Andalucía 13.342 €"),
      figure("activos", "3", "activos validados", "Asociación de Mujeres ZAHRA, complejo deportivo municipal y Punto Vuela", "21 de octubre · confirmar cobertura y posibilidades"),
    ] },
    ...ZAGRA_PROPOSAL_BLOCKS,
    { type: "proposal-review", title: "¿Aceptamos esta propuesta de Plan de Acción?", subtitle: "Grupo Motor · 17 de diciembre de 2026", notes: [
      "Aceptar o modificar la preselección: dos objetivos generales por línea y dos específicos por general.",
      "Registrar el acuerdo del Grupo Motor, no confundirlo con las marcas de esta presentación.",
      "Incorporar las nuevas parejas al catálogo del Plan antes de registrar la selección definitiva; mantener la trazabilidad de las versiones anteriores.",
      "Acordar acciones y responsables. La primera medición puede hacerse después; no inventar valores basales.",
    ] },
  ];
}

/** Consulta de todo el catálogo vigente, no parte del guion principal ni de su selección. */
export function zagraCatalogSlides(): Slide[] {
  return [LITERAL_AGING_MODULE, EMOTIONAL_WELLBEING_MODULE].flatMap(module => module.generalObjectives.map((general): Slide => ({
    type: "objective-block", line: module.title,
    title: general.thematicBlockName ?? `${general.displayCode ?? general.code} · ${general.title}`,
    objectives: general.specificObjectives.map(objective => ({ code: objective.displayCode ?? objective.code, title: objective.title, recommended: false })),
  })));
}

/** Modelo de la propuesta, común al árbol del Plan y a la presentación. */
export const ZAGRA_PROPOSAL_LINES = [...new Set(ZAGRA_PROPOSAL_BLOCKS.map(b => b.line))].map(line => ({
  line, blocks: ZAGRA_PROPOSAL_BLOCKS.filter(b => b.line === line),
}));
export function initialZagraSelection(): Set<string> {
  return new Set(ZAGRA_PROPOSAL_BLOCKS.flatMap(b => b.objectives.filter(item => item.recommended).map(item => item.code)));
}

/** No es un acta ni una versión validada; conserva toda la jerarquía, incluso las alternativas desmarcadas. */
export function formatZagraSelection(selection: ReadonlySet<string>): string {
  return [
    "# Zagra · propuesta técnica del Grupo Motor · 17/12/2026",
    "Selección de trabajo. No constituye acta ni modifica el Plan registrado.",
    ...ZAGRA_PROPOSAL_LINES.flatMap((line, li) => [
      `\n## Línea ${li + 1}. ${line.line}`,
      ...line.blocks.flatMap((block, gi) => [
        `\n### Objetivo general ${li + 1}.${gi + 1}. ${block.generalObjective}`,
        `Documento de procedencia: ${block.generalSource}`,
        `Fundamento local: ${block.basis}`,
        ...block.objectives.flatMap((item, si) => [
          `\n#### Objetivo específico ${li + 1}.${gi + 1}.${si + 1}. ${item.title}`,
          `- Selección: ${selection.has(item.code) ? "Marcado" : "No marcado"}`,
          `- Referencia: ${item.code}`,
          `- Documento de procedencia del objetivo: ${item.source}`,
          `- **Indicador oficial:** ${item.indicator?.title}`,
          `- Documento de procedencia del indicador: ${item.indicator?.source}`,
          `- Fuente de medición y comparación: ${item.indicator?.comparison}`,
          `- Límite: ${item.indicator?.caution}`,
          ...(item.catalogChange ? ["- Incorporación de la pareja al catálogo del Plan pendiente de acuerdo."] : []),
        ]),
      ]),
    ]),
  ].join("\n");
}
