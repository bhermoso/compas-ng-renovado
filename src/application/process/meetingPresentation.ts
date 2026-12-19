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
    detail:approved ? `Aprobación del Grupo Motor: ${shortDate(approvedSessionDate!)}. Presentar resultados y conclusiones.` : validated ? `Validación técnica provisional${profile?.validatedAt ? ` del ${shortDate(profile.validatedAt)}` : ""}; la definitiva, en la sesión del Grupo Motor.` : "Presentar sus resultados; comprobar la validación en el expediente."};
}

/** Estado del expediente que decide el cierre cuando no hay Plan aprobado. */
export interface MeetingDecisionState {
  /** Última decisión del Grupo Motor (no la propuesta de Plan de Acción de COMPÁS). */
  groupMotorDecision?: { decidedAt: string; lines: readonly string[]; stale: boolean };
  /** Tabla de correspondencias validada para la revisión vigente del Perfil. */
  correspondenceValidated?: boolean;
  /** Versiones validadas del Plan de Acción del municipio. */
  validatedPlans?: number;
  /** Recursos de Localiza Salud sin identificación participativa. */
  resourceCount?: number;
  /** Activos de Localiza Salud: recursos y actividades identificados de forma participativa. */
  assets?: ReadonlyArray<{ nombre: string; tematicas: readonly string[] }>;
  /** Hitos registrados en Proceso (guion común). */
  milestones?: readonly import("../../domain/process/ProcessMilestone").ProcessMilestone[];
  /** Código INE del ámbito (pirámide del Padrón, si COMPÁS la conserva). */
  ineCode?: string;
  /** Propuesta de Plan de Acción de COMPÁS desde la tabla de correspondencias (sin decisión vigente del Grupo Motor). */
  proposedPriorities?: {
    tableBy: string;
    lines: ReadonlyArray<{ title: string; recommendationIds: readonly string[]; motive?: string; wholeLine: boolean;
      generals: ReadonlyArray<{ label: string; specifics: number }> }>;
  };
  /** Última descarga de estadística territorial: comparadores de la provincia y Andalucía. */
  territorialStatistics?: import("../../domain/territorial-statistics/TerritorialStatistics").TerritorialStatisticsSnapshot;
}

/** Cierre del modelo sin Plan aprobado: lo que la sesión tiene que resolver, leído del expediente. */
export function pendingDecisionsSlide(profile: ExternalHealthProfile | undefined, state: MeetingDecisionState, approvedSessionDate?: string, municipalityName?: string): Slide {
  // Decisiones de la sesión, numeradas (decisión del responsable, 19/12/2026): validar el Perfil,
  // aprobar la propuesta de Plan de COMPÁS y decidir si se despliega «<Municipio> elige».
  const decisions: string[] = [];
  const context: string[] = [];
  if (!profile) context.push("Incorporar el Perfil de Salud Local: sin Perfil vigente no hay priorización ni Plan.");
  else if (profile.status !== "validated") decisions.push(`Validar el Perfil (${profile.title}): falta la validación técnica.`);
  else if (!approvedSessionDate) decisions.push(`Validar el Perfil (${profile.title}). La validación técnica${profile.validatedAt ? ` del ${shortDate(profile.validatedAt)}` : ""} es provisional; la definitiva es la de esta sesión.`);
  const d = state.groupMotorDecision;
  if (d) context.push(d.stale
    ? `Confirmar o cambiar la decisión del Grupo Motor del ${shortDate(d.decidedAt)}${d.lines.length ? ` (${d.lines.join(" · ")})` : ""}: se tomó sobre otra revisión del Perfil.`
    : `Decisión del Grupo Motor vigente (${shortDate(d.decidedAt)})${d.lines.length ? `: ${d.lines.join(" · ")}` : ""}.`);
  if (!state.validatedPlans) {
    decisions.push(state.proposedPriorities && !(d && !d.stale)
      ? "Aprobar o no la propuesta de Plan de Acción de COMPÁS, derivada de las recomendaciones del Perfil, con los cambios que acuerde el Grupo Motor."
      : "Acordar las líneas, objetivos e indicadores del Plan de Acción. No inventar valores basales.");
    if (municipalityName) decisions.push(`Decidir si se despliega «${municipalityName} elige» antes de validar el Plan, o si lo valida el Grupo Motor de forma soberana.`);
  }
  if (!state.correspondenceValidated) context.push("Declarar y validar en Priorización la tabla de correspondencias recomendación → línea para la revisión vigente del Perfil.");
  const notes = [...decisions.map((text, i) => `${i + 1}. ${text}`), ...context];
  return { type: "proposal-review", title: "Lo que la sesión tiene que decidir", subtitle: "Del Perfil al Plan de Acción · estado del expediente", notes, actionLabel: "Abrir Priorización" };
}

/**
 * Del Perfil al Plan (decisión del responsable, 19/12/2026): tras las conclusiones y las recomendaciones,
 * la propuesta de Plan de Acción de COMPÁS (parte del Plan, no priorización) y las dos formas de cerrarlo.
 * Priorizan el Grupo Motor y, si se convoca, la ciudadanía.
 */
