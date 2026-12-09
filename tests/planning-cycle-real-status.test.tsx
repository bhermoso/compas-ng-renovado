import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { LocalHealthPlanningCycle } from "../src/ui/components/LocalHealthPlanningCycle";

const base = {
  healthReportLoaded: false,
  pslHasEvidence: false,
  pslStatus: "draft" as const,
  pslIsStale: false,
  pslCompiled: false,
  thematicPrioritisationDone: false,
};
const render = (extra: Partial<Parameters<typeof LocalHealthPlanningCycle>[0]> = {}) =>
  renderToStaticMarkup(<LocalHealthPlanningCycle {...base} {...extra} onNavigate={() => {}} />);

describe("Estados trazables del ciclo de planificación", () => {
  it("no presenta el informe ausente como disponible ni como fase completada", () => {
    const html = render();
    expect(html).toContain("Sin informe incorporado");
    expect(html).toContain('aria-valuenow="0"');
  });
  it("solo acredita informe incorporado cuando consta el informe en el expediente", () => {
    const html = render({ healthReportLoaded: true });
    expect(html).toContain("Informe incorporado");
    expect(html).toContain('aria-valuenow="1"');
  });
  it("una selección de prioridades no equivale a un Plan de Acción terminado", () => {
    const html = render({ healthReportLoaded: true, prioritySelectionDone: true });
    expect(html).toContain("Prioridades seleccionadas; pendiente de elaborar el Plan");
    expect(html).toContain('aria-valuenow="1"');
  });
  it("un borrador de planificación indica actividad, no conclusión", () => {
    const html = render({ healthReportLoaded: true, planWorkInProgress: true });
    expect(html).toContain("Existe trabajo de planificación sin validar");
    expect(html).toContain('aria-valuenow="1"');
  });
  it("un Plan de Acción validado suma una fase completada", () => {
    const html = render({ healthReportLoaded: true, validatedPlanPresent: true });
    expect(html).toContain("Plan de Acción validado en el expediente");
    expect(html).toContain('aria-valuenow="2"');
  });
  it("sin Plan de Acción validado, la evaluación queda pendiente y dice por qué", () => {
    const html = render({ prioritySelectionDone: true });
    expect(html).toContain("Requiere un Plan de Acción validado");
    expect(html).not.toContain("aún no implementado");
  });
  it("con Plan validado y sin rondas, no hay evaluaciones registradas", () => {
    const html = render({ prioritySelectionDone: true, validatedPlanPresent: true });
    expect(html).toContain("Sin evaluaciones registradas");
    expect(html).toContain('aria-valuenow="1"');
  });
  it("una ronda en borrador pone la fase en curso; solo la final validada la completa", () => {
    const draft = render({ validatedPlanPresent: true, evaluationRounds: [{ moment: "intermediate", status: "validated" }] });
    expect(draft).toContain("1 evaluación registrada");
    expect(draft).toContain('aria-valuenow="1"');
    const done = render({ validatedPlanPresent: true, evaluationRounds: [{ moment: "final", status: "validated" }] });
    expect(done).toContain("Evaluación final validada");
    expect(done).toContain('aria-valuenow="2"');
  });
});
