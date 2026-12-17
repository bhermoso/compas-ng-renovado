import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { ZAGRA_APPROVED_MODULES, validateZagraApprovedPlan, zagraApprovedRows, zagraWorksheetContext } from "../src/domain/action-plan-catalog/ZagraApprovedPlan";
import { acceptPreselectedChoices, evaluationChoiceOptions } from "../src/domain/action-plan-catalog/evaluationChoices";
import { createIndicatorWorksheet } from "../src/domain/action-plan-catalog/IndicatorWorksheet";
import { createEvaluationRound } from "../src/application/evaluation/planEvaluationIndicators";
import { buildCompactDashboard } from "../src/application/evaluation/compactDashboard";
import { CompactDashboard } from "../src/ui/components/CompactDashboard";

const frameworks = Object.fromEntries(ZAGRA_APPROVED_MODULES.map(m => [m.id, acceptPreselectedChoices(m.generalObjectives.flatMap(g => g.specificObjectives.map(s => evaluationChoiceOptions(m,s))), undefined)]));
const plan = validateZagraApprovedPlan("decision","Blas","2026-12-17T17:00:00Z",frameworks);
const date = "2028-12-31";
describe("Cuadro de mando compacto",()=>{
  it("incluye los ocho indicadores originales, sin asignar ceros ni resultados ficticios",()=>{
    const dashboard = buildCompactDashboard(plan,[],[],date);
    expect(dashboard.rows.map(r=>r.indicator)).toEqual(zagraApprovedRows.map(r=>r.specific.indicator.title));
    expect(dashboard.rows.every(r=>r.baseline==="—"&&r.latest==="—"&&r.change==="—"&&r.state==="Sin medición comparable"&&!r.status)).toBe(true);
    const html = renderToStaticMarkup(<CompactDashboard plan={plan} municipalityName="Zagra"/>);
    expect(html.match(/class="compact-cmi__row"/g)).toHaveLength(8);
    expect(html.match(/class="compact-cmi__line"/g)).toHaveLength(2);
    expect(html).not.toContain("Siguiente");
  });
  it("utiliza únicamente la versión correcta de la ficha y el estado de una evaluación validada",()=>{
    const context = zagraWorksheetContext(zagraApprovedRows[0]);
    const sheet = createIndicatorWorksheet(context);
    sheet.baselineValues=[{series:"Total",value:20,period:"2027",source:"Registro"}];
    sheet.consolidations=[{id:"closed",period:"2028",receivedAt:"2028-12-01",receivedBy:"Equipo",values:{},status:"reviewed",closedAt:"2028-12-01",measuredValues:[{series:"Total",value:15,period:"2028",source:"Registro"}]} as typeof sheet.consolidations[number]];
    const round=createEvaluationRound({id:"r",municipalityId:"zagra",moment:"intermediate",label:"Evaluación 2028",cutoffDate:date,responsible:"Equipo",plan,now:date});
    round.assessments[0]={...round.assessments[0],comparable:true,status:"progress"};
    const draft=buildCompactDashboard(plan,[sheet],[round],date).rows[0];
    expect(draft.baseline).toContain("20 %");
    expect(draft.latest).toContain("15 %");
    expect(draft.change).toBe("—");
    expect(draft.status).toBeUndefined();
    const validated=buildCompactDashboard(plan,[sheet],[{...round,status:"validated"}],date).rows[0];
    expect(validated.change).toBe("-5 pp");
    expect(validated.status).toBe("progress");
    const wrong=buildCompactDashboard(plan,[{...sheet,context:{...context,moduleVersion:"anterior"}}],[],date).rows[0];
    expect(wrong.baseline).toBe("—");
  });
});
