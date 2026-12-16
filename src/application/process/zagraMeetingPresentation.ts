import { repertoireEntry } from "../../domain/strategy/StrategicRepertoire";
import type { Figure, Slide } from "./processPresentation";

const DOCUMENTS: Record<string, string> = {
  mayores: "Plan de Mayores de Andalucía 2020–2023",
  "esa-2030": "ESA 2030",
  "marco-soledades": "Marco Estatal de las Soledades 2026–2030",
  "sns-salud-mental": "Estrategia de Salud Mental del SNS 2022–2026",
  epvsa: "EPVSA 2024–2030",
  "pesma-a": "PESMA-A 2026–2029",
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
    pair("ENV-L-OE2.1", "mayores:OE5.1", "mayores:I12", "Fuente original: estudio andaluz de soledad no deseada, 55 y más años. Referencia alternativa: Barómetro SoledadES 2024, gráfico 12: 55–64: 14,8 %; 65–74: 14,5 %; ≥75: 20,0 %. Replicar cuestionario y criterio por tramo.", "El Plan de Mayores dejó por definir el criterio de su estudio; no afirmar equivalencia con SoledadES sin comprobarlo. No usar hogares unipersonales ni frecuencia de sentirse solo como sustituto.", true),
    pair("Mayores · P5_2 OG1", "mayores:P5.2.O1", "mayores:P5.2.I-voluntariado", "Fuente local a confirmar: registros del programa y entidades de voluntariado; personas del tramo previsto, periodos iguales y definición oficial del incremento porcentual.", "Mide crecimiento de la participación, no número de programas subvencionados; verificar edad exacta y denominador antes de comparar. Sin referencia publicada del mismo ámbito.", true),
  ]),
  block("Envejecimiento saludable", "Autonomía personal y autocuidado", "esa-2030:LE1.O3", "C1 y R2–R3: envejecimiento, actividad física y necesidades de apoyo para mantener la autonomía.", [
    pair("ENV-L-OE3.1", "mayores:OE1.1", "mayores:I1", "Encuesta Europea de Salud 2014 / ENS 2017, según ficha del Plan de Mayores; replicar pregunta, codificación y grupo de 55 y más años.", "Obtener referencia del mismo tramo de edad; los datos nacionales publicados por otros tramos no son directamente comparables."),
    pair("Mayores · OE2.1", "mayores:OE2.1", "mayores:I6", "Estadística sobre la atención a la dependencia en Andalucía: personas de 65 y más años con prestación reconocida / total de personas del tramo en situación de dependencia.", "Mide cobertura de prestaciones, no dependencia o autonomía en sí. Confirmar denominador y acceso a los datos con servicios sociales; no usar el padrón total.", true),
  ]),
  block("Bienestar emocional y salud mental", "Promoción de la salud mental", "sns-salud-mental:2.1", "C2 · R1: prioridad del bienestar emocional; promoción universal y preparación del entorno educativo sin presumir prevalencia local de malestar.", [
    pair("PESMA-A · OE1", "pesma-a:OE01", "pesma-a:OE1.I2", "Encuesta Andaluza de Salud 2023 · IBSE de Bericat, población >16 años. Referencia global: 75,94 puntos (mujeres 73,98; hombres 78,01). Aplicar instrumento y cálculo originales.", "Mide bienestar socioemocional, no prevalencia de trastornos. Desglosar por sexo y edad si el tamaño de la muestra lo permite.", true),
    pair("PESMA-A · P.01.02 O2", "pesma-a:P.01.02.O2", "pesma-a:P.01.02.I1", "PESMA-A, p. 138: tasa de docentes con formación específica. Fuente local a confirmar: registros oficiales de formación y docentes elegibles del centro, mismo criterio y periodo.", "Mide cobertura formativa de docentes, no la de todos los perfiles, ni detección precoz o bienestar del alumnado. Confirmar datos con Educación.", true),
  ]),
  block("Bienestar emocional y salud mental", "Orientación comunitaria y activos", "esca:OE2.2", "C7 · R7: tres activos validados; vincular recursos comunitarios a las necesidades de las personas mediante su recomendación.", [
    pair("EPVSA · OE1.7", "epvsa:OE1.7", "epvsa:I1.7.1.a", "DGSPOF / registro corporativo del SSPA según EPVSA, indicador 1.7.1. Comparar número de recomendaciones en el mismo ámbito asistencial y periodos equivalentes.", "Mide volumen de recomendaciones; la ficha EPVSA 2024 constataba falta de herramienta de registro. Verificar disponibilidad actual con SAS, no estimar ni comparar recuentos de ámbitos de distinto tamaño.", true),
    pair("BEM-OE4.2", "esca:LA2.2.3", "esca:I2.2.A", "Registro de profesionales de APyC que recomiendan activos / profesionales elegibles, con criterio ESCA. Comparación entre ámbitos asistenciales equivalentes.", "Mide cobertura de profesionales, distinta del volumen total de recomendaciones. Requiere registro y denominador de APyC, no una encuesta a residentes.", true),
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
      { label: "Informe de salud", detail: "Diagnóstico, escucha local y activos de salud" },
      { label: "28 de octubre", detail: "Grupo Motor: dos líneas ya priorizadas" },
      { label: "Perfil de Salud", detail: cover.validatedAt ? "Perfil aprobado · síntesis de los resultados" : "Síntesis del Perfil vigente; revisar estado de validación" },
      { label: "17 de diciembre", detail: "Decidir sobre la única propuesta de Plan de Acción" },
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
