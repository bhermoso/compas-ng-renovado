import type { ExternalHealthProfile } from "../../domain/health-profile/ExternalHealthProfile";
import type { MunicipalityWorkspace } from "../../domain/workspace";
import { pendingProposals } from "../health-profile/profileChoices";

export interface ProcessMeeting {
  phase: string;
  progress: string;
  work: string[];
  agreement: string;
}

/** Guion de trabajo a partir del estado registrado. La reunión y sus acuerdos los fija el equipo. */
export function buildProcessMeeting(workspace: MunicipalityWorkspace, profile?: ExternalHealthProfile): ProcessMeeting {
  if (!profile) return {
    phase: "Diagnóstico",
    progress: workspace.healthReport ? "El expediente tiene un Informe de Salud incorporado." : "El expediente aún no tiene un Informe de Salud incorporado.",
    work: ["Compartir las fuentes disponibles y señalar las lagunas prioritarias.", "Acordar qué materiales faltan para preparar el Perfil de Salud Local."],
    agreement: "Repartir la recogida de materiales y fijar una fecha de revisión.",
  };
  if (profile.status !== "validated") {
    const pending = pendingProposals(profile);
    const listed = pending.slice(0, 8).join(", ");
    return {
      phase: "Perfil de Salud Local",
      progress: "La revisión vigente del Perfil está en revisión.",
      work: [
        "Contrastar las conclusiones y recomendaciones con las fuentes del expediente.",
        pending.length
          ? `Resolver las propuestas pendientes (${pending.length}): ${listed}${pending.length > 8 ? " y las restantes en el Perfil" : ""}.`
          : "Revisar las elecciones registradas y acordar si la revisión está lista para validación técnica.",
      ],
      agreement: "Dejar por escrito qué cambios se aceptan y qué queda por contrastar antes de validar.",
    };
  }
  const decision = workspace.deliberativePrioritySelection;
  const adopted = decision?.municipalityId === profile.municipalityId && decision.sourcePSLId === profile.id
    ? decision.adoptedModuleIds?.length ?? 0 : 0;
  if (!adopted) return {
    phase: "Priorización",
    progress: "El Perfil vigente está validado. No constan líneas adoptadas por el Grupo Motor para esta revisión.",
    work: ["Compartir los hallazgos del Perfil y las aportaciones de participación que consten en el expediente.", "Deliberar qué líneas se van a adoptar y registrar su justificación."],
    agreement: "Dejar constancia de las líneas adoptadas, las que se aplazan y cómo se tomó la decisión.",
  };
  const plan = (workspace.validatedActionPlans ?? []).filter(candidate =>
    candidate.municipalityId === profile.municipalityId && candidate.status === "validated" &&
    candidate.prioritySelectionId === decision?.id
  ).reduce<(NonNullable<MunicipalityWorkspace["validatedActionPlans"]>)[number] | undefined>(
    (latest, candidate) => !latest || candidate.generatedAt > latest.generatedAt ? candidate : latest, undefined,
  );
  if (!plan) return {
    phase: "Plan de Acción",
    progress: `El Grupo Motor ha adoptado ${adopted} ${adopted === 1 ? "línea" : "líneas"}. Falta validar el Plan para esa decisión.`,
    work: ["Revisar los objetivos y los indicadores de las líneas adoptadas.", "Acordar las fuentes y el calendario de evaluación antes de validar el Plan."],
    agreement: "Registrar las correcciones y quién prepara la versión para validación.",
  };
  const evaluation = (workspace.evaluationRounds ?? []).find(round =>
    round.municipalityId === profile.municipalityId && round.planGeneratedAt === plan.generatedAt && round.status === "draft"
  );
  if (evaluation) return {
    phase: "Evaluación",
    progress: `Está abierta la ronda «${evaluation.label}» para el Plan validado.`,
    work: ["Contrastar las mediciones y sus fuentes con el corte registrado para la ronda.", "Revisar los juicios por objetivo y las propuestas de mejora que se someten a validación."],
    agreement: "Dejar constancia de los juicios acordados, las comprobaciones pendientes y quién las asume.",
  };
  return {
    phase: "Implantación y seguimiento",
    progress: "El expediente cuenta con un Plan de Acción validado para la decisión vigente.",
    work: ["Revisar la agenda de actuaciones, sus responsables y el estado de ejecución.", "Acordar los próximos plazos y cómo quedará acreditado el seguimiento de cada actuación."],
    agreement: "Cerrar las actuaciones de la próxima etapa con responsable, fecha y evidencia de seguimiento.",
  };
}
