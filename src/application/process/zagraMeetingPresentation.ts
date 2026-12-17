import { campaignsForTheme } from "../../domain/implementation-resources/campaigns";
import { repertoireEntry } from "../../domain/strategy/StrategicRepertoire";
import { parseSpanishNumber, conclusionHeadline, recommendationLabel, type Figure, type Slide } from "./processPresentation";
import type { ExternalHealthProfile, ProfileResult } from "../../domain/health-profile/ExternalHealthProfile";
import { chosenProposals } from "../health-profile/profileChoices";
import { ZAGRA_POPULATION_2025 } from "../../../fixtures/population/zagra-population-2025";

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

type Metric = Extract<Slide, { type: "zagra-evidence" }>["metrics"][number];
const RELAS = "Informe de Salud de Zagra (RELAS, 2017)";
const DOCUMENTAL = "Expediente RELAS de Zagra · Perfil documental, revisión 0.2 (anexos A, B, E y F)";
const PRIORIDADES = "Ayuntamiento de Zagra · papeleta de priorización temática, 14–24/05/2026 · 158 completas de 164 registros";
function metric(id: string, value: string, unit: string, title: string, period: string, source: string, comparisons: Figure["comparisons"] = [], historical = false): Metric {
  return { id, value, unit, title, period, source, numeric: parseSpanishNumber(value), comparisons, historical };
}
function evidence(eyebrow: string, title: string, metrics: Metric[], note?: string): Slide {
  return { type: "zagra-evidence", eyebrow, title, metrics, note, source: "Fuentes y periodos indicados junto a cada resultado." };
}
function story(eyebrow: string, title: string, cards: Extract<Slide, { type: "zagra-story" }>["cards"], source: string, note?: string, layout?: "flow" | "grid"): Slide {
  return { type: "zagra-story", eyebrow, title, cards, source, note, layout };
}
const granada = (g: number, a: number) => [{ label: "Granada", value: g }, { label: "Andalucía", value: a }];
const distrito = (d: number) => [{ label: "Distrito Granada Metropolitano", value: d }];
function fromResult(r: ProfileResult): Metric {
  return { id: r.id, title: r.title, value: r.value, unit: r.unit, period: r.period,
    source: [r.source, r.page].filter(Boolean).join(" · "), numeric: r.chartValue ?? parseSpanishNumber(r.value),
    comparisons: r.comparisons ?? (r.comparison ? [r.comparison] : []),
    scope: r.scale, denominator: r.denominator, caution: r.caution, historical: r.temporalContext === "historical" };
}
const groups: Array<{ label: string; match: RegExp }> = [
  { label: "Demografía y convivencia", match: /demograf|hogar|envejec|natalidad|migraci[oó]n|nacionalidad|\bedad\b|poblaci[oó]n total|habitantes|65 a[nñ]os|80 a[nñ]os|soledad residencial/i },
  { label: "Determinantes y desigualdades", match: /renta|pobreza|ingreso|desempleo|empleo|educaci[oó]n|vivienda|determinante|gini|estudios/i },
  { label: "Epidemiología · enfermedad y mortalidad", match: /mortalidad|morbilidad|enfermedad|diabetes|hipertensi|epoc|demencia|c[aá]ncer|suicidio|cr[oó]nic|incidencia|prevalencia|vacuna/i },
  { label: "Salud, hábitos y bienestar", match: /salud|bienestar|actividad f[ií]sica|alimentaci[oó]n|descanso|sue[nñ]o|dependencia|discapacidad|tabaco|alcohol|soledad/i },
];
/** Añade resultados del Perfil vigente, incluso si hay una presentación documental guardada.
 * No usa datos de secciones ni comparaciones deducidas. Conserva periodo, unidad, fuente y cautela.
 * Los gráficos documentales siguientes son antecedentes explícitamente fechados, no valores basales del Plan. */
