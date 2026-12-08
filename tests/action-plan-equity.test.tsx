import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ACTION_PLAN_CATALOG, getEligibleActionPlanModules, HEALTH_EQUITY_MODULE } from "../src/domain/action-plan-catalog";
import { createDeliberativePrioritySelection } from "../src/domain/deliberative-prioritisation";
import { planConsultationPriorityKey } from "../src/application/action-plan/planConsultation";
import { createMunicipalChoiceConsultation, municipalChoiceDictionary, municipalChoiceIsCurrent, municipalChoiceOffer } from "../src/application/action-plan/municipalChoice";
import { repertoireEntry } from "../src/domain/strategy/StrategicRepertoire";
import { ActionPlanCatalogPanel } from "../src/ui/components/BrowserCanonicalActionPlanPanel";
import { GroupMotorDecisionSummary } from "../src/ui/components/GroupMotorDecisionSummary";
import { PlanDocumentActions } from "../src/ui/components/PlanDocumentActions";
import { LECTURA_COMPLEJA } from "./strategic-scenario-fixtures";

const equity = HEALTH_EQUITY_MODULE;
const scenario = { ...LECTURA_COMPLEJA.escenarios[0], tema: "Brechas de acceso a recursos" };
const lectura = { ...LECTURA_COMPLEJA, escenarios: [scenario] };
const municipality = lectura.municipalityId;
const sessionDate = "2026-12-07";
const now = "2026-12-08T09:00:00.000Z";

function decision(linked: boolean, registeredAt = now) {
  const result = createDeliberativePrioritySelection({
    lectura, selectedScenarioIds: [scenario.id],
    catalogModuleLinks: linked ? [{ scenarioId: scenario.id, moduleId: equity.id }] : [],
    adoptedModuleIds: [equity.id], modality: "grupo-motor",
    deliberationRationale: "Decisión de prueba.",
    citizenInfluenceStatement: "Consulta de prueba.",
    decidedBy: "Grupo Motor de prueba",
    decisionDate: sessionDate, now: registeredAt,
  });
  if (!result.ok) throw new Error(result.violations.join(" · "));
  return result.selection;
}

describe("Equidad en Priorización y Plan de Acción", () => {
  it("usa objetivos e indicadores literales con fichas que conservan las unidades de las fuentes", () => {
    expect(equity.strategicObjective).toBe(repertoireEntry(equity.strategicObjectiveProvenance!.repertoire!)?.text);
    for (const general of equity.generalObjectives) {
      expect(general.title).toBe(repertoireEntry(general.provenance!.repertoire!)?.text);
      for (const specific of general.specificObjectives) {
        expect(specific.title).toBe(repertoireEntry(specific.provenance!.repertoire!)?.text);
        expect(specific.indicator.title).toBe(repertoireEntry(specific.indicator.provenance!.repertoire!)?.text);
        expect(specific.indicator.measureReference?.calculation).toBeTruthy();
      }
    }
    expect(equity.generalObjectives.map(goal => goal.specificObjectives[0].indicator.measureReference?.measureUnit))
      .toEqual(["% de UGC", "% de personas", "Actividades por equipo de atención primaria (EAP)"]);
  });

  it("abre la línea adoptada en el Plan, cite o no una recomendación del Perfil", () => {
    const unlinked = decision(false);
    expect(getEligibleActionPlanModules(lectura, unlinked)).toEqual([{ module: equity, sourceScenarioIds: [] }]);
    expect(renderToStaticMarkup(<GroupMotorDecisionSummary selection={unlinked} lectura={lectura} isStale={false} />))
      .toContain(`<strong>${equity.title}</strong></li>`);

    const selection = decision(true);
    const eligibleModules = getEligibleActionPlanModules(lectura, selection);
    expect(eligibleModules).toEqual([{ module: equity, sourceScenarioIds: [scenario.id] }]);
    const html = renderToStaticMarkup(<ActionPlanCatalogPanel section="lineas" municipalityId={municipality}
      lectura={lectura} selection={selection} eligibleModules={eligibleModules} reviews={[]} worksheets={[]}
      onDraftChange={() => {}} onWorksheetChange={() => {}} onSave={() => []} />);
    expect(html).toContain("Se apoya en:");
    expect(html).toContain(scenario.tema);
    expect(html.match(/data-adoption="adopted"/g)).toHaveLength(1);
    expect(html.match(/data-adoption="consultation"/g)).toHaveLength(4);
  });

  it("una nueva decisión de la misma sesión deja obsoleta la consulta y avisa sobre el Plan validado", () => {
    const registered = decision(true);
    const amended = decision(true, "2026-12-08T09:15:00.000Z");
    expect(amended.decidedAt).toBe(registered.decidedAt);
    expect(amended.id).not.toBe(registered.id);
    const offer = municipalChoiceOffer(ACTION_PLAN_CATALOG, [equity], planConsultationPriorityKey(registered));
    const survey = createMunicipalChoiceConsultation(municipality, offer, now);
    const dictionary = municipalChoiceDictionary(survey);
    expect(dictionary).toContain(equity.generalObjectives[0].specificObjectives[0].title);
    expect(dictionary).not.toContain(equity.generalObjectives[0].specificObjectives[0].indicator.title);
    const updatedOffer = municipalChoiceOffer(ACTION_PLAN_CATALOG, [equity], planConsultationPriorityKey(amended));
    expect(municipalChoiceIsCurrent(survey, municipality, updatedOffer)).toBe(false);

    const html = renderToStaticMarkup(<PlanDocumentActions municipalityId={municipality} active={[]}
      currentPrioritySelectionId={amended.id}
      versions={[{ schemaVersion: 1, municipalityId: municipality, status: "validated", generatedAt: now,
        prioritySelectionId: registered.id, paragraphs: [] }]} />);
    expect(html).toContain("se basó en otra decisión de Priorización");
    expect(html).toContain("Descargar última versión validada");
  });
});

describe("Recomendaciones de apoyo citadas por clave y título", () => {
  it("el resumen de la decisión del Grupo Motor no repite el texto completo", () => {
    const long = { ...scenario, tema: "R1. Bienestar emocional. Tratar el bienestar emocional como asunto del Plan." };
    const longLectura = { ...lectura, escenarios: [long] };
    const html = renderToStaticMarkup(<GroupMotorDecisionSummary selection={decision(true)} lectura={longLectura} isStale={false} />);
    expect(html).toContain("se apoya en: R1. Bienestar emocional");
    expect(html).not.toContain("Tratar el bienestar emocional");
  });
});
