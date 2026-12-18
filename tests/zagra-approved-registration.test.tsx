import { ZAGRA_STRATEGIC_OBJECTIVE } from "../src/domain/action-plan-catalog/ZagraApprovedPlanDefinition";
import { withZagraStrategicObjective } from "../src/domain/action-plan-catalog/ZagraApprovedPlan";
import { readPlanStrategicObjective } from "../src/application/health-plan/planStructure";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ZAGRA_APPROVED_MODULES, validateZagraApprovedPlan, isZagraApprovedPlan, zagraApprovedRows, zagraWorksheetContext } from "../src/domain/action-plan-catalog/ZagraApprovedPlan";
import { ZAGRA_PROPOSAL_BLOCKS } from "../src/domain/action-plan-catalog/ZagraApprovedPlanDefinition";
import { acceptPreselectedChoices, evaluationChoiceOptions } from "../src/domain/action-plan-catalog/evaluationChoices";
import { ZagraPlanRegistration } from "../src/ui/components/ZagraPlanRegistration";
import { readPlanStructure } from "../src/application/health-plan/planStructure";

const frameworks = Object.fromEntries(ZAGRA_APPROVED_MODULES.map(m => [m.id, acceptPreselectedChoices(m.generalObjectives.flatMap(g=>g.specificObjectives.map(s=>evaluationChoiceOptions(m,s))), undefined)]));
const date = "2026-12-17T15:00:00Z";
describe("registro del acuerdo de Zagra",()=>{
  it("conserva exactamente las dos líneas, cuatro generales y ocho parejas literales",()=>{
    expect(ZAGRA_APPROVED_MODULES).toHaveLength(2);
    expect(ZAGRA_APPROVED_MODULES.flatMap(m=>m.generalObjectives).map(g=>g.title)).toEqual(ZAGRA_PROPOSAL_BLOCKS.map(b=>b.generalObjective));
    expect(zagraApprovedRows.map(r=>r.specific.title)).toEqual(ZAGRA_PROPOSAL_BLOCKS.flatMap(b=>b.objectives.map(o=>o.title)));
    expect(zagraApprovedRows.map(r=>r.specific.indicator.title)).toEqual(ZAGRA_PROPOSAL_BLOCKS.flatMap(b=>b.objectives.map(o=>o.indicator.title)));
    expect(zagraApprovedRows.every(r=>r.specific.indicator.provenance?.repertoire && r.specific.provenance?.repertoire)).toBe(true);
    expect(new Set(zagraApprovedRows.map(r=>zagraWorksheetContext(r).indicatorCode)).size).toBe(8);
    const doc=validateZagraApprovedPlan("decision", "Blas", date, frameworks);
    expect(doc.status).toBe("validated");
    expect(doc.traceabilityLinks).toHaveLength(8);
    expect(doc.lineEvaluationFrameworks).toHaveLength(2);
    expect(doc.evaluationFramework?.evaluationQuestions).toHaveLength(8);
    expect(isZagraApprovedPlan(doc,"decision")).toBe(true);
    expect(isZagraApprovedPlan(doc,"anterior")).toBe(false);
    expect(isZagraApprovedPlan({...doc,traceabilityLinks:doc.traceabilityLinks?.slice(1)},"decision")).toBe(false);
    const lines = readPlanStructure(doc);
    expect(lines).toHaveLength(2);
    expect(lines.map(l=>l.generals.length)).toEqual([2,2]);
    expect(lines.flatMap(l=>l.generals.map(g=>g.specifics.length))).toEqual([2,2,2,2]);
    expect(lines.flatMap(l=>l.generals.flatMap(g=>g.specifics)).every(s=>s.indicator && s.references && s.measurement)).toBe(true);
    expect(doc.unaddressedNeeds).toBeUndefined();
    // Objetivo estratégico del Plan (18/12/2026): encabeza el documento, no es una línea y no altera la estructura.
    expect(doc.paragraphs.slice(0,2)).toEqual([{text:"Objetivo estratégico del Plan",heading:true},{text:ZAGRA_STRATEGIC_OBJECTIVE}]);
    expect(readPlanStrategicObjective(doc)).toBe(ZAGRA_STRATEGIC_OBJECTIVE);
    const stored={...doc,paragraphs:doc.paragraphs.slice(3)};
    expect(readPlanStrategicObjective(stored)).toBeUndefined();
    expect(withZagraStrategicObjective(stored).paragraphs).toEqual(doc.paragraphs);
    expect(withZagraStrategicObjective(doc)).toBe(doc);
  });
  it("impide validar sin marco completo y exige decisión vigente",()=>{
    expect(()=>validateZagraApprovedPlan("decision","Blas",date,{})).toThrow(/marco de evaluación/);
    expect(()=>validateZagraApprovedPlan("","Blas",date,frameworks)).toThrow(/decisión vigente/);
  });
  it("ofrece el botón sin validación automática y veintiséis menús revisables",()=>{
    const markup=renderToStaticMarkup(<ZagraPlanRegistration decisionId="decision" authorName="Blas" worksheets={[]} agendaActuations={[]} onValidate={async()=>true} onGoToAgenda={()=>{}}/>);
    expect(markup).toContain("Validar y guardar versión actual");
    expect(markup).toMatch(/<button[^>]*disabled[^>]*>Validar y guardar versión actual/);
    expect(markup.match(/<select/g)).toHaveLength(26);
    expect(markup).toContain("He revisado y acepto");
  });
});
