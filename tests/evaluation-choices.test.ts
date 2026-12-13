import { describe, expect, it } from "vitest";
import { EMOTIONAL_WELLBEING_MODULE } from "../src/domain/action-plan-catalog/ActionPlanCatalog";
import { acceptPreselectedChoices, evaluationChoiceOptions, frameworkFromChoices } from "../src/domain/action-plan-catalog/evaluationChoices";
import { evaluationFrameworkStatus, hasCompleteEvaluationFramework, normaliseEvaluationFramework } from "../src/domain/action-plan-catalog/PlanPreparationDraft";

const specifics = EMOTIONAL_WELLBEING_MODULE.generalObjectives.flatMap(g => g.specificObjectives).slice(0, 2);
const options = specifics.map(s => evaluationChoiceOptions(EMOTIONAL_WELLBEING_MODULE, s));
const codes = options.map(o => o.code);

describe("Marco de evaluación por menús", () => {
  it("las opciones nombran el objetivo y su indicador", () => {
    expect(options[0].questions.some(q => q.includes(options[0].indicatorCode))).toBe(true);
    expect(options[0].questions.length).toBeGreaterThan(1);
  });
  it("está completo solo con las tres elecciones de cada objetivo incluido y un responsable", () => {
    const pick = (o: typeof options[number]) => ({ question: o.questions[0], moment: o.moments[0], baseline: o.baselines[0] });
    const half = frameworkFromChoices(options, { [codes[0]]: pick(options[0]) }, "Coordinación del Grupo Motor");
    expect(evaluationFrameworkStatus(half, codes)).toMatchObject({ state: "incomplete", missing: ["elecciones de 1 objetivo"] });
    const all = frameworkFromChoices(options, { [codes[0]]: pick(options[0]), [codes[1]]: pick(options[1]) }, "");
    expect(evaluationFrameworkStatus(all, codes).missing).toEqual(["responsable de evaluación"]);
    const done = frameworkFromChoices(options, { [codes[0]]: pick(options[0]), [codes[1]]: pick(options[1]) }, "Coordinación del Grupo Motor")!;
    expect(hasCompleteEvaluationFramework(done, codes)).toBe(true);
    expect(done.evaluationQuestions).toHaveLength(2);
    expect(done.baselineNote.split("\n")).toHaveLength(2);
    // Un objetivo incluido después deja el marco incompleto.
    expect(evaluationFrameworkStatus(done, [...codes, "OTRO"]).state).toBe("incomplete");
    // La normalización conserva las elecciones.
    expect(normaliseEvaluationFramework(done)?.objectiveChoices).toEqual(done.objectiveChoices);
  });
  it("un marco antiguo en texto libre ya no cuenta y se conserva al pasar a los menús (13/12/2026)", () => {
    const legacy = { evaluationQuestions: ["¿P?"], evaluationMoments: ["2030"], evaluationResponsible: "R", baselineNote: "N" };
    expect(evaluationFrameworkStatus(legacy, codes).state).toBe("incomplete");
    const accepted = acceptPreselectedChoices(options, legacy)!;
    expect(evaluationFrameworkStatus(accepted, codes).state).toBe("complete");
    expect(accepted.previousNarrative?.evaluationQuestions).toEqual(["¿P?"]);
    expect(normaliseEvaluationFramework(accepted)?.previousNarrative?.evaluationResponsible).toBe("R");
  });
});
