/** Fases del ciclo de planificación local en salud, comunes a la portada y a la presentación de Proceso. */
export type PlanningCycleTarget = "repositorio" | "psl" | "priorizacion" | "plan" | "plan-local" | "agenda" | "evaluacion";

export interface PlanningCycleStep {
  n: string;
  verb: string;
  desc: string;
  target: PlanningCycleTarget;
}

export const PLANNING_CYCLE_STEPS: readonly PlanningCycleStep[] = [
  { n: "01", verb: "Informe sobre la situación de salud", desc: "Integra y analiza el Informe de Salud, datos territoriales, estudios y activos con sus fuentes.", target: "repositorio" },
  { n: "02", verb: "Perfil de salud local", desc: "Incorpora, revisa y actualiza el Perfil; registra sus conclusiones, recomendaciones y validación.", target: "psl" },
  { n: "03", verb: "Priorización", desc: "Contrasta las recomendaciones y, cuando proceda, la participación ciudadana. Registra las líneas acordadas por el Grupo Motor.", target: "priorizacion" },
  { n: "04", verb: "Plan de acción", desc: "Plan de Acción y cuadro de mando con objetivos e indicadores del repertorio estratégico y sus fuentes.", target: "plan" },
  { n: "05", verb: "Implantación", desc: "Agenda de actuaciones, recursos, responsables, calendario y seguimiento.", target: "agenda" },
  { n: "06", verb: "Evaluación", desc: "Mide los indicadores, valora los objetivos y documenta evaluaciones y propuestas de mejora.", target: "evaluacion" },
];

export const PLANNING_CYCLE_PLAN = { title: "Plan Local de Salud", desc: "integra el Perfil de Salud Local, el Plan de Acción con su cuadro de mando integral y la gobernanza, participación y evaluación" } as const;
