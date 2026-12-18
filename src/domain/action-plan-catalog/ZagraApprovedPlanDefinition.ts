import { repertoireEntry } from "../strategy/StrategicRepertoire";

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

export interface ZagraApprovedPair {
  code: string; title: string; recommended: boolean; source: string; objectiveId: string; localScope: string;
  indicator: { title: string; source: string; repertoireId: string; comparison: string; caution: string };
  catalogChange: boolean;
}
export interface ZagraApprovedBlock {
  type: "objective-block"; line: string; title: string; generalObjective: string; generalSource: string;
  generalId: string; basis: string; objectives: ZagraApprovedPair[];
}
type Block = ZagraApprovedBlock;
function pair(code: string, objectiveId: string, indicatorId: string, localScope: string, comparison: string, caution: string, catalogChange = false): Block["objectives"][number] {
  return { code, objectiveId, title: literal(objectiveId).text, recommended: true, source: literal(objectiveId).source, localScope,
    indicator: { repertoireId: indicatorId, title: literal(indicatorId).text, source: literal(indicatorId).source, comparison, caution }, catalogChange };
}
function block(line: string, title: string, generalId: string, basis: string, objectives: Block["objectives"]): Block {
  const general = literal(generalId);
  return { type: "objective-block", line, title, generalId, generalObjective: general.text, generalSource: general.source, basis, objectives };
}

/**
 * Objetivo estratégico del Plan de Zagra: encabeza las dos líneas y sus cuatro objetivos generales.
 * Orienta, no se mide: no tiene indicador propio. Redacción propia de COMPÁS (decisión del responsable, 18/12/2026).
 */
export const ZAGRA_STRATEGIC_OBJECTIVE = "Mejorar el bienestar emocional, las relaciones sociales y la autonomía de la población de Zagra a lo largo del envejecimiento, apoyándose en los activos para la salud del municipio y en su recomendación desde los servicios sanitarios y comunitarios.";
export const ZAGRA_STRATEGIC_NOTE = "Meta a largo plazo del Plan: el desafío al que contribuyen las dos líneas. No tiene indicador propio; avanza con el cumplimiento de los ocho objetivos específicos.";

/** Estructura literal aprobada por el Grupo Motor el 17/12/2026. Única definición compartida por presentación, árbol y registro técnico. */
export const ZAGRA_PROPOSAL_BLOCKS: readonly Block[] = [
  block("Envejecimiento saludable", "Soledad no deseada", "mayores:P5.1.OG4", "C1 · R3: envejecimiento y necesidades de apoyo; vivir solo no equivale a sentirse solo.", [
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

/** Modelo de la propuesta, común al árbol del Plan y a la presentación. */
export const ZAGRA_PROPOSAL_LINES = [...new Set(ZAGRA_PROPOSAL_BLOCKS.map(b => b.line))].map(line => ({
  line, blocks: ZAGRA_PROPOSAL_BLOCKS.filter(b => b.line === line),
}));
export function initialZagraSelection(): Set<string> {
  return new Set(ZAGRA_PROPOSAL_BLOCKS.flatMap(b => b.objectives.filter(item => item.recommended).map(item => item.code)));
}