function liveEvidence(profile?: ExternalHealthProfile): Slide[] {
  if (!profile || profile.municipalityId !== "zagra") return [];
  const candidates = profile.results.filter(r => !/secci[oó]n|^(provincia|andaluc[ií]a|españa)$/i.test((r.scale ?? "").trim()) &&
    !!r.value && !!r.title && !!r.source && (r.chartValue !== undefined || parseSpanishNumber(r.value) !== undefined));
  const used = new Set<string>();
  const pages: Slide[] = [];
  for (const group of groups) {
    const matched = candidates.filter(r => !used.has(r.id) && group.match.test(r.title + " " + (r.topic ?? "")))
      .sort((a,b) => Number(a.temporalContext === "historical") - Number(b.temporalContext === "historical") ||
        Number(!!b.supportsConclusions?.length) - Number(!!a.supportsConclusions?.length) ||
        Number(!!(b.comparisons?.length || b.comparison)) - Number(!!(a.comparisons?.length || a.comparison)));
    // El guion proyecta una selección; la tabla completa permanece en el Perfil.
    const selection = matched.slice(0, 4);
    selection.forEach(r => used.add(r.id));
    for (let i=0; i<selection.length; i+=2) pages.push(evidence(
      "Perfil vigente · " + group.label, group.label + (selection.length > 2 ? " · " + (i/2+1) : ""),
      selection.slice(i,i+2).map(fromResult), profile.title));
  }
  return pages;
}
function profileSynthesis(profile?: ExternalHealthProfile): Slide[] {
  if (!profile || profile.municipalityId !== "zagra") return [];
  const chosen = chosenProposals(profile);
  const publishedOnly = profile.status === "validated" && !(profile.choices?.length);
  const items = profile.findings.map(conclusionHeadline).filter(c => publishedOnly || chosen.has(c.id));
  const recs = profile.areas.map(recommendationLabel).filter(r => publishedOnly || chosen.has(r.id));
  const pages: Slide[] = [];
  for (let i=0;i<items.length;i+=3) pages.push({type:"conclusions",items:items.slice(i,i+3),total:items.length,profileTitle:profile.title,publishedOnly});
  for (let i=0;i<recs.length;i+=4) pages.push({type:"recommendations",items:recs.slice(i,i+4),profileTitle:profile.title,publishedOnly});
  return pages;
}

