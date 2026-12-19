/**
 * Presentaciones del Grupo Motor disponibles según el modelo de Zagra.
 * Un expediente sin guion propio sigue con la presentación que COMPÁS compone.
 */
import type { Slide } from "./processPresentation";
import type { ExternalHealthProfile } from "../../domain/health-profile/ExternalHealthProfile";
import type { MeetingDecisionState } from "./meetingPresentation";
import { zagraMeetingSlides } from "./zagraMeetingPresentation";
import { atarfeMeetingSlides } from "./atarfeMeetingPresentation";
import { genericMeetingSlides } from "./genericMeetingPresentation";
import { withPublishedComparators } from "./presentationComparators";

export interface MeetingPresentation {
  slides: Slide[];
  /** «Presentación del Grupo Motor · <sesión>» */
  session: string;
  /** Resumen de la sección Presentación en Proceso. */
  summary: string;
  /** Qué contiene, en una línea. */
  contents: string;
  /** Hay un Plan de Acción aprobado al final del guion. */
  planApproved: boolean;
}

export function meetingPresentation(slides: Slide[], ownProfile?: ExternalHealthProfile, approvedSessionDate?: string,
  state: MeetingDecisionState = {}): MeetingPresentation | undefined {
  // Comparativas de la provincia y Andalucía publicadas por la fuente, cuando el expediente las tiene.
  const profile = withPublishedComparators(ownProfile, state.territorialStatistics);
  const zagra = zagraMeetingSlides(slides, profile, approvedSessionDate);
  if (zagra.length) return { slides: zagra, session: "17 de diciembre", summary: "Grupo Motor · 17 de diciembre · síntesis y acuerdos",
    contents: "Recorrido, resultados del Perfil, epidemiología con periodos y fuentes, participación, activos y Plan de acción aprobado.", planApproved: true };
  const atarfe = atarfeMeetingSlides(slides, profile, approvedSessionDate, state);
  if (atarfe.length) return { slides: atarfe, session: "fecha por fijar", summary: "Grupo Motor · fecha por fijar · del Perfil al Plan",
    contents: "Recorrido, población, resultados del Perfil, epidemiología, bienestar socioemocional, activos y lo que la sesión tiene que decidir.", planApproved: false };
  // Resto de expedientes: el guion común del modelo con lo que cada uno tenga.
  const generic = genericMeetingSlides(slides, profile, approvedSessionDate, state, state.milestones, state.ineCode);
  if (generic.length) return { slides: generic, session: "fecha por fijar", summary: "Grupo Motor · fecha por fijar · del Perfil al Plan",
    contents: "Recorrido, resultados del Perfil, participación, activos y lo que la sesión tiene que decidir, con los datos del expediente.", planApproved: false };
  return undefined;
}
