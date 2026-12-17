/** Fases del ciclo de planificación local en salud, comunes a la portada y a la presentación de Proceso. */
export type PlanningCycleTarget = "repositorio" | "psl" | "priorizacion" | "plan" | "plan-local" | "agenda" | "evaluacion";

export interface PlanningCycleStep {
  n: string;
  verb: string;
  desc: string;
  target: PlanningCycleTarget;
}

export const PLANNING_CYCLE_STEPS: readonly PlanningCycleStep[] = [
  { n: "01", verb: "Diagnosticar", desc: "Informe de salud, estudios y activos, organizados y analizados.", target: "repositorio" },
  { n: "02", verb: "Perfilar", desc: "Perfil hecho fuera de COMPÁS, incorporado y revisado por el equipo.", target: "psl" },
  { n: "03", verb: "Priorizar", desc: "Selección técnica y participativa de las áreas de actuación.", target: "priorizacion" },
  { n: "04", verb: "Planificar", desc: "Líneas estratégicas, objetivos e indicadores trazados al diagnóstico.", target: "plan" },
  { n: "05", verb: "Implantar", desc: "Actuaciones por entorno con responsable, plazo y recurso.", target: "agenda" },
  { n: "06", verb: "Evaluar", desc: "Cumplimiento, resultados y recomendaciones para el ciclo siguiente.", target: "evaluacion" },
];

export const PLANNING_CYCLE_PLAN = { title: "Plan Local de Salud", desc: "integra el Perfil de Salud Local, el Plan de Acción con su cuadro de mando integral y la gobernanza, participación y evaluación" } as const;
