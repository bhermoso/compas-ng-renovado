/**
 * Modelo común de la presentación del Grupo Motor en Proceso.
 *
 * Referencia: la presentación de Zagra del 17/12/2026 (decisión del responsable,
 * 18/12/2026: Zagra es el modelo al que se adaptan todos los expedientes hasta
 * nuevos cambios). Su secuencia es: portada con la sesión, «Hoy no partimos de
 * cero», recorrido, hitos registrados, diagnóstico (población y pirámide),
 * resultados del Perfil vigente sin repeticiones, epidemiología con periodo y
 * fuente, participación, activos de Localiza Salud, conclusiones y
 * recomendaciones elegidas y, al final, el Plan de Acción o lo que falta para
 * decidirlo.
 *
 * Cada expediente aporta sus datos en su propio módulo; aquí solo están las
 * piezas comunes. Los tipos de diapositiva conservan el prefijo «zagra-» por su
 * origen: son los del modelo, no exclusivos de Zagra.
 */
import { parseSpanishNumber, conclusionHeadline, recommendationLabel, type Figure, type Slide } from "./processPresentation";
import type { ExternalHealthProfile, ProfileResult } from "../../domain/health-profile/ExternalHealthProfile";
import { chosenProposals } from "../health-profile/profileChoices";
import { comparableMeasure } from "./presentationComparators";

export type Metric = Extract<Slide, { type: "zagra-evidence" }>["metrics"][number];
export type StoryCard = Extract<Slide, { type: "zagra-story" }>["cards"][number];

