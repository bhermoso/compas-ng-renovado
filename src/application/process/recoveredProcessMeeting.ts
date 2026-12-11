import { isStoredProcessPresentation } from "../../domain/process/ProcessPresentationPackage";
import type { MunicipalityWorkspace } from "../../domain/workspace";
import type { ProcessMeeting } from "./processMeeting";

const ZAGRA_HISTORY = ["Qué se priorizó el 28 de octubre de 2026"];
const ZAGRA_OBJECTIVES = [
  "Bienestar emocional y salud mental · propuesta",
  "Bienestar emocional · segundo objetivo condicionado",
  "Envejecimiento saludable · propuesta",
  "Envejecimiento · segundo objetivo condicionado",
];
const ALFACAR_HISTORY = [
  "El primer ciclo de acción local en salud",
  "La evaluación del I Plan y el trabajo del II Plan",
  "La priorización temática de 2026",
];

export function recoverProcessMeeting(workspace: MunicipalityWorkspace, activeProfileId?: string) {
  const stored = workspace.processPresentation;
  const { id } = workspace.municipality.identity;
  if (!isStoredProcessPresentation(stored) || stored.municipalityId !== id ||
      stored.profileId === activeProfileId) return;

  const zagra = id === "zagra" && /\b0\.8\.0\b/.test(stored.profileTitle);
  const alfacar = id === "alfacar" && /\b0\.10\.0\b/.test(stored.profileTitle);
  if (!zagra && !alfacar) return;

  const historyTitles = zagra ? ZAGRA_HISTORY : ALFACAR_HISTORY;
  const history = stored.pages.filter(page => historyTitles.includes(page.title));
  if (history.length !== historyTitles.length) return;
  const supportingTitles = zagra ? ZAGRA_OBJECTIVES : ["Qué señalaron las personas que participaron"];
  const supportingPages = stored.pages.filter(page => supportingTitles.includes(page.title));
  const meeting: ProcessMeeting = zagra ? {
    phase: "Deliberación del Grupo Motor",
    progress: "El acuerdo del 28 de octubre incorporó bienestar emocional y salud mental y envejecimiento saludable. La presentación del 17 de diciembre planteaba revisar ese acuerdo.",
    work: [
      "Ratificar o modificar las dos líneas y dejar constancia del motivo.",
      "Deliberar sobre actualizar el mapa de activos (BEM-OE4.1) y promover el ejercicio en mayores de 55 años (ENV-L-OE3.1).",
      "Condicionar BEM-OE4.2 a confirmar el circuito con Atención Primaria y ENV-L-OE2.1 a acordar cómo medir la soledad percibida.",
    ],
    agreement: "Registrar líneas, objetivos elegidos o aplazados y si hace falta ampliar la consulta.",
  } : {
    phase: "Revisión técnica y deliberación del Grupo Motor",
    progress: "El I Plan fue aprobado y evaluado. Hay trabajos preparatorios del II Plan y una consulta temática de 2026 con 241 papeletas completas.",
    work: [
      "Revisar el seguimiento del I Plan y cotejar la documentación del II Plan para aclarar qué llegó a aprobarse.",
      "Contrastar la consulta de 2026, encabezada por bienestar emocional y salud mental, y acordar cómo escuchar a jóvenes, mayores y cuidadores.",
      "Deliberar sobre las prioridades con el Perfil vigente y documentar cómo se tuvo en cuenta la consulta.",
    ],
    agreement: "Registrar las prioridades adoptadas, las preguntas aún abiertas y las comprobaciones necesarias para pasar al Plan.",
  };

  return { profileTitle: stored.profileTitle, history, supportingPages, meeting };
}
