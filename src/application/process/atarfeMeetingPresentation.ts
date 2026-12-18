/**
 * Presentación del Grupo Motor de Atarfe según el modelo de Zagra (18/12/2026).
 *
 * Misma secuencia que Zagra. Los datos proceden del expediente de Atarfe:
 * hitos registrados, Padrón 2025 (INE, tabla 68535), las diapositivas del
 * Perfil vigente que COMPÁS ya compone (comparación territorial, mujeres y
 * hombres, secciones censales, epidemiología, Monitor de bienestar
 * socioemocional) y los activos validados de Localiza Salud. Sin Plan de Acción
 * validado, el cierre muestra lo que la sesión tiene que decidir, leído del
 * expediente. La sesión no tiene fecha: no se inventa.
 */
import type { Slide } from "./processPresentation";
import type { ExternalHealthProfile, ProfileResult } from "../../domain/health-profile/ExternalHealthProfile";
import { parseSpanishNumber } from "./processPresentation";
import {
  assetsSlide, figuresOf, liveEvidence, pendingDecisionsSlide, profileCard, profileSynthesis, shortDate, story,
  type MeetingDecisionState, type StoryCard,
} from "./meetingPresentation";
import { ATARFE_POPULATION_2025 } from "../../../fixtures/population/atarfe-population-2025";

export const ATARFE_MEETING_LABEL = "Grupo Motor · fecha por fijar · Del Perfil al Plan de Acción";
const HITOS = "Expediente de Atarfe · hitos del proceso";
/** Último hito que resumen las láminas del recorrido; los posteriores se proyectan como hitos registrados. */
const LAST_SUMMARISED = "2026-11-26";

function planCard(state: MeetingDecisionState): StoryCard {
  const d = state.groupMotorDecision;
  if (state.validatedPlans) return { label: "Plan de Acción", headline: "Plan validado", detail: "Versión validada en el expediente." };
  if (d?.stale) return { label: "Próxima sesión", headline: "Plan de Acción", detail: `Decisión del ${shortDate(d.decidedAt)} sobre otra revisión del Perfil: confirmarla o cambiarla y acordar el Plan.` };
  if (d) return { label: "Próxima sesión", headline: "Plan de Acción", detail: `Decisión del Grupo Motor del ${shortDate(d.decidedAt)} vigente: acordar objetivos e indicadores.` };
  return { label: "Próxima sesión", headline: "Plan de Acción", detail: "Registrar la decisión del Grupo Motor y acordar el Plan." };
}

export function atarfeMeetingSlides(slides: Slide[], profile?: ExternalHealthProfile, approvedSessionDate?: string, state: MeetingDecisionState = {}): Slide[] {
  const cover = slides.find(slide => slide.type === "cover");
  if (!cover || cover.municipality !== "Atarfe") return [];
  const of = <T extends Slide["type"]>(type: T) => slides.filter((s): s is Extract<Slide, { type: T }> => s.type === type);
  // Hitos registrados después de los que resume el recorrido: se proyectan tal como constan.
  const later = of("timeline").map(t => ({ ...t, items: t.items.filter(i => i.date > LAST_SUMMARISED), page: undefined, pages: undefined }))
    .filter(t => t.items.length);
  const lines = state.groupMotorDecision?.lines ?? [];
  const opening: Slide[] = [
    { ...cover, meetingLabel: ATARFE_MEETING_LABEL },
    story("Proceso local de salud", "Hoy no partimos de cero", [
      { label: "Informe", headline: "Diagnóstico", detail: "Informe de Salud presentado por Epidemiología en el taller de impulso." },
      { label: "Escucha", headline: "Bienestar socioemocional", detail: "Monitor de bienestar socioemocional: 910 respuestas." },
      profileCard(profile, approvedSessionDate, cover.validatedAt),
      planCard(state),
    ], "Expediente de Atarfe · recorrido de planificación", undefined, "flow"),
    story("Recorrido · 2024–2026", "De la adhesión a la priorización", [
      { label: "28/11/2024", headline: "Adhesión a RELAS", detail: "El Pleno aprueba la adhesión a la Red Local de Acción en Salud." },
      { label: "27/02/2026", headline: "Taller de impulso", detail: "Informe de Salud presentado por Epidemiología; Ayuntamiento, centro de salud, salud mental comunitaria, asociaciones y ciudadanía." },
      { label: "06/03–26/04/2026", headline: "Monitor de bienestar", detail: "910 respuestas en papel y por QR." },
      { label: "26/11/2026", headline: "Grupo Motor", detail: `Priorización y Plan de Acción${lines.length ? `: ${lines.join(" · ")}` : ""}.` },
    ], HITOS, undefined, "flow"),
    ...later,
    { type: "zagra-pyramid", municipality: "Atarfe", year: 2025, rows: ATARFE_POPULATION_2025.ageSexMatrix!,
      source: "INE · Padrón municipal, tabla 68535 · Atarfe · periodo 2025 · 20.952 personas (10.476 hombres y 10.476 mujeres)." },
    ...of("comparison"),
    ...of("pairs"),
    ...of("sections").filter(s => !s.participation),
    ...of("figures"),
  ];
  const participation: Slide[] = slides.filter(s => ["ibse", "tripyramid", "sample", "youth-coverage", "youth-ibse", "youth-factors"].includes(s.type) ||
    (s.type === "sections" && s.participation));
  // La pirámide ya da la población del Padrón 2025 (total, 65 y 80 o más) y la lámina del Monitor,
  // sus resultados: no se repiten como tarjetas del Perfil, aunque lleven otros comparadores.
  // Los activos validados también tienen su lámina.
  const monitor = participation.some(s => s.type === "ibse");
  const assets = assetsSlide("Atarfe", state.assets);
  // Cifras de la comparación territorial y de mujeres y hombres: el mismo valor y periodo con otro rótulo.
  const panel = figuresOf(opening).filter(f => f.numeric !== undefined);
  const value = (r: ProfileResult) => r.chartValue ?? parseSpanishNumber(r.value);
  const shownElsewhere = (r: ProfileResult) =>
    (/^poblaci[oó]n( total)?$/i.test(r.title.trim()) && r.period.includes("2025") && value(r) === ATARFE_POPULATION_2025.populationTotal) ||
    (/\b(65|80) (a[nñ]os )?o m[aá]s\b/i.test(r.title) && r.period.includes("2025")) ||
    (monitor && (/bienestar socioemocional/i.test(r.topic ?? "") || /\bIBSE\b|monitor de bienestar/i.test(r.title + " " + r.source))) ||
    (assets.length > 0 && /localiza salud/i.test(r.title + " " + r.source)) ||
    panel.some(f => f.period === r.period && value(r) !== undefined && Math.abs(f.numeric! - value(r)!) < 0.051 && f.unit.trim().charAt(0) === r.unit.trim().charAt(0));
  return [
    ...opening,
    ...liveEvidence(profile, "atarfe", "Atarfe", opening, figuresOf([...opening, ...participation]), shownElsewhere),
    ...participation,
    ...assets,
    ...profileSynthesis(profile, "atarfe"),
    pendingDecisionsSlide(profile, state, approvedSessionDate),
  ];
}
