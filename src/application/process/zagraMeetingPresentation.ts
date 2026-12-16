import { repertoireEntry } from "../../domain/strategy/StrategicRepertoire";
import type { Figure, Slide } from "./processPresentation";

const DOCUMENTS: Record<string, string> = {
  mayores: "Plan de Mayores de Andalucía 2020–2023",
  "esa-2030": "ESA 2030",
  "marco-soledades": "Marco Estatal de las Soledades 2026–2030",
  "sns-salud-mental": "Estrategia de Salud Mental del SNS 2022–2026",
  epvsa: "EPVSA 2024–2030",
  "epvsa-indicadores": "EPVSA 2024–2030 · Cuadro de indicadores",
  "epvsa-p04": "EPVSA 2024–2030 · P04 Identificación y dinamización de activos",
  "pesma-a": "PESMA-A 2026–2029",
  esca: "ESCA 2026–2030",
};
function literal(id: string) {
  const entry = repertoireEntry(id);
  if (!entry) throw new Error(`Entrada del repertorio no encontrada: ${id}`);
  return { text: entry.text, source: `${DOCUMENTS[entry.document] ?? entry.document} · ${entry.reference}` };
}

type Block = Extract<Slide, { type: "objective-block" }>;
function pair(code: string, objectiveId: string, indicatorId: string, localScope: string, comparison: string, caution: string, catalogChange = false): Block["objectives"][number] {
  return { code, title: literal(objectiveId).text, recommended: true, source: literal(objectiveId).source, localScope,
    indicator: { title: literal(indicatorId).text, source: literal(indicatorId).source, comparison, caution }, catalogChange };
}
function block(line: string, title: string, generalId: string, basis: string, objectives: Block["objectives"]): Block {
  const general = literal(generalId);
  return { type: "objective-block", line, title, generalObjective: general.text, generalSource: general.source, basis, objectives };
}

