/** Fases del ciclo de planificación local en salud, comunes a la portada y a la presentación de Proceso. */
export type PlanningCycleTarget = "repositorio" | "psl" | "priorizacion" | "plan" | "plan-local" | "agenda" | "evaluacion";

export interface PlanningCycleStep {
  n: string;
  verb: string;
  desc: string;
  target: PlanningCycleTarget;
}

export const PLANNING_CYCLE_STEPS: readonly PlanningCycleStep[] = [
  { n: "01", verb: "Diagnosticar", desc: "Integra y analiza el Informe de Salud, datos territoriales, estudios y activos con sus fuentes.", target: "repositorio" },
  { n: "02", verb: "Perfil local de salud", desc: "Incorpora, revisa y actualiza el Perfil; registra sus conclusiones, recomendaciones y validación.", target: "psl" },
  { n: "03", verb: "Priorizar", desc: "Contrasta recomendaciones y participación ciudadana. Registra las líneas acordadas por el Grupo Motor.", target: "priorizacion" },
  { n: "04", verb: "Planificar", desc: "Plan de Acción y cuadro de mando con objetivos e indicadores del repertorio estratégico y sus fuentes.", target: "plan" },
  { n: "05", verb: "Implantar", desc: "Agenda de actuaciones, recursos, responsables, calendario y seguimiento.", target: "agenda" },
  { n: "06", verb: "Evaluar", desc: "Mide los indicadores, valora los objetivos y documenta evaluaciones y propuestas de mejora.", target: "evaluacion" },
];

export const PLANNING_CYCLE_PLAN = { title: "Plan Local de Salud", desc: "integra el Perfil de Salud Local, el Plan de Acción con su cuadro de mando integral y la gobernanza, participación y evaluación" } as const;