export function proposalSlides(municipalityName: string, state: MeetingDecisionState): Slide[] {
  const out: Slide[] = [];
  const p = state.proposedPriorities;
  const decided = state.groupMotorDecision && !state.groupMotorDecision.stale;
  if (p && !decided && !state.validatedPlans) {
    for (let i = 0; i < p.lines.length; i += 3) out.push(story("Plan de Acción propuesto · COMPÁS",
      i ? "De las recomendaciones a las líneas del Plan (cont.)" : "De las recomendaciones a las líneas del Plan",
      p.lines.slice(i, i + 3).map(l => ({ label: l.recommendationIds.join(" · ") || "Recomendación del Perfil", headline: l.title,
        detail: l.motive || (l.wholeLine ? "La recomendación apunta a la línea sin precisar objetivos: entran todos los del catálogo." : "Objetivos señalados por la tabla de correspondencias.") })),
      `Tabla de correspondencias recomendación → línea · ${p.tableBy}. Propuesta de Plan: la prioridad la decide el Grupo Motor.`,
      "Cada recomendación del Perfil se lleva a la línea del catálogo que la recoge; el motivo consta en la tabla.", "grid"));
    const generals = p.lines.reduce((n, l) => n + l.generals.length, 0);
    const specifics = p.lines.reduce((n, l) => n + l.generals.reduce((m, g) => m + g.specifics, 0), 0);
    const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
    out.push({ type: "zagra-plan-map", lines: p.lines.map(l => ({ line: l.title, blocks: l.generals.map(g => ({ title: g.label, count: g.specifics })) })),
      proposed: { eyebrow: "Plan de Acción propuesto · COMPÁS",
        title: `${plural(p.lines.length, "línea", "líneas")}, ${plural(generals, "objetivo general", "objetivos generales")}, ${plural(specifics, "específico", "específicos")}`,
        note: "Borrador que COMPÁS deriva de las recomendaciones del Perfil: cada objetivo específico llega con su indicador y su herramienta de medición. El Grupo Motor lo confirma, lo cambia o lo amplía.",
        source: "Repertorio estratégico de COMPÁS · Plan propuesto, no aprobado. Los enunciados literales están en Plan de acción." } });
  }
  if (!state.validatedPlans) out.push(story("Cómo se cierra el Plan", "Dos caminos para validar el Plan de Acción", [
    { label: "Camino 1 · soberano", headline: "El Grupo Motor valida el Plan",
      detail: "Parte del Plan propuesto por COMPÁS. El Grupo Motor lo confirma, lo cambia o lo amplía y lo valida en la sesión." },
    { label: `Camino 2 · «${municipalityName} elige»`, headline: "Consulta pública antes de validar",
      detail: `La ciudadanía marca líneas y objetivos de todo el catálogo en un cuestionario REDCap con el Perfil a la vista. El Grupo Motor contrasta el resultado con la propuesta y valida el Plan enriquecido.` },
    { label: "En los dos", headline: "Decide el Grupo Motor",
      detail: "El Perfil concluye y recomienda; el Grupo Motor prioriza y valida el Plan. La propuesta de COMPÁS es un borrador del Plan, no una decisión." },
  ], "CONTRACT-ACTION-PLAN-CATALOG §15–§18 · modalidad soberana o ampliada con la ciudadanía.", undefined, "grid"));
  return out;
}

/** Activos validados agrupados por temática de Localiza Salud, como tarjetas del modelo. */
export function assetsSlide(municipalityName: string, assets: MeetingDecisionState["assets"], resourceCount = 0): Slide[] {
  const gap: Slide[] = resourceCount > 0 || assets?.length ? [story("Activos y recursos · Localiza Salud",
    `${assets?.length ?? 0} ${assets?.length === 1 ? "activo" : "activos"} y ${resourceCount} ${resourceCount === 1 ? "recurso" : "recursos"} en ${municipalityName}`, [
      { label: "Activos", headline: String(assets?.length ?? 0), detail: "Recursos y actividades identificados de forma participativa en Localiza Salud." },
      { label: "Recursos", headline: String(resourceCount), detail: "Registrados en Localiza Salud sin identificación participativa." },
      { label: "Trabajo por hacer", headline: "Mapear y recomendar activos", detail: resourceCount > (assets?.length ?? 0)
        ? "La diferencia entre recursos y activos es tarea del Plan de Acción: identificarlos de forma participativa y recomendarlos." : "Mantener el mapa de activos y su recomendación." },
    ], "Localiza Salud · casilla «Ha sido identificado de forma participativa» de cada ficha. Con ella, activo; sin ella, recurso.", undefined, "grid")] : [];
  if (!assets?.length) return gap;
  const byTheme = new Map<string, string[]>();
  for (const a of assets) for (const t of a.tematicas.length ? a.tematicas : ["Sin temática declarada"]) {
    const theme = t.trim();
    byTheme.set(theme, [...(byTheme.get(theme) ?? []), a.nombre]);
  }
  const themes = [...byTheme.entries()].sort((a,b) => b[1].length - a[1].length || a[0].localeCompare(b[0], "es")).slice(0, 4);
  const shown = themes.length < byTheme.size ? ` Se muestran las ${themes.length} temáticas con más activos de ${byTheme.size}.` : "";
  return [...gap, story("Activos para la salud · Localiza Salud", `Los ${assets.length} activos de ${municipalityName}, por temática`,
    themes.map(([theme, names]) => {
      const unique = [...new Set(names)];
      return { label: theme, headline: `${unique.length} ${unique.length === 1 ? "activo" : "activos"}`,
        detail: unique.slice(0, 3).join(" · ") + (unique.length > 3 ? ` y ${unique.length - 3} más` : "") + "." };
    }),
    "Localiza Salud · recursos y actividades identificados de forma participativa. Un activo cuenta en cada una de sus temáticas.",
    "El registro completo está en el expediente." + shown, "grid")];
}