/** Propuesta técnica de reunión. No sustituye una decisión registrada ni modifica las versiones del catálogo activas. */
export const ZAGRA_PROPOSAL_BLOCKS: readonly Block[] = [
  block("Envejecimiento saludable", "Soledad no deseada", "mayores:LE5", "C1 · R3: envejecimiento y necesidades de apoyo; vivir solo no equivale a sentirse solo.", [
    pair("ENV-L-OE2.1", "mayores:OE5.1", "mayores:I12", "Zagra · población de 55 y más años", "Fuente original: estudio andaluz de soledad no deseada, 55 y más años. Referencia alternativa: Barómetro SoledadES 2024, gráfico 12: 55–64: 14,8 %; 65–74: 14,5 %; ≥75: 20,0 %. Replicar cuestionario y criterio por tramo.", "Actuación local propuesta: encuentros y acompañamiento. El estudio del Plan no fijó criterio; verificar equivalencia con SoledadES. Vivir solo no es soledad no deseada.", true),
    pair("Mayores · P5_2 OG1", "mayores:P5.2.O1", "mayores:P5.2.I-voluntariado", "Zagra · personas mayores, entidades locales de voluntariado", "Fuente local a confirmar: registros del programa y entidades de voluntariado; personas del tramo previsto, periodos iguales y definición oficial del incremento porcentual.", "Actuación local propuesta: dinamizar el voluntariado con asociaciones. Verificar edad y denominador; sin referencia publicada del mismo ámbito.", true),
  ]),
  block("Envejecimiento saludable", "Autonomía personal y autocuidado", "esa-2030:LE1.O3", "C1 y R2–R3: envejecimiento, actividad física y necesidades de apoyo para mantener la autonomía.", [
    pair("ENV-L-OE3.1", "mayores:OE1.1", "mayores:I1", "Zagra · población de 55 y más años", "Encuesta Europea de Salud 2014 / ENS 2017, según ficha del Plan de Mayores; replicar pregunta, codificación y grupo de 55 y más años.", "Actuación local propuesta: paseos y ejercicio adaptado con los recursos deportivos municipales. Comparar solo el mismo tramo de edad."),
    pair("Mayores · OE1.2", "mayores:OE1.2", "epvsa-indicadores:I1.1.5", "Zagra · población de 55 y más años", "VI EAS 2023, variable Predimed_R3: % con puntuación ≥9 en el cuestionario de adherencia a la dieta mediterránea. Andalucía, 65–74 años: 25,8 % (Informe de seguimiento EPVSA 2024–2025, pp. 12–13). Comparar por los mismos tramos de edad.", "Actuación local propuesta: talleres de alimentación saludable. Indicador oficial de EPVSA seleccionado para medir el objetivo del Plan de Mayores; no confundir adherencia mediterránea con cualquier dieta saludable. No extrapolar la referencia de 65–74 al total de 55 y más años.", true),
  ]),
  block("Bienestar emocional y salud mental", "Promoción de la salud mental", "sns-salud-mental:2.1", "C2 · R1: bienestar emocional (84,8 %) y descanso (65,8 %) entre quienes respondieron a la consulta local; no son prevalencias poblacionales.", [
    pair("Soledades · OE2.2", "marco-soledades:2.2", "marco-soledades:I-reuniones-amigos", "Zagra · población de 16 y más años", "INE · ECV 2022, módulo Calidad de Vida, PMV10.3: porcentaje de personas de 16 y más años que nunca se reúnen con amigos no convivientes. Andalucía 8,0 %; España 7,1 %. Replicar pregunta y tratamiento de respuestas según INE.", "Actuación local propuesta: encuentros y actividades sociales accesibles con asociaciones y recursos municipales. Mide frecuencia real de encuentros, distinta de disponibilidad de ayuda; no mide todo el sentido de pertenencia.", true),
    pair("EPVSA · OE1.3", "epvsa:OE1.3", "epvsa-indicadores:I1.3.3", "Zagra · población adulta, especialmente mayores", "VI EAS 2023, variable P33A: porcentaje de personas adultas que afirman que las horas que duermen les permiten descansar lo suficiente. Andalucía: 78,3 %; 75 y más años: 68,6 % (Informe de seguimiento EPVSA 2024–2025, pp. 18–19). Comparar por edad y sexo.", "Actuación local propuesta: actividades comunitarias de promoción de hábitos de descanso en población adulta, especialmente mayores. El indicador mide suficiencia percibida del descanso; no cuantifica por separado las horas de sueño.", true),
  ]),
  block("Bienestar emocional y salud mental", "Identificación, mapeo y recomendación de activos", "sns-salud-mental:2.2", "C2 · R1 y C7 · R7: tres activos validados; ampliar y actualizar su identificación y facilitar su uso comunitario y sanitario para el bienestar emocional.", [
    pair("EPVSA · P04 O4", "epvsa-p04:O4", "esca:I2.1.2.1", "Zagra · Grupo Motor y UGC de referencia", "ESCA, tabla 32: % de UGC con mapa actualizado (numerador: UGC con mapa actualizado; denominador: UGC evaluadas). Registro de mapas y confirmación de la UGC. Una UGC: sí/no; comparar la cobertura entre UGC y periodos equivalentes.", "Mapear y actualizar anualmente los activos de Zagra con Atención Primaria (ESCA, LA 2.1.2). Utilizar el sistema de registro disponible, no crear uno regional. Validar el mapa conjuntamente; el mapa municipal no equivale por sí solo al de toda la UGC.", true),
    pair("EPVSA · OE1.7", "epvsa:OE1.7", "esca:I2.2.A", "Zagra · ciudadanía, asociaciones, Ayuntamiento y Atención Primaria", "ESCA, tabla 32: profesionales que recomiendan activos / profesionales evaluados × 100. Registro de la UGC y criterios comunes de periodo y perfiles. No limitarlo a medicina. Comparar porcentajes de igual ámbito y definición.", "Recomendación sanitaria y social/comunitaria (EPVSA P04, objetivo 2 y medida 6): consultorio, asociaciones y servicios municipales. Registrar por separado la recomendación comunitaria; el indicador ESCA mide profesionales sanitarios, no toda la recomendación social. Compromiso de la UGC a acordar.", true),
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
      "Acordar actuaciones realizables y responsables locales; confirmar los compromisos de Atención Primaria. Los resultados se evalúan, no se garantizan. No inventar valores basales.",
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
    "Selección de trabajo. No constituye acta ni modifica el Plan registrado. Los enunciados son literales de sus marcos; toda la aplicación del Plan se limita a Zagra.",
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
          `- Ámbito de aplicación local: ${item.localScope}`,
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