export function zagraMeetingSlides(slides: Slide[], profile?: ExternalHealthProfile, approvedSessionDate?: string): Slide[] {
  const cover = slides.find(slide => slide.type === "cover");
  if (!cover || cover.municipality !== "Zagra") return [];
  const recorded = slides.filter(s => s.type === "timeline");
  const currentEvidence = liveEvidence(profile);
  const validated = profile ? profile.status === "validated" : Boolean(cover.validatedAt);
  const approved = validated && Boolean(approvedSessionDate);
  return [
    { ...cover, meetingLabel: "Grupo Motor · 17 de diciembre de 2026 · Del Perfil al Plan de Acción" },
    story("Proceso local de salud", "Hoy no partimos de cero", [
      {label:"Informe", headline:"Diagnóstico",detail:"Informe de Salud incorporado y antecedentes de RELAS."},
      {label:"Escucha y acuerdo",headline:"Prioridades",detail:"Consulta de mayo y acuerdo del 28 de octubre de 2026."},
      {label:"Perfil local de salud",headline:approved ? "Perfil aprobado" : validated ? "Perfil validado" : "Perfil vigente",detail:approved ? `Aprobación del Grupo Motor: ${approvedSessionDate!.split("-").reverse().join("/")}. Presentar resultados y conclusiones.` : validated ? "Validación técnica registrada. Presentar resultados y conclusiones." : "Presentar sus resultados; comprobar la validación en el expediente."},
      {label:"17/12",headline:"Plan de Acción",detail:"Aprobado por el Grupo Motor; pendiente de incorporar el acta y registrar formalmente."},
    ], "Expediente de Zagra · recorrido de planificación", undefined, "flow"),
    story("Recorrido · 2016–2020", "El primer ciclo: de la adhesión al diagnóstico", [
      {label:"20/10/2016",headline:"Adhesión a RELAS",detail:"Solicitud del Ayuntamiento."},
      {label:"15/02/2017",headline:"Acuerdo de colaboración",detail:"Compromiso para desarrollar la acción local en salud."},
      {label:"30/03 y 27/04/2017",headline:"Dos talleres",detail:"Presentación del informe y priorización de 18 problemas."},
      {label:"2018 · 2020",headline:"Perfil y continuidad",detail:"Perfil de Salud Local (enero de 2018); renovación del compromiso municipal (31/01/2020)."},
    ], DOCUMENTAL + " · anexo F", undefined, "flow"),
    story("Recorrido · 2026", "Reactivar el proceso y tomar decisiones", [
      {label:"14–24/05",headline:"Consulta ciudadana",detail:"158 papeletas completas de 164 registros."},
      {label:"21/10",headline:"Recursos y activos",detail:"Incorporación del registro de Localiza Salud al expediente."},
      {label:"28/10",headline:"Dos líneas priorizadas",detail:"Bienestar emocional y salud mental; envejecimiento saludable."},
      {label:"17/12",headline:"Perfil y Plan aprobados",detail:"Grupo Motor: Perfil 0.11.0 y Plan de acción acordados. Acta pendiente de incorporar."},
    ], "Expediente RELAS · priorización ciudadana y acuerdo del Grupo Motor de 28/10/2026", undefined, "flow"),
    ...recorded,
    evidence("Diagnóstico · territorio y población", "Zagra: una población pequeña y cambiante", [
      metric("habitantes","843","habitantes","Población total","2025","INE/IECA, ficha municipal"),
      metric("habitantes2016","882","habitantes","Población total en 2016","2016","INE/IECA, Perfil documental"),
      metric("nacimientos","3","nacimientos","Nacimientos","2024","INE/IECA, ficha municipal"),
      metric("defunciones","16","defunciones","Defunciones","2024","INE/IECA, ficha municipal"),
    ], "Saldo natural de 2024: −13 personas. No equivale al saldo total, que incluye migraciones."),
    { type:"zagra-pyramid", rows: ZAGRA_POPULATION_2025.ageSexMatrix!, source: "INE · Censo anual de población, tabla 68535 · Zagra · 1/01/2025 · 843 personas (420 hombres y 423 mujeres)." },
    evidence("Diagnóstico · estructura de edad", "El envejecimiento es superior al del entorno", [
      metric("edad65","23,49","% de habitantes","65 años o más","2025","Perfil 0.11.0 · C1 · Padrón",granada(19.95,19.13)),
      metric("edad80","7,71","% de habitantes","80 años o más","2025","Perfil 0.11.0 · C1 · Padrón",granada(5.61,5.19)),
    ]),
    evidence("Diagnóstico · convivencia y diversidad", "Hogares, convivencia y origen", [
      metric("hogares","33,4","% de hogares","Hogares unipersonales","2024","INE · Atlas de distribución de renta · tabla 31033"),
      metric("extranjeros","113","personas","Nacionalidad extranjera","2025","INE/IECA · ficha municipal"),
      metric("extranjeros2016","13","personas","Nacionalidad extranjera en 2016","2016",RELAS+" · p. 17",[],true),
    ], "Vivir solo no mide la soledad no deseada. La nacionalidad no permite inferir participación ni necesidades individuales."),
    evidence("Diagnóstico · determinantes sociales", "Renta y pobreza relativa", [
      metric("renta","10.656","€ / persona","Renta neta media por persona","2024","INE · ADRH · tablas 31025, 53694 y 53689",granada(13509,13342)),
      metric("pobreza","37,0","% de población","Ingresos por unidad de consumo inferiores al 60 % de la mediana","2024","INE · ADRH · tablas 31030, 53694 y 53689",granada(27.8,26.2)),
    ], "Comparaciones territoriales con el mismo indicador y periodo."),
    evidence("Diagnóstico · empleo", "Condiciones laborales y diferencias por sexo", [
      metric("paro","34","personas","Paro registrado","2025","IECA · SIMA, ficha municipal"),
      metric("paro-mujeres","21","mujeres","Paro registrado: mujeres","2025","IECA · SIMA, ficha municipal"),
      metric("paro-hombres","13","hombres","Paro registrado: hombres","2025","IECA · SIMA, ficha municipal"),
      metric("paro-tasa","11,9","%","Tasa municipal de desempleo","2025","IECA · SIMA, ficha municipal"),
    ], "El paro registrado y la tasa municipal de desempleo son medidas distintas."),
    evidence("Epidemiología · antecedente histórico", "Enfermedad crónica: diabetes e hipertensión", [
      metric("diabetes","10,36","% de prevalencia","Diabetes","2015",RELAS+" · p. 34",distrito(7.01),true),
      metric("hta","27,56","% de prevalencia","Hipertensión arterial","2015",RELAS+" · p. 34",distrito(12.32),true),
    ], "Comparación de registros de 2015, no prevalencia de 2026. Cotejar con información actualizada del consultorio."),
    evidence("Epidemiología · antecedente histórico", "Otras enfermedades crónicas registradas", [
      metric("epoc","4,39","% de prevalencia","EPOC","2015",RELAS+" · p. 34",distrito(3.99),true),
      metric("demencia","4,39","% de prevalencia","Demencia","2015",RELAS+" · p. 34",distrito(3.7),true),
      metric("ic","0,44","% de prevalencia","Insuficiencia cardíaca","2015",RELAS+" · p. 34",distrito(4.84),true),
    ], "Datos antiguos de registro asistencial; no permiten interpretar la situación actual ni la calidad del registro."),
    story("Epidemiología · antecedente histórico", "Mortalidad y causas de muerte", [
      {label:"2015",headline:"17 defunciones",detail:"9 hombres y 8 mujeres, según el Informe de Salud."},
      {label:"Comparación con España",headline:"Excesos de riesgo",detail:"El informe señaló exceso de mortalidad por suicidio y por otras causas, entre ellas cardiovasculares y respiratorias."},
      {label:"2024",headline:"16 defunciones",detail:"Total municipal; no son datos desglosados por causa."},
    ], RELAS+" · pp. 30–32 (2015); IECA/INE (2024).", "Números pequeños: no inferir tendencias ni riesgos actuales de una comparación histórica."),
    evidence("Epidemiología · antecedente histórico", "Cáncer y prevención: referencias del informe", [
      metric("cancer","277,1","casos / 100.000 hab.","Incidencia de cáncer","2008–2012",RELAS+" · p. 33",[{label:"Granada",value:459.3}],true),
      metric("vacuna",">95","%","Cobertura de vacunación de recién nacidos","Informe 2017 · año del dato no explicitado",RELAS+" · p. 33",[],true),
    ], "No son indicadores actuales. El informe también recogía la vigilancia de enfermedades de declaración obligatoria."),
    ...currentEvidence,
    story("Participación · 2017", "Los problemas que ya preocupaban al Grupo Motor", [
      {label:"1.º y 2.º",headline:"Sedentarismo y desmotivación",detail:"Falta de actividad y de participación."},
      {label:"3.º y 4.º",headline:"Soledad y salud mental",detail:"Soledad de las personas mayores; salud mental y emocional."},
      {label:"5.º",headline:"Sobrecarga de cuidadoras",detail:"Necesidad de apoyo a quienes cuidan."},
    ], "Taller del Grupo Motor · 27/04/2017 · listado de 18 problemas priorizados.", "La metodología de aquel taller es distinta de la papeleta de 2026."),
    { type: "sections", eyebrow: "Escucha ciudadana · mayo de 2026", title: "Lo más votado: bienestar, actividad, alimentación y descanso", unit: "% de papeletas completas", period: "158 papeletas completas", participation: true, bars: [
      { section: "Bienestar emocional y salud mental", value: 84.8, label: "84,8 %" },
      { section: "Actividad física", value: 74.7, label: "74,7 %" },
      { section: "Alimentación", value: 71.5, label: "71,5 %" },
      { section: "Sueño y descanso", value: 65.8, label: "65,8 %" },
      { section: "Sexualidad y salud", value: 34.8, label: "34,8 %" },
    ], source: PRIORIDADES + " · preferencias de participantes, no prevalencias poblacionales (respuesta múltiple)." },
    { type: "sections", eyebrow:"Escucha ciudadana · mayo de 2026",title:"Los restantes temas de la consulta",unit:"% de papeletas completas",period:"158 papeletas completas",participation:true,bars:[
      {section:"Tabaco, alcohol y otras drogas",value:34.2,label:"34,2 %"},
      {section:"Medioambiente",value:29.1,label:"29,1 %"},
      {section:"Pantallas",value:28.5,label:"28,5 %"},
      {section:"Violencia de género",value:24.7,label:"24,7 %"},
      {section:"Accidentes",value:16.5,label:"16,5 %"},
    ],source: PRIORIDADES + " · preferencias de participantes, no prevalencias poblacionales (respuesta múltiple)."},
    story("Activos para la salud · Localiza Salud", "Tres activos identificados y una red por ampliar", [
      {label:"Relación social",headline:"Asociación de Mujeres ZAHRA",detail:"Actividades de envejecimiento activo y apoyo social."},
      {label:"Actividad física",headline:"Complejo deportivo municipal",detail:"Instalaciones y actividades de movimiento y encuentro."},
      {label:"Participación",headline:"Punto Vuela Zagra",detail:"Recurso de proximidad para inclusión y participación."},
    ], "Perfil 0.11.0 · C7/R7 · Localiza Salud, registro de 21/10 y búsqueda territorial de 11/12/2026 (3 registros).", "Actualizar el mapa con la UGC y el Grupo Motor; acordar circuitos de recomendación sanitaria y social."),
    ...profileSynthesis(profile),
    story("Lectura para la acción", "Qué sabemos y qué hace falta medir", [
      {label:"Estructura demográfica",headline:"Envejecimiento",detail:"Orientar las actuaciones a autonomía, autocuidado y relaciones sociales."},
      {label:"Escucha ciudadana",headline:"Bienestar emocional",detail:"La preferencia expresada no mide la prevalencia de malestar ni de insomnio."},
      {label:"Información necesaria",headline:"Datos basales comparables",detail:"Comprobar soledad no deseada, hábitos y datos asistenciales actualizados; no inventar valores."},
    ], "Perfil 0.11.0 · C1–C3 y C7 · R1–R3 y R7. Los antecedentes epidemiológicos tienen su periodo explícito."),
    { type:"zagra-plan-map", lines: ZAGRA_PROPOSAL_LINES.map(l=>({line:l.line,blocks:l.blocks.map(b=>({title:b.title,count:b.objectives.length}))})) },
    ...ZAGRA_PROPOSAL_BLOCKS,
    { type: "proposal-review", title: "Plan de acción aprobado por el Grupo Motor", subtitle: "Grupo Motor · 17 de diciembre de 2026", notes: [
      "Acuerdo confirmado: dos líneas, dos objetivos generales por línea y dos específicos por general.",
      "Registrar el acuerdo del Grupo Motor del 17/12/2026. No se realizará Zagra elige.",
      "Incorporar las parejas revisadas y registrar formalmente el Plan; mantener la trazabilidad de las versiones anteriores.",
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
export function formatZagraSelection(selection: ReadonlySet<string>, confirmed = false): string {
  return [
    confirmed ? "# Zagra · Plan de acción aprobado por el Grupo Motor · 17/12/2026" : "# Zagra · propuesta técnica del Grupo Motor · 17/12/2026",
    confirmed ? "Acuerdo confirmado. Pendientes el registro formal en COMPÁS y el acta. No se realizará Zagra elige. Los enunciados son literales de sus marcos; toda la aplicación del Plan se limita a Zagra." : "Selección de trabajo. No constituye acta ni modifica el Plan registrado. Los enunciados son literales de sus marcos; toda la aplicación del Plan se limita a Zagra.",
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
          ...(item.catalogChange ? ["- Incorporación de la pareja al catálogo del Plan pendiente de registro formal."] : []),
        ]),
      ]),
    ]),
    "\n## Recursos para la implantación · Soledad no deseada",
    "Materiales de apoyo: no cambian la selección de objetivos ni sus indicadores.",
    ...campaignsForTheme("Soledad no deseada").flatMap(campaign => [
      `- [${campaign.title}](${campaign.articleUrl ?? campaign.portalUrl}) · ${campaign.publishedOn.split("-").reverse().join("/")} · ${campaign.publisher}`,
      ...campaign.materials.map(material => material.url ? `  - [${material.title}](${material.url})` : `  - ${material.title} (enlace pendiente)`),
      ...(campaign.relatedPrograms ?? []).map(program => `  - Programa relacionado: [${program.title}](${program.url})`),
    ]),
  ].join("\n");
}
