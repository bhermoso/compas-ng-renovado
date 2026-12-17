import type { ProcessMilestone } from "../../domain/process/ProcessMilestone";

export type ConfirmedProcessMilestone = Omit<ProcessMilestone, "createdAt" | "createdBy">;

/** Acuerdos expresamente confirmados el 17/12/2026. La fecha de octubre
 * consta también en el recorrido documental de Zagra. Son hitos, no
 * sustitutos del acta ni de los registros formales de aprobación. */
export const ZAGRA_CONFIRMED_MILESTONES: readonly ConfirmedProcessMilestone[] = [
  { id: "zagra-2026-10-28-priorizacion", kind: "priorizacion", date: "2026-10-28",
    title: "Validación de la priorización por el Grupo Motor",
    note: "Acuerdo sobre envejecimiento saludable y bienestar emocional y salud mental. Fecha documentada en el recorrido RELAS de Zagra." },
  { id: "zagra-2026-12-17-perfil", kind: "perfil", date: "2026-12-17",
    title: "Aprobación del Perfil de salud local",
    note: "Grupo Motor de Zagra. Revisión 0.11.0 aprobada. Acta de la sesión pendiente de incorporar." },
  { id: "zagra-2026-12-17-plan", kind: "plan", date: "2026-12-17",
    title: "Aprobación del Plan de acción",
    note: "Decisión soberana del Grupo Motor de Zagra: dos líneas, cuatro objetivos generales y ocho específicos. No se realizará Zagra elige. Acta de la sesión pendiente de incorporar." },
];

function isAlreadyRecorded(existing: ProcessMilestone, confirmed: ConfirmedProcessMilestone): boolean {
  if (existing.id === confirmed.id) return true;
  if (existing.kind !== confirmed.kind || existing.date !== confirmed.date) return false;
  const title = existing.title.toLocaleLowerCase("es");
  return !/técnic|tecnic/.test(title) && /aprob|validaci|acuerdo|adopci/.test(title);
}

/** No modifica otros municipios ni duplica acuerdos previamente registrados. */
export function pendingZagraConfirmedMilestones(municipalityId: string, milestones: readonly ProcessMilestone[]): ConfirmedProcessMilestone[] {
  return municipalityId === "zagra"
    ? ZAGRA_CONFIRMED_MILESTONES.filter(confirmed => !milestones.some(existing => isAlreadyRecorded(existing, confirmed)))
    : [];
}
