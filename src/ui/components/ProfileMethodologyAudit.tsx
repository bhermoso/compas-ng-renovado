import { useState } from "react";
import type { ExternalHealthProfile,ExternalProfileLibrary } from "../../domain/health-profile/ExternalHealthProfile";
import type { MunicipalityWorkspace } from "../../domain/workspace";
import { auditMethodology,METHODOLOGY_VERSION,type AuditState } from "../../application/health-profile/profileMethodologyAudit";

const labels:Record<AuditState,string>={checked:"Comprobado",issue:"Incidencia",partial:"Parcial","not-applicable":"No aplicable",technical:"Revisión técnica"};
export function ProfileMethodologyAudit({profile,library,workspace}:{profile:ExternalHealthProfile;library:ExternalProfileLibrary;workspace?:MunicipalityWorkspace}){
 const [open,setOpen]=useState(false);
 const rows=open?auditMethodology(profile,library,workspace):[];
 return <details onToggle={e=>setOpen(e.currentTarget.open)}>
  <summary>Auditoría metodológica · contrato v{METHODOLOGY_VERSION}</summary>
  {open&&<div>
   <p>Comprobación de esta revisión, sin modificarla. No sustituye a la validación técnica ni certifica el cumplimiento integral.</p>
   <p>{rows.filter(x=>x.state==="issue").length} incidencias · {rows.filter(x=>x.state==="partial").length} comprobaciones parciales · {rows.filter(x=>x.state==="technical").length} evaluaciones técnicas pendientes.</p>
   {rows.map(x=><details key={x.id}><summary><strong>{x.id}</strong> · {x.title} · {labels[x.state]}</summary><p>Art. {x.article}. {x.evidence}</p><p><strong>Revisión:</strong> {x.action}</p></details>)}
  </div>}
 </details>;
}
