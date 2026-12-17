import { campaignsForTheme } from "../../domain/implementation-resources/campaigns";
import { ZAGRA_PROPOSAL_BLOCKS, ZAGRA_PROPOSAL_LINES } from "../../domain/action-plan-catalog/ZagraApprovedPlanDefinition";
export { ZAGRA_PROPOSAL_BLOCKS, ZAGRA_PROPOSAL_LINES, initialZagraSelection } from "../../domain/action-plan-catalog/ZagraApprovedPlanDefinition";
import { parseSpanishNumber, conclusionHeadline, recommendationLabel, type Figure, type Slide } from "./processPresentation";
import type { ExternalHealthProfile, ProfileResult } from "../../domain/health-profile/ExternalHealthProfile";
import { chosenProposals } from "../health-profile/profileChoices";
import { ZAGRA_POPULATION_2025 } from "../../../fixtures/population/zagra-population-2025";


type Metric = Extract<Slide, { type: "zagra-evidence" }>["metrics"][number];
const RELAS = "Informe de Salud de Zagra (RELAS, 2017)";
const DOCUMENTAL = "Expediente RELAS de Zagra · Perfil documental, revisión 0.2 (anexos A, B, E y F)";
const PRIORIDADES = "Ayuntamiento de Zagra · papeleta de priorización temática, 14–24/05/2026 · 158 completas de 164 registros";
// Estos gráficos son el lugar único de los resultados de la papeleta.
const citizenVoteSlides: Extract<Slide, {type:"sections"}>[] = [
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
];
function metric(id: string, value: string, unit: string, title: string, period: string, source: string, comparisons: Figure["comparisons"] = [], historical = false): Metric {
  return { id, value, unit, title, period, source, numeric: parseSpanishNumber(value), comparisons, historical };
}
function evidence(eyebrow: string, title: string, metrics: Metric[], note?: string): Extract<Slide, {type:"zagra-evidence"}> {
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
  { label: "Epidemiología · enfermedad y mortalidad", match: /mortalidad|morbilidad|enfermedad|diabetes|hipertensi|epoc|demencia|c[aá]ncer|suicidio|cr[oó]nic|incidencia|prevalencia|vacuna|anticoagulaci[oó]n/i },
  { label: "Salud, hábitos y bienestar", match: /salud|bienestar|actividad f[ií]sica|alimentaci[oó]n|descanso|sue[nñ]o|dependencia|discapacidad|tabaco|alcohol|soledad/i },
];
/** La misma magnitud y el mismo periodo pueden aparecer en el diagnóstico
 * documental y en la tabla estructurada del Perfil. Solo se omite una fila
 * cuando el valor y las referencias comparativas ya están en el guion.
 * No se deduplican por tema: un dato actualizado u otro comparador se conserva.
 */
function comparableLabel(text: string): string {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
}
function measureLabel(title: string): string {
  const name = comparableLabel(title).replace(/^prevalencia (de |del )?/,"");
  if (name === "defunciones historicas") return "defunciones";
  if (name === "renta neta por persona") return "renta neta media por persona";
  if (name === "poblacion bajo el 60 de la mediana de ingresos") return "ingresos por unidad de consumo inferiores al 60 de la mediana";
  return name;
}
function comparisonLabel(label: string): string {
  return comparableLabel(label).replace(/^provincia (de )?/,"").replace(/^distrito de /,"distrito ");
}
function measureUnit(unit: string): string {
  if (unit.trim().startsWith("%")) return "%";
  const label = comparableLabel(unit);
  if (["habitantes","personas","defunciones"].includes(label)) return "personas";
  // El Atlas de Renta publica el importe anual por persona; el símbolo y
  // la palabra euros son equivalentes en estos rótulos.
  if (/^(€|euros?)\s*[/ ]\s*(por )?persona(?:\s*[/ ]\s*a[ñn]o)?$/i.test(unit.trim())) return "euros/persona/año";
  return label;
}
function alreadyPresented(result: ProfileResult, earlier: readonly Metric[]): boolean {
  const value = result.chartValue ?? parseSpanishNumber(result.value);
  const scope = comparableLabel(result.scale ?? "");
  if (scope && !["zagra","municipio","municipal","municipio de zagra"].includes(scope)) return false;
  const comparisons = result.comparisons ?? (result.comparison ? [result.comparison] : []);
  return value !== undefined && earlier.some(m =>
    measureLabel(m.title) === measureLabel(result.title) &&
    comparableLabel(m.period) === comparableLabel(result.period) &&
    measureUnit(m.unit) === measureUnit(result.unit) &&
    m.numeric !== undefined && Math.abs(m.numeric - value) < 1e-8 &&
    comparisons.every(c => m.comparisons.some(ref =>
      comparisonLabel(ref.label) === comparisonLabel(c.label) &&
      Math.abs(ref.value - c.value) < 1e-8))
  );
}
/** Añade resultados del Perfil vigente, incluso si hay una presentación documental guardada.
 * No usa datos de secciones ni comparaciones deducidas. Conserva periodo, unidad, fuente y cautela.
 * Los gráficos documentales siguientes son antecedentes explícitamente fechados, no valores basales del Plan. */
