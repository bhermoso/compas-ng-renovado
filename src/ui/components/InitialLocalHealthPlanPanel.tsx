import { useMemo, useState } from "react";
import type { MunicipalityWorkspace } from "../../domain/workspace";
import type { GroupMotorDecisionContext } from "../../application/health-plan/compileInitialLocalHealthPlan";
import { compileLocalHealthPlan } from "../../application/health-plan/compileLocalHealthPlan";
import { downloadInitialLocalHealthPlan } from "../../application/health-plan/downloadInitialLocalHealthPlan";
import { DocumentModelViewer } from "./PSLCArtifactViewer";
import { CompactDashboard } from "./CompactDashboard";
import { latestValidatedPlan } from "../../domain/action-plan-catalog/PlanDocument";

/**
 * Plan Local de Salud (CONTRACT-LOCAL-HEALTH-PLAN-DOCUMENT v3.0): síntesis del Perfil,
 * conclusiones y recomendaciones elegidas, priorización, Plan de Acción y evaluación;
 * las agendas anuales, en anexos. El mismo documento en pantalla, Word y PDF.
 */
export function InitialLocalHealthPlanPanel({ workspace, groupMotor }: {
 workspace: MunicipalityWorkspace; pslIsStale?: boolean;
 /** Lectura y vigencia de la decisión del Grupo Motor. */
 groupMotor?: GroupMotorDecisionContext;
}) {
 const ready = useMemo(() => compileLocalHealthPlan(workspace, undefined, groupMotor), [workspace, groupMotor]);
 // El documento se genera solo en cuanto hay Perfil y Plan de Acción validado (13/12/2026).
 const current = ready.ok ? ready.document : undefined;
 const [error, setError] = useState("");
 const [busy, setBusy] = useState(false);
 async function download(format: "docx" | "pdf") {
  if (!current) return;
  setBusy(true); setError("");
  try { await downloadInitialLocalHealthPlan(current, format); }
  catch { setError("No se ha podido generar la descarga. Vuelve a intentarlo."); }
  finally { setBusy(false); }
 }
 return <section className="workspace-panel" aria-label="Plan Local de Salud">
  <h2>Plan Local de Salud</h2>
  <p>El documento oficial del municipio. Sintetiza el Perfil vigente, sus conclusiones y recomendaciones, la priorización del Grupo Motor, el Plan de Acción con su cuadro de mando integral y un capítulo de gobernanza, participación, seguimiento y evaluación. Las agendas anuales se incorporan como anexos.</p>
  {ready.ok && <p role="status">Perfil: {ready.profileValidation.label}. {ready.pending.length ? `Pendiente para completar el documento: ${ready.pending.join("; ")}.` : "Sin pendientes: listo para aprobación."}</p>}
  {!ready.ok && <ul>{ready.issues.map(issue => <li key={issue}>{issue}</li>)}</ul>}
  {current && <>
   <button className="accion accion--consulta" type="button" disabled={busy} onClick={() => void download("docx")}>Descargar en Word</button>
   <button className="accion accion--consulta" type="button" disabled={busy} onClick={() => void download("pdf")}>Descargar en PDF</button>
   {(() => { const plan = latestValidatedPlan(workspace.validatedActionPlans ?? [],workspace.municipality.identity.id); return plan && <CompactDashboard plan={plan} worksheets={workspace.indicatorWorksheets} rounds={workspace.evaluationRounds} municipalityName={workspace.municipality.identity.name} />; })()}
   <DocumentModelViewer model={current} label="Plan Local de Salud" />
  </>}
  {error && <p role="alert">{error}</p>}
 </section>;
}