export function metric(id: string, value: string, unit: string, title: string, period: string, source: string, comparisons: Figure["comparisons"] = [], historical = false): Metric {
  return { id, value, unit, title, period, source, numeric: parseSpanishNumber(value), comparisons, historical };
}
export function evidence(eyebrow: string, title: string, metrics: Metric[], note?: string, municipality?: string): Extract<Slide, {type:"zagra-evidence"}> {
  return { type: "zagra-evidence", eyebrow, title, metrics, note, source: "Fuentes y periodos indicados junto a cada resultado.", ...(municipality ? { municipality } : {}) };
}
export function story(eyebrow: string, title: string, cards: StoryCard[], source: string, note?: string, layout?: "flow" | "grid"): Slide {
  return { type: "zagra-story", eyebrow, title, cards, source, note, layout };
}
export function fromResult(r: ProfileResult): Metric {
  return { id: r.id, title: r.title, value: r.value, unit: r.unit, period: r.period,
    source: [r.source, r.page].filter(Boolean).join(" · "), numeric: r.chartValue ?? parseSpanishNumber(r.value),
    comparisons: r.comparisons ?? (r.comparison ? [r.comparison] : []),
    scope: r.scale, denominator: r.denominator, caution: r.caution, historical: r.temporalContext === "historical" };
}
export function figureMetric(f: Figure): Metric {
  return { ...f, historical: false };
}
/** Fecha ISO o con hora → «dd/mm/aaaa». */
export function shortDate(iso: string): string {
  return iso.slice(0, 10).split("-").reverse().join("/");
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
function alreadyPresented(result: ProfileResult, earlier: readonly Metric[], municipalityName: string): boolean {
  const value = result.chartValue ?? parseSpanishNumber(result.value);
  const scope = comparableLabel(result.scale ?? "");
  const own = comparableLabel(municipalityName);
  if (scope && ![own,"municipio","municipal","municipio de " + own].includes(scope)) return false;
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
function sameDatum(a: Metric, b: Metric): boolean {
  if (a.period !== b.period || a.numeric === undefined || b.numeric === undefined || Math.abs(a.numeric - b.numeric) > 1e-8) return false;
  const [few, many] = a.comparisons.length <= b.comparisons.length ? [a, b] : [b, a];
  return few.comparisons.every(c => many.comparisons.some(o => Math.abs(o.value - c.value) < 1e-8));
}
/** El mismo dato ya proyectado en una lámina del Perfil (comparación, mujeres y hombres, barras):
 * mismo periodo, mismo valor y unidad equivalente («€/persona/año» = «euros/persona»). */
export function shownInPanel(panel: readonly Metric[], r: ProfileResult): boolean {
  const value = r.chartValue ?? parseSpanishNumber(r.value);
  return value !== undefined && panel.some(f => f.numeric !== undefined && f.period === r.period && Math.abs(f.numeric - value) < 0.051 &&
    (measureUnit(f.unit) === measureUnit(r.unit) || f.unit.trim().charAt(0) === r.unit.trim().charAt(0)));
}
/** Cifras de diapositivas que no son tarjetas de evidencia (comparación, pares, barras). */
export function figuresOf(slides: readonly Slide[]): Metric[] {
  return slides.flatMap(slide =>
    slide.type === "zagra-evidence" ? slide.metrics :
    slide.type === "figures" ? slide.figures.map(figureMetric) :
    slide.type === "comparison" ? slide.rows.map(figureMetric) :
    slide.type === "pairs" ? slide.rows.flatMap(r => [figureMetric(r.women), figureMetric(r.men)]) : []);
}
/** Añade resultados del Perfil vigente, incluso si hay una presentación documental guardada.
 * No usa datos de secciones ni comparaciones deducidas. Conserva periodo, unidad, fuente y cautela.
 * Omite lo que ya está en el guion (tarjetas, gráficos y barras de participación). */
export function liveEvidence(profile: ExternalHealthProfile | undefined, municipalityId: string, municipalityName: string,
  previous: readonly Slide[], presentedElsewhere: readonly Metric[],
  /** Resultados que ya muestra otra lámina del guion aunque no sea comparable fila a fila (pirámide, Monitor). */
  shownElsewhere: (r: ProfileResult) => boolean = () => false): Slide[] {
  if (!profile || profile.municipalityId !== municipalityId) return [];
  const earlier = [...previous.flatMap(slide => slide.type === "zagra-evidence" ? slide.metrics : []), ...presentedElsewhere];
  // Un dato comparable sin comparativa publicada no se proyecta (19/12/2026); la participación
  // tiene su propia lámina (participationSlide).
  const candidates = profile.results.filter(r => !participatory(r) &&
    (!comparableMeasure(r) || !!(r.comparisons?.length || r.comparison)) && !shownElsewhere(r) && !alreadyPresented(r, earlier, municipalityName) && !/secci[oó]n|^(provincia|andaluc[ií]a|españa)$/i.test((r.scale ?? "").trim()) &&
    !!r.value && !!r.title && !!r.source && (r.chartValue !== undefined || parseSpanishNumber(r.value) !== undefined));
  const used = new Set<string>();
  const pages: Slide[] = [];
  for (const group of groups) {
    const matched = candidates.filter(r => !used.has(r.id) && group.match.test(r.title + " " + (r.topic ?? "")))
      .sort((a,b) => Number(a.temporalContext === "historical") - Number(b.temporalContext === "historical") ||
        Number(!!b.supportsConclusions?.length) - Number(!!a.supportsConclusions?.length) ||
        Number(!!(b.comparisons?.length || b.comparison)) - Number(!!(a.comparisons?.length || a.comparison)));
    // El guion proyecta una selección; la tabla completa permanece en el Perfil.
    // Un mismo dato registrado dos veces en el Perfil (mismo periodo, valor y comparadores
    // comunes, con otro rótulo o un comparador más) se proyecta una vez.
    const selection: ProfileResult[] = [];
    for (const r of matched) {
      if (selection.length === 4) break;
      if (![...pages.flatMap(p => p.type === "zagra-evidence" ? p.metrics : []), ...selection.map(fromResult)].some(m => sameDatum(m, fromResult(r)))) selection.push(r);
    }
    selection.forEach(r => used.add(r.id));
    for (let i=0; i<selection.length; i+=2) pages.push({
      ...evidence("Perfil vigente · " + group.label, group.label + (selection.length > 2 ? " · " + (i/2+1) : ""),
        selection.slice(i,i+2).map(fromResult), undefined, municipalityName === "Zagra" ? undefined : municipalityName),
      source: profile.title,
    });
  }
  return pages;
}
/** Resultados de la escucha del propio proceso (cuestionarios a participantes): no son datos poblacionales comparables. */
export function participatory(r: Pick<ProfileResult, "scale" | "source" | "unit">): boolean {
  return /participantes/i.test(r.scale ?? "") || (/^menciones$/i.test(r.unit.trim()) && /cuestionario|encuesta|consulta/i.test(r.source));
}

/** Lámina de participación con lo que señalaron las personas participantes, como la escucha ciudadana de Zagra. */
export function participationSlide(profile: ExternalHealthProfile | undefined, municipalityId: string): Slide[] {
  if (!profile || profile.municipalityId !== municipalityId) return [];
  const rows = profile.results.filter(r => participatory(r) && (r.chartValue ?? parseSpanishNumber(r.value)) !== undefined);
  const unit = rows[0]?.unit;
  if (rows.length < 2 || rows.some(r => r.unit !== unit)) return [];
  const bars = rows.map(r => ({ section: r.title, value: (r.chartValue ?? parseSpanishNumber(r.value))!, label: r.value }))
    .sort((a, b) => b.value - a.value);
  const sources = [...new Set(rows.map(r => r.source.replace(/\s*·\s*Pregunta.*$/i, "")))];
  return [{ type: "sections", eyebrow: `Escucha ciudadana · ${rows[0].period}`, title: "Lo que señalaron las personas participantes", unit: unit === "menciones" ? "número de menciones" : unit, period: rows[0].period,
    participation: true, bars, source: `${sources.join("; ")} · respuestas de participantes, no prevalencias poblacionales.` }];
}
/** Conclusiones y recomendaciones elegidas por el equipo técnico (o todas, si el Perfil se validó sin menú). */
export function profileSynthesis(profile: ExternalHealthProfile | undefined, municipalityId: string): Slide[] {
  if (!profile || profile.municipalityId !== municipalityId) return [];
  const chosen = chosenProposals(profile);
  const publishedOnly = profile.status === "validated" && !(profile.choices?.length);
  const items = profile.findings.map(conclusionHeadline).filter(c => publishedOnly || chosen.has(c.id));
  const recs = profile.areas.map(recommendationLabel).filter(r => publishedOnly || chosen.has(r.id));
  const pages: Slide[] = [];
  for (let i=0;i<items.length;i+=3) pages.push({type:"conclusions",items:items.slice(i,i+3),total:items.length,profileTitle:profile.title,publishedOnly});
  for (let i=0;i<recs.length;i+=4) pages.push({type:"recommendations",items:recs.slice(i,i+4),profileTitle:profile.title,publishedOnly});
  return pages;
}

/** Tarjeta del Perfil en «Hoy no partimos de cero», según su estado en el expediente. */
export function profileCard(profile: ExternalHealthProfile | undefined, approvedSessionDate?: string, validatedAtFallback?: string): StoryCard {
  if (!profile && !validatedAtFallback) return { label: "Perfil local de salud", headline: "Por incorporar", detail: "El expediente aún no tiene Perfil vigente." };
  const validated = profile ? profile.status === "validated" : Boolean(validatedAtFallback);
  const approved = validated && Boolean(approvedSessionDate);
  return {label:"Perfil local de salud",headline:approved ? "Perfil aprobado" : validated ? "Perfil validado" : "Perfil vigente",
    detail:approved ? `Aprobación del Grupo Motor: ${shortDate(approvedSessionDate!)}. Presentar resultados y conclusiones.` : validated ? "Validación técnica registrada. Presentar resultados y conclusiones." : "Presentar sus resultados; comprobar la validación en el expediente."};
}

/** Estado del expediente que decide el cierre cuando no hay Plan aprobado. */
export interface MeetingDecisionState {
  /** Última decisión del Grupo Motor (no la priorización COMPÁS). */
  groupMotorDecision?: { decidedAt: string; lines: readonly string[]; stale: boolean };
  /** Tabla de correspondencias validada para la revisión vigente del Perfil. */
  correspondenceValidated?: boolean;
  /** Versiones validadas del Plan de Acción del municipio. */
  validatedPlans?: number;
  /** Activos validados de Localiza Salud. */
  assets?: ReadonlyArray<{ nombre: string; tematicas: readonly string[] }>;
  /** Hitos registrados en Proceso (guion común). */
  milestones?: readonly import("../../domain/process/ProcessMilestone").ProcessMilestone[];
  /** Código INE del ámbito (pirámide del Padrón, si COMPÁS la conserva). */
  ineCode?: string;
  /** Última descarga de estadística territorial: comparadores de la provincia y Andalucía. */
  territorialStatistics?: import("../../domain/territorial-statistics/TerritorialStatistics").TerritorialStatisticsSnapshot;
}

/** Cierre del modelo sin Plan aprobado: lo que la sesión tiene que resolver, leído del expediente. */
export function pendingDecisionsSlide(profile: ExternalHealthProfile | undefined, state: MeetingDecisionState, approvedSessionDate?: string, municipalityName?: string): Slide {
  const notes: string[] = [];
  if (!profile) notes.push("Incorporar el Perfil de Salud Local: sin Perfil vigente no hay priorización ni Plan.");
  else {
    if (profile.status !== "validated") notes.push(`Validar técnicamente el Perfil vigente (${profile.title}).`);
    else if (!approvedSessionDate) notes.push(`Aprobar en el Grupo Motor el Perfil vigente, ya validado técnicamente (${profile.title}).`);
  }
  const d = state.groupMotorDecision;
  if (d) notes.push(d.stale
    ? `Confirmar o cambiar la decisión del Grupo Motor del ${shortDate(d.decidedAt)}${d.lines.length ? ` (${d.lines.join(" · ")})` : ""}: se tomó sobre otra revisión del Perfil.`
    : `Decisión del Grupo Motor vigente (${shortDate(d.decidedAt)})${d.lines.length ? `: ${d.lines.join(" · ")}` : ""}.`);
  else notes.push("Registrar la decisión del Grupo Motor: líneas del Plan de Acción y modalidad de la priorización.");
  if (!state.correspondenceValidated) notes.push("Declarar y validar en Priorización la tabla de correspondencias recomendación → línea para la revisión vigente del Perfil.");
  if (!state.validatedPlans) notes.push("Acordar objetivos e indicadores y validar una versión del Plan de Acción. No inventar valores basales.");
  // Modalidad de aprobación del Plan (decisión del responsable, 19/12/2026, para Padul y Atarfe).
  if (!state.validatedPlans && municipalityName) notes.push(`Decidir cómo se valida el Plan: de forma soberana por el Grupo Motor, o contrastada y enriquecida antes con «${municipalityName} elige».`);
  return { type: "proposal-review", title: "Lo que la sesión tiene que decidir", subtitle: "Del Perfil al Plan de Acción · estado del expediente", notes, actionLabel: "Abrir Priorización" };
}

/** Activos validados agrupados por temática de Localiza Salud, como tarjetas del modelo. */
export function assetsSlide(municipalityName: string, assets: MeetingDecisionState["assets"]): Slide[] {
  if (!assets?.length) return [];
  const byTheme = new Map<string, string[]>();
  for (const a of assets) for (const t of a.tematicas.length ? a.tematicas : ["Sin temática declarada"]) {
    const theme = t.trim();
    byTheme.set(theme, [...(byTheme.get(theme) ?? []), a.nombre]);
  }
  const themes = [...byTheme.entries()].sort((a,b) => b[1].length - a[1].length || a[0].localeCompare(b[0], "es")).slice(0, 4);
  const shown = themes.length < byTheme.size ? ` Se muestran las ${themes.length} temáticas con más activos de ${byTheme.size}.` : "";
  return [story("Activos para la salud · Localiza Salud", `${assets.length} activos validados en ${municipalityName}`,
    themes.map(([theme, names]) => {
      const unique = [...new Set(names)];
      return { label: theme, headline: `${unique.length} ${unique.length === 1 ? "activo" : "activos"}`,
        detail: unique.slice(0, 3).join(" · ") + (unique.length > 3 ? ` y ${unique.length - 3} más` : "") + "." };
    }),
    "Localiza Salud · activos con validación declarada en el expediente. Un activo cuenta en cada una de sus temáticas.",
    "El registro completo está en el expediente." + shown, "grid")];
}