function liveEvidence(profile: ExternalHealthProfile | undefined, previous: readonly Slide[], presentedElsewhere: readonly Metric[]): Slide[] {
  if (!profile || profile.municipalityId !== "zagra") return [];
  const earlier = [...previous.flatMap(slide => slide.type === "zagra-evidence" ? slide.metrics : []), ...presentedElsewhere];
  const candidates = profile.results.filter(r => !alreadyPresented(r, earlier) && !/secci[oó]n|^(provincia|andaluc[ií]a|españa)$/i.test((r.scale ?? "").trim()) &&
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
    for (let i=0; i<selection.length; i+=2) pages.push({
      ...evidence("Perfil vigente · " + group.label, group.label + (selection.length > 2 ? " · " + (i/2+1) : ""),
        selection.slice(i,i+2).map(fromResult)),
      source: profile.title,
    });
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
  const validated = profile ? profile.status === "validated" : Boolean(cover.validatedAt);
  const approved = validated && Boolean(approvedSessionDate);
  const opening: Slide[] = [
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
      metric("renta","10.656","€/persona/año","Renta neta media por persona","2024","INE · ADRH · tablas 31025, 53694 y 53689",granada(13509,13342)),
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
    ], "Registros de 2015. La fuente no explicita el denominador. No representan la prevalencia actual. Cotejar con el consultorio."),
    evidence("Epidemiología · antecedente histórico", "Otras enfermedades crónicas registradas", [
      metric("epoc","4,39","% de prevalencia","EPOC","2015",RELAS+" · p. 34",distrito(3.99),true),
      metric("demencia","4,39","% de prevalencia","Demencia","2015",RELAS+" · p. 34",distrito(3.7),true),
      metric("ic","0,44","% de prevalencia","Insuficiencia cardíaca","2015",RELAS+" · p. 34",distrito(4.84),true),
    ], "Registros de 2015. La fuente no explicita el denominador. No permiten interpretar la situación actual ni la calidad del registro."),
    story("Epidemiología · antecedente histórico", "Mortalidad y causas de muerte", [
      {label:"2015",headline:"17 defunciones",detail:"9 hombres y 8 mujeres, según el Informe de Salud."},
      {label:"Comparación con España",headline:"Excesos de riesgo",detail:"El informe señaló exceso de mortalidad por suicidio y por otras causas, entre ellas cardiovasculares y respiratorias."},
      {label:"2024",headline:"Sin desglose por causa",detail:"El total municipal figura en la diapositiva de población. No permite comparar causas de muerte."},
    ], RELAS+" · pp. 30–32 (2015); IECA/INE (2024).", "Números pequeños: no inferir tendencias ni riesgos actuales de una comparación histórica."),
    evidence("Epidemiología · antecedente histórico", "Cáncer y prevención: referencias del informe", [
      metric("cancer","277,1","casos por 100.000 y año","Incidencia anual estandarizada de todos los cánceres","2008–2012",RELAS+" · p. 33",[{label:"Granada",value:459.3}],true),
      metric("vacuna",">95","%","Cobertura de vacunación de recién nacidos","Informe 2017 · año del dato no explicitado",RELAS+" · p. 33",[],true),
    ], "No son indicadores actuales. El informe también recogía la vigilancia de enfermedades de declaración obligatoria."),
  ];
  // Las cifras de las láminas narrativas y las barras de participación
  // también cuentan como ya presentadas, aunque no sean tarjetas de evidencia.
  const presentedElsewhere: Metric[] = [
    metric("defunciones2015","17","personas","Defunciones","2015",RELAS+" · p. 30",[],true),
    metric("activos2026","3","fichas","Fichas registradas en Localiza Salud","Octubre 2026","Perfil 0.11.0 · C7/R7 · Localiza Salud"),
    ...citizenVoteSlides.flatMap(slide => slide.bars.map(bar =>
      metric("papeleta-"+bar.section,bar.label.replace(/\s*%$/,""),"%","Priorización: "+bar.section,"14-24/5/2026",PRIORIDADES))),
  ];
  return [
    ...opening,
    ...liveEvidence(profile, opening, presentedElsewhere),
    story("Participación · 2017", "Los problemas que ya preocupaban al Grupo Motor", [
      {label:"1.º y 2.º",headline:"Sedentarismo y desmotivación",detail:"Falta de actividad y de participación."},
      {label:"3.º y 4.º",headline:"Soledad y salud mental",detail:"Soledad de las personas mayores; salud mental y emocional."},
      {label:"5.º",headline:"Sobrecarga de cuidadoras",detail:"Necesidad de apoyo a quienes cuidan."},
    ], "Taller del Grupo Motor · 27/04/2017 · listado de 18 problemas priorizados.", "La metodología de aquel taller es distinta de la papeleta de 2026."),
    ...citizenVoteSlides,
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
