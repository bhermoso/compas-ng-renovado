import type { EvaluationObjectiveChoice, PLSEvaluationFramework } from "../health-plan/LocalHealthPlanDocument";
import type { ActionPlanCatalogModule } from "./ActionPlanCatalog";
import { actionPlanElementCode } from "./ActionPlanNotation";

/**
 * Marco de evaluación por menús de opción única (decisión del responsable,
 * 12/12/2026). Hay un juego de menús por cada objetivo específico incluido en
 * la línea, y nada más: pregunta, momento de medición y línea base. El
 * responsable se elige una vez por línea. Las opciones nombran el objetivo y
 * su indicador, de modo que cada elección responde a un objetivo del Plan.
 */
type Specific = ActionPlanCatalogModule["generalObjectives"][number]["specificObjectives"][number];

export interface EvaluationChoiceOptions {
  code: string;
  objective: string;
  indicatorCode: string;
  indicator: string;
  questions: string[];
  moments: string[];
  baselines: string[];
}

export const EVALUATION_RESPONSIBLES = [
  "Coordinación del Grupo Motor",
  "Equipo técnico municipal de salud",
  "Responsable municipal de la línea",
  "Equipo de Atención Primaria de referencia",
  "Profesional de referencia de la Red Local de Acción en Salud",
  "Comisión de seguimiento y evaluación del Plan Local de Salud",
  "Servicios Sociales Comunitarios",
  "Equipo mixto del Ayuntamiento y el centro de salud",
] as const;

export function evaluationChoiceOptions(module: ActionPlanCatalogModule, specific: Specific, registeredBaseline?: string): EvaluationChoiceOptions {
  const oe = actionPlanElementCode(module, specific.code);
  const ind = actionPlanElementCode(module, specific.indicator.code);
  const instrument = specific.indicator.measureReference?.instrument;
  return {
    code: specific.code,
    objective: `${oe} · ${specific.title}`,
    indicatorCode: ind,
    indicator: `${ind} · ${specific.indicator.title}`,
    questions: [
      // Con el nombre del indicador, no solo su código: cada pregunta se lee distinta (15/12/2026).
      `¿Ha mejorado, se ha mantenido o ha empeorado «${specific.indicator.title}» (${ind}) respecto a su punto de partida?`,
      `¿Ha llegado el objetivo ${oe} a la población a la que se dirige?`,
      `¿Qué diferencias por edad, sexo o zona muestra el indicador ${ind}, si la fuente permite distinguirlas?`,
      `¿Qué ha favorecido o limitado el avance del objetivo ${oe}?`,
    ],
    moments: [
      "Antes de iniciar la implantación",
      "Al cierre de cada año del Plan",
      "Evaluación intermedia",
      "Evaluación final",
      "En la siguiente actualización de la fuente oficial del indicador",
    ],
    baselines: [
      ...(registeredBaseline ? [`Línea base registrada en la ficha: ${registeredBaseline}`] : []),
      "Último valor municipal comparable anterior a la implantación, con su fuente y periodo en la ficha",
      "Primera medición antes de iniciar las actuaciones, guardada en la ficha",
      ...(instrument ? [`Primera edición comparable del instrumento: ${instrument}`] : []),
      "Sin línea base: se acuerda cuándo se obtiene la primera medición",
    ],
  };
}

/** Recalcula las cuatro piezas de texto del marco a partir de las elecciones de los objetivos incluidos. */
export function frameworkFromChoices(
  options: readonly EvaluationChoiceOptions[],
  choices: Record<string, EvaluationObjectiveChoice>,
  responsible: string,
): PLSEvaluationFramework | undefined {
  const active = options.filter(o => choices[o.code]);
  const questions = active.flatMap(o => choices[o.code].question ? [`${o.objective.split(" · ")[0]} · ${choices[o.code].question}`] : []);
  const moments = active.flatMap(o => choices[o.code].moment ? [`${o.objective.split(" · ")[0]} · ${choices[o.code].moment}`] : []);
  const baselines = active.flatMap(o => choices[o.code].baseline ? [`${o.indicatorCode} · ${choices[o.code].baseline}`] : []);
  const kept = Object.fromEntries(Object.entries(choices).filter(([, c]) => c.question || c.moment || c.baseline));
  if (!questions.length && !moments.length && !baselines.length && !responsible && !Object.keys(kept).length) return undefined;
  return {
    evaluationQuestions: questions,
    evaluationMoments: moments,
    evaluationResponsible: responsible,
    baselineNote: baselines.join("\n"),
    objectiveChoices: kept,
  };
}

/**
 * Preselección COMPÁS del marco (12/12/2026): la pregunta del semáforo
 * respecto al punto de partida, medición al cierre de cada año del Plan, la
 * línea base registrada en la ficha si existe o, si no, una primera medición
 * antes de las actuaciones; responsable, la coordinación del Grupo Motor.
 */
export const PRESELECTED_RESPONSIBLE = "Coordinación del Grupo Motor";
export function preselectedChoice(option: EvaluationChoiceOptions): Required<EvaluationObjectiveChoice> {
  return {
    question: option.questions[0],
    moment: "Al cierre de cada año del Plan",
    baseline: option.baselines.find(b => b.startsWith("Línea base registrada")) ??
      option.baselines.find(b => b.startsWith("Primera medición")) ?? option.baselines[0],
  };
}

/** Completa con la preselección lo que falte, sin tocar lo ya elegido. */
export function acceptPreselectedChoices(
  options: readonly EvaluationChoiceOptions[],
  framework: PLSEvaluationFramework | undefined,
): PLSEvaluationFramework | undefined {
  const saved = framework?.objectiveChoices ?? {};
  const choices: Record<string, EvaluationObjectiveChoice> = { ...saved };
  for (const option of options) choices[option.code] = { ...preselectedChoice(option), ...stripEmpty(saved[option.code]) };
  const responsible = framework?.objectiveChoices && framework.evaluationResponsible ? framework.evaluationResponsible : PRESELECTED_RESPONSIBLE;
  return keepPreviousNarrative(frameworkFromChoices(options, choices, responsible), framework);
}

function stripEmpty(choice: EvaluationObjectiveChoice | undefined): EvaluationObjectiveChoice {
  return Object.fromEntries(Object.entries(choice ?? {}).filter(([, v]) => v)) as EvaluationObjectiveChoice;
}

/** Conserva como historial el marco anterior en texto libre al pasar a los menús (13/12/2026). */
export function keepPreviousNarrative(next: PLSEvaluationFramework | undefined, previous: PLSEvaluationFramework | undefined): PLSEvaluationFramework | undefined {
  const narrative = previous?.previousNarrative ?? (previous && !previous.objectiveChoices &&
    (previous.evaluationQuestions.length || previous.evaluationMoments.length || previous.evaluationResponsible || previous.baselineNote)
    ? { evaluationQuestions: previous.evaluationQuestions, evaluationMoments: previous.evaluationMoments, evaluationResponsible: previous.evaluationResponsible, baselineNote: previous.baselineNote }
    : undefined);
  return next && narrative ? { ...next, previousNarrative: narrative } : next;
}
