import { describe, expect, it } from "vitest";
import { getEligibleActionPlanModules, HEALTHY_HABITS_MODULE } from "../src/domain/action-plan-catalog";
import { createDeliberativePrioritySelection } from "../src/domain/deliberative-prioritisation";
import { createPlanConsultation, planConsultationDictionary } from "../src/application/action-plan/planConsultation";
import { repertoireEntry } from "../src/domain/strategy/StrategicRepertoire";
import { LECTURA_COMPLEJA } from "./strategic-scenario-fixtures";

describe("Línea de hábitos saludables", () => {
  it("conserva los textos fuente y enlaza cada específico con una ficha de medida", () => {
    const module = HEALTHY_HABITS_MODULE;
    const generals = module.generalObjectives;
    expect(generals.map(general => general.thematicBlockName)).toEqual(["Alimentación", "Actividad física", "Sueño y descanso"]);
    expect(module.strategicObjectiveProvenance?.originLevel).toBe("línea estratégica");
    expect(module.strategicObjective).toBe(repertoireEntry(module.strategicObjectiveProvenance!.repertoire!)?.text);
    for (const general of generals) {
      expect(general.title).toBe(repertoireEntry(general.provenance!.repertoire!)?.text);
      expect(general.specificObjectives).toHaveLength(2);
      for (const specific of general.specificObjectives) {
        expect(specific.title).toBe(repertoireEntry(specific.provenance!.repertoire!)?.text);
        const { indicator } = specific;
        expect(indicator.title).toBe(repertoireEntry(indicator.provenance!.repertoire!)?.text);
        expect(indicator.provenance?.documents?.some(document => document.startsWith("eas-2023-"))).toBe(true);
        expect(indicator.measureReference?.calculation).toBeTruthy();
      }
    }
  });

  it("está disponible cuando se adopta y el diccionario permite elegir solo objetivos", () => {
    const module = HEALTHY_HABITS_MODULE;
    const result = createDeliberativePrioritySelection({
      lectura: LECTURA_COMPLEJA, selectedScenarioIds: [],
      deliberationRationale: "Decisión sintética.", citizenInfluenceStatement: "Sin priorización ciudadana en la prueba.",
      decidedBy: "Grupo Motor de prueba",
      ownPriorities: [{ title: "Hábitos saludables", origin: "group-motor-deliberation", citizenTopicIds: [],
        catalogModuleIds: [module.id], rationale: "Actualizar los hábitos en el ejercicio de prueba." }],
      adoptedModuleIds: [module.id], modality: "grupo-motor",
    });
    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error("No se pudo preparar la priorización de prueba.");
    expect(getEligibleActionPlanModules(LECTURA_COMPLEJA, result.selection).map(item => item.module.id)).toEqual([module.id]);
    const codes = module.generalObjectives.flatMap(general => general.specificObjectives.map(item => item.code));
    const survey = createPlanConsultation("loja", "prueba", module, codes);
    expect(survey.groups).toHaveLength(3);
    expect(survey.options).toHaveLength(6);
    const dictionary = planConsultationDictionary(survey);
    for (const item of module.generalObjectives.flatMap(general => general.specificObjectives)) {
      expect(dictionary).toContain(item.title);
      expect(dictionary).not.toContain(item.indicator.title);
    }
  });
});
