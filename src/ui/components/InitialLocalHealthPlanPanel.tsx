import { useMemo, useState } from "react";
import type { MunicipalityWorkspace } from "../../domain/workspace";
import type { PSLCDocumentModel } from "../../application/psl-c-export";
import { compileInitialLocalHealthPlan, type GroupMotorDecisionContext } from "../../application/health-plan/compileInitialLocalHealthPlan";
import { downloadInitialLocalHealthPlan } from "../../application/health-plan/downloadInitialLocalHealthPlan";
import { DocumentModelViewer } from "./PSLCArtifactViewer";

export function InitialLocalHealthPlanPanel({ workspace, pslIsStale, groupMotor }: {
 workspace: MunicipalityWorkspace; pslIsStale: boolean;
 /** Lectura y vigencia de la decisión del Grupo Motor. */
 groupMotor?: GroupMotorDecisionContext;
}) {
 const ready = useMemo(() => compileInitialLocalHealthPlan(workspace, pslIsStale, "", groupMotor), [workspace, pslIsStale, groupMotor]);
 const signature = JSON.stringify(ready);
 const [generated, setGenerated] = useState<{ signature: string; model: PSLCDocumentModel }>();
 const [error, setError] = useState("");
 const [busy, setBusy] = useState(false);
 const current = generated?.signature === signature ? generated.model : undefined;
 function generate() {
  const result = compileInitialLocalHealthPlan(workspace, pslIsStale, undefined, groupMotor);
  setError("");
  if (result.ok) setGenerated({signature, model: result.document});
  else setError(result.issues.join(" "));
 }
 async function download(format: "docx" | "pdf") {
  if (!current) return;
  setBusy(true); setError("");
  try { await downloadInitialLocalHealthPlan(current, format); }
  catch { setError("No se ha podido generar la descarga. Vuelve a intentarlo."); }
  finally { setBusy(false); }
 }
 return <section className="workspace-panel" aria-label="Compilación inicial del Plan Local de Salud">
  <h2>Compilación inicial del Plan Local de Salud</h2>
  <p>Reúne el Perfil vigente (si existe), la decisión del Grupo Motor registrada en «Priorización» y la última versión validada del Plan de Acción, con las actuaciones de la Agenda que contenga.</p>
  <p>Para incluir cambios recientes, valida y guarda sus versiones antes de generar el documento.</p>
  {ready.ok && <p role="status">Criterio de calidad «Perfil validado»: {ready.profileValidation.met ? "cumplido" : "no cumplido"}. {ready.profileValidation.detail}</p>}
  {!ready.ok && <ul>{ready.issues.map(issue => <li key={issue}>{issue}</li>)}</ul>}
  <button type="button" disabled={!ready.ok || busy} onClick={generate}>Generar borrador del Plan Local de Salud</button>
  {generated && !current && <p role="status">Han cambiado las versiones de origen. Genera de nuevo la compilación.</p>}
  {current && <>
   <button type="button" disabled={busy} onClick={() => void download("docx")}>Descargar borrador en Word</button>
   <button type="button" disabled={busy} onClick={() => void download("pdf")}>Descargar borrador en PDF</button>
   <DocumentModelViewer model={current} label="Borrador inicial del Plan Local de Salud" />
  </>}
  {error && <p role="alert">{error}</p>}
 </section>;
}
