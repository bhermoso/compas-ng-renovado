/**
 * Presentación del Grupo Motor según el modelo de Zagra para cualquier expediente sin guion
 * propio (decisión del responsable, 18/12/2026: Zagra es el modelo al que se adaptan todos).
 *
 * Misma secuencia que Zagra y Atarfe, con lo que el expediente tenga: portada, «Hoy no partimos
 * de cero», recorrido a partir de los hitos registrados (fecha, título, lugar y nota tal como
 * constan), pirámide del Padrón si COMPÁS la conserva, las diapositivas del Perfil vigente que
 * COMPÁS ya compone, resultados del Perfil sin repeticiones, participación, activos validados de
 * Localiza Salud, conclusiones y recomendaciones elegidas y lo que la sesión tiene que decidir.
 * No inventa fecha de sesión ni texto: lo que falta en el expediente no aparece.
 */
import { parseSpanishNumber, type Slide } from "./processPresentation";
import type { ExternalHealthProfile, ProfileResult } from "../../domain/health-profile/ExternalHealthProfile";
import type { ProcessMilestone } from "../../domain/process/ProcessMilestone";
import { sortMilestones } from "../../domain/process/ProcessMilestone";
import {
  assetsSlide, figuresOf, shownInPanel, liveEvidence, participationSlide, pendingDecisionsSlide, proposalSlides, profileCard, profileSynthesis, shortDate, story,
  type MeetingDecisionState, type StoryCard,
} from "./meetingPresentation";
import { ATARFE_POPULATION_2025 } from "../../../fixtures/population/atarfe-population-2025";
import { FUENTE_VAQUEROS_POPULATION_2025 } from "../../../fixtures/population/fuente-vaqueros-population-2025";

export const GENERIC_MEETING_LABEL = "Grupo Motor · fecha por fijar · Del Perfil al Plan de Acción";

/** Padrón 2025 que COMPÁS conserva, por código INE. */
const POPULATION_2025: Record<string, typeof ATARFE_POPULATION_2025> = {
  "18022": ATARFE_POPULATION_2025,
  "18079": FUENTE_VAQUEROS_POPULATION_2025,
};

function planCard(state: MeetingDecisionState): StoryCard {
  const d = state.groupMotorDecision;
  if (state.validatedPlans) return { label: "Plan de Acción", headline: "Plan validado", detail: "Versión validada en el expediente." };
  if (d?.stale) return { label: "Próxima sesión", headline: "Plan de Acción", detail: `Decisión del ${shortDate(d.decidedAt)} sobre otra revisión del Perfil: confirmarla o cambiarla y acordar el Plan.` };
  if (d) return { label: "Próxima sesión", headline: "Plan de Acción", detail: `Decisión del Grupo Motor del ${shortDate(d.decidedAt)} vigente: acordar objetivos e indicadores.` };
  return { label: "Próxima sesión", headline: "Plan de Acción", detail: "Registrar la decisión del Grupo Motor y acordar el Plan." };
}

/** Recorrido a partir de los hitos registrados, de cuatro en cuatro. */
function milestoneStories(milestones: readonly ProcessMilestone[], municipality: string): Slide[] {
  const ordered = sortMilestones([...milestones]);
  if (!ordered.length) return [];
  const years = [...new Set([ordered[0].date.slice(0, 4), ordered.at(-1)!.date.slice(0, 4)])].join("–");
  const pages: Slide[] = [];
  for (let i = 0; i < ordered.length; i += 4) {
    const chunk = ordered.slice(i, i + 4);
    pages.push(story(`Recorrido · ${years}`, ordered.length > 4 ? `Hitos del proceso · ${i / 4 + 1}` : "Hitos del proceso",
      chunk.map(m => ({ label: shortDate(m.date), headline: m.title,
        detail: [m.place, m.note].filter(Boolean).join(". ").replace(/\.?$/, ".") })),
      `Expediente de ${municipality} · hitos del proceso`, undefined, "flow"));
  }
  return pages;
}

export function genericMeetingSlides(slides: Slide[], profile?: ExternalHealthProfile, approvedSessionDate?: string,
  state: MeetingDecisionState = {}, milestones: readonly ProcessMilestone[] = [], ineCode?: string): Slide[] {
  const cover = slides.find(slide => slide.type === "cover");
  if (!cover) return [];
  const name = cover.municipality;
  const municipalityId = profile?.municipalityId;
  const of = <T extends Slide["type"]>(type: T) => slides.filter((s): s is Extract<Slide, { type: T }> => s.type === type);
  const population = ineCode ? POPULATION_2025[ineCode] : undefined;
  const pyramid: Slide[] = population?.ageSexMatrix ? [{ type: "zagra-pyramid", municipality: name, year: 2025, rows: population.ageSexMatrix,
    source: population.source }] : [];
  const participation: Slide[] = slides.filter(s => ["ibse", "tripyramid", "sample", "youth-coverage", "youth-ibse", "youth-factors"].includes(s.type) ||
    (s.type === "sections" && s.participation));
  const monitor = participation.find((s): s is Extract<Slide, { type: "ibse" }> => s.type === "ibse");
  const cards: StoryCard[] = [
    ...(of("figures").length ? [{ label: "Informe", headline: "Diagnóstico", detail: "Informe sobre la situación de salud del expediente." }] : []),
    ...(monitor ? [{ label: "Escucha", headline: "Bienestar socioemocional", detail: `Monitor de bienestar socioemocional: ${monitor.n.toLocaleString("es-ES")} respuestas.` }] : []),
    profileCard(profile, approvedSessionDate, cover.validatedAt),
    planCard(state),
  ];
  const opening: Slide[] = [
    { ...cover, meetingLabel: GENERIC_MEETING_LABEL },
    story("Proceso local de salud", "Hoy no partimos de cero", cards, `Expediente de ${name} · recorrido de planificación`, undefined, "flow"),
    ...milestoneStories(milestones, name),
    ...pyramid,
    ...of("comparison"),
    ...of("pairs"),
    ...of("sections").filter(s => !s.participation),
    ...of("figures"),
  ];
  const assets = assetsSlide(name, state.assets, state.resourceCount);
  const panel = figuresOf(opening);
  const value = (r: ProfileResult) => r.chartValue ?? parseSpanishNumber(r.value);
  // La pirámide, la lámina del Monitor y la de activos ya dan esas cifras; no se repiten.
  const shownElsewhere = (r: ProfileResult) =>
    (!!population && /^poblaci[oó]n( total)?$/i.test(r.title.trim()) && r.period.includes("2025") && value(r) === population.populationTotal) ||
    (!!population && /\b(65|80) (a[nñ]os )?o m[aá]s\b/i.test(r.title) && r.period.includes("2025")) ||
    (!!monitor && (/bienestar socioemocional/i.test(r.topic ?? "") || /\bIBSE\b|monitor de bienestar/i.test(r.title + " " + r.source))) ||
    (assets.length > 0 && /localiza salud/i.test(r.title + " " + r.source)) ||
    shownInPanel(panel, r);
  return [
    ...opening,
    ...(municipalityId ? liveEvidence(profile, municipalityId, name, opening, figuresOf([...opening, ...participation]), shownElsewhere) : []),
    ...participation,
    ...(municipalityId ? participationSlide(profile, municipalityId) : []),
    ...assets,
    ...(municipalityId ? profileSynthesis(profile, municipalityId) : []),
    ...proposalSlides(name, state),
    pendingDecisionsSlide(profile, state, approvedSessionDate, name),
  ];
}
