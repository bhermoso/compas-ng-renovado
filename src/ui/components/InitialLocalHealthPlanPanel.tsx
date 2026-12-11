import { useMemo, useState } from "react";
import type { MunicipalityWorkspace } from "../../domain/workspace";
import type { PSLCDocumentModel } from "../../application/psl-c-export";
import type { GroupMotorDecisionContext } from "../../application/health-plan/compileInitialLocalHealthPlan";
import { compileLocalHealthPlan } from "../../application/health-plan/compileLocalHealthPlan";
import { downloadInitialLocalHealthPlan } from "../../application/health-plan/downloadInitialLocalHealthPlan";
import { DocumentModelViewer } from "./PSLCArtifactViewer";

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
 const ready = useMemo(() => compileLocalHealthPlan(workspace, "", groupMotor), [workspace, groupMotor]);
 const signature = JSON.stringify(ready);
 const [generated, setGenerated] = useState<{ signature: string; model: PSLCDocumentModel }>();
 const [error, setError] = useState("");
 const [busy, setBusy] = useState(false);
 const current = generated?.signature === signature ? generated.model : undefined;
 function generate() {
  const result = compileLocalHealthPlan(workspace, undefined, groupMotor);
  setError("");
  if (result.ok) setGenerated({ signature, model: result.document });
  else setError(result.issues.join(" "));
 }
 async function download(format: "docx" | "pdf") {
  if (!current) return;
  setBusy(true); setError("");
  try { await downloadInitialLocalHealthPlan(current, format); }
  catch { setError("No se ha podido generar la descarga. Vuelve a intentarlo."); }
  finally { setBusy(false); }
 }
 return <section className="workspace-panel" aria-label="Plan Local de Salud">
  <h2>Plan Local de Salud</h2>
  <p>El documento oficial del municipio. Sintetiza el Perfil vigente, sus conclusiones y recomendaciones elegidas, la priorización del Grupo Motor y el Plan de Acción validado, con sus indicadores y cómo se evaluará. Las agendas anuales van en anexos, año a año, a fecha de corte.</p>
  {ready.ok && <p role="status">Perfil: {ready.profileValidation.label}. {ready.pending.length ? `Pendiente para completar el documento: ${ready.pending.join("; ")}.` : "Sin pendientes: listo para aprobación."}</p>}
  {!ready.ok && <ul>{ready.issues.map(issue => <li key={issue}>{issue}</li>)}</ul>}
  <button type="button" disabled={!ready.ok || busy} onClick={generate}>Generar el Plan Local de Salud</button>
  {generated && !current && <p role="status">Han cambiado las versiones de origen. Genera de nuevo el documento.</p>}
  {current && <>
   <button type="button" disabled={busy} onClick={() => void download("docx")}>Descargar en Word</button>
   <button type="button" disabled={busy} onClick={() => void download("pdf")}>Descargar en PDF</button>
   <DocumentModelViewer model={current} label="Plan Local de Salud" />
  </>}
  {error && <p role="alert">{error}</p>}
 </section>;
}
