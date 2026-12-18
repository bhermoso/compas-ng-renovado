import type { ExternalHealthProfile,ExternalProfileLibrary } from "../../domain/health-profile/ExternalHealthProfile";
import type { MunicipalityWorkspace } from "../../domain/workspace";
import { parseProfileStructure } from "./profileStructure";
import { profileProposals } from "./profileChoices";
import { auditProfileCustody } from "./profileCustodyAudit";
import { profileAssetCapacity } from "../localiza-assets/profileAssetCapacity";
import { auditAssetCapacity } from "./auditAssetCapacity";

export const METHODOLOGY_VERSION = "3.5.0";
export type AuditState="checked"|"issue"|"partial"|"not-applicable"|"technical";
export interface AuditItem {id:string;article:string;title:string;state:AuditState;evidence:string;action:string}
export function auditMethodology(p:ExternalHealthProfile,library:ExternalProfileLibrary,workspace?:MunicipalityWorkspace):AuditItem[]{
 const s=parseProfileStructure(p.text);
 const rows:AuditItem[]=[];
 const add=(id:string,article:string,title:string,state:AuditState,evidence:string,action:string)=>rows.push({id:"I-LHPM-"+id,article,title,state,evidence,action});
 const manual=(id:string,article:string,title:string,action:string)=>add(id,article,title,"technical","Requiere contraste del documento completo con sus fuentes y decisiones.",action);
 manual("1","16 bis","Separación diagnóstico-planificación","Contrastar el límite entre diagnóstico y planificación.");
 manual("2","8 ter","Trazabilidad completa","Cotejar cada afirmación con fuente, localización y periodo.");
 manual("3","16–17","Autoría humana","Verificar autoría y responsabilidad técnica.");
 manual("4","16 bis","Ausencia de prescripción automática","Comprobar el origen de las decisiones.");
 manual("5","9","Equilibrio activos-déficits","Contrastar la lectura de capacidades y necesidades.");
 const custody=auditProfileCustody(p,library);
 const missing=p.attachmentIds.filter(id=>!library.attachments.some(a=>a.id===id));
 add("6","17","Inmutabilidad de revisión validada",missing.length||p.revisionOf&&!library.profiles.some(x=>x.id===p.revisionOf)||custody.missingRevisions.length?"issue":"partial","Referencias a archivos ausentes: "+missing.length+"; revisiones citadas no conservadas: "+custody.missingRevisions.length+". No se acredita inmutabilidad histórica mediante una sola lectura.","Cotejar originales, versiones y registro de cambios.");
 manual("6 bis","7 bis A","Informe como fuente primaria","Verificar citas y ausencia de atomización indebida.");
 manual("6 ter","7 ter–quater","Separación de limitaciones y áreas","Revisar que ninguna laguna se convierta en prioridad territorial.");
 const current=workspace?.externalProfileLibrary?.activeId===p.id&&workspace.municipality.identity.id===p.municipalityId;
 const extra=workspace&&(workspace.repository?.documents.some(d=>d.kind==="localiza-salud"&&d.status!=="archived"&&d.status!=="rejected")||workspace.thematicPrioritisationStudy||workspace.thematicPrioritisation||["ibseStudy","dukeStudy","predimedStudy","sf12Study","suenoStudy","cageStudy","auditcStudy","ipaqStudy","ghq12Study","phq9Study","psqiStudy","fagerstromStudy","sbqStudy"].some(k=>Boolean(workspace[k as keyof MunicipalityWorkspace])));
 add("7","7 bis A","Regla N+1",current?"partial":"technical",current?"Informe registrado: "+(workspace?.healthReport?"sí":"no reconocido")+"; fuente adicional reconocida: "+(extra?"sí":"no")+". La presencia no acredita integración ni validez.":"No se dispone del expediente de fuentes correspondiente a esta revisión.","Cotejar Informe y fuentes adicionales efectivamente interpretadas.");
 add("8","17 bis","Modelo canónico único","partial","Texto y resultados pertenecen a la revisión "+p.id+". No se han cotejado las salidas completas.","Cotejar navegador, PDF, DOCX e impresión.");
 manual("9","16 bis","Frontera de decisión","Verificar recomendaciones y decisiones del Grupo Motor.");
 const headings=s.sections.map(x=>x.title);
 const pagePatterns=[/^(Portada y créditos|.+ en datos)$/i,/^(Contexto y población|Quién vive aquí)$/i,/^(Ejes de desigualdad|Desigualdad)$/i,/^Condiciones de vida$/i,/^Servicios(?: sanitarios y sociales| de salud y sociales)?$/i,/^(Salud y bienestar|Panel de salud)$/i];
 const positions=pagePatterns.map(pattern=>headings.findIndex(h=>pattern.test(h)));
 add("10","17 ter","Seis páginas de datos","partial","Páginas reconocidas: "+positions.filter(n=>n>=0).length+"/6; se comprueba orden, no contenido. Se admiten rótulos históricos.","Cotejar páginas y rótulos; aplicar Actualizador cuando proceda.");
 manual("11","4 bis","Unidades derivadas del expediente","Contrastar unidades con fuentes.");
 manual("12","9 bis","Activos, recursos y candidatos","Cotejar Localiza Salud y validaciones.");
 manual("13","8 bis","Relaciones con sustento declarado","Contrastar evidencia, escala, año y grado.");
 if(current&&workspace){
  const capacity=profileAssetCapacity(workspace);
  const review=auditAssetCapacity(p,s.conclusions,capacity);
  const evidence=[
   "Cotejo literal con el listado actual del expediente, no con un corte histórico acreditado.",
   "Conexiones validadas utilizables: "+capacity.validatedConnections.length+"; excluidas por recurso no localizado: "+capacity.unavailableValidatedConnectionCount+".",
   "Conclusiones reconocidas y no descartadas en la edición validada: "+review.rows.length+".",
   ...review.rows.flatMap(r=>r.checks.map(c=>r.conclusionId+" · "+c.target.label+": "+
    (c.noConnection?(c.possibleGapDeclaration?"posible declaración de laguna localizada":"no se localiza declaración de laguna"):
     "menciones literales: "+(c.mentioned.map(a=>a.nombre).join(", ")||"ninguna")+"; sin mención literal: "+(c.notMentioned.map(a=>a.nombre).join(", ")||"ninguno"))+".")),
   "Conclusiones sin correspondencia literal o tema enlazado reconocido: "+(review.unclassified.join(", ")||"ninguna")+".",
   "Pares conclusión–determinante o tema pendientes de cotejo por posible omisión: "+review.needsReview.length+".",
   "No se determina automáticamente qué conclusiones tratan problemas ni si la explicación de una omisión es suficiente."
  ].join(" ");
  add("14","9 ter","Conexión activo-determinante","partial",evidence,"Cotejar cada conclusión con los recursos conectados, las razones de no mencionarlos y la declaración de lagunas. Confirmar las correspondencias no reconocidas, autoría y sustento; una mención no acredita integración.");
 }else manual("14","9 ter","Conexión activo-determinante","Cotejar el expediente de fuentes correspondiente a esta revisión; no usar el mapa actual como prueba de una revisión histórica.");
 const ids=new Set(s.conclusions.map(c=>c.id));
 const invalid=s.recommendations.filter(x=>!x.derivesFrom||!(x.derivesFrom.match(/C\d+/g)??[]).length||(x.derivesFrom.match(/C\d+/g)??[]).some(id=>!ids.has(id)));
 add("15","8 quater","Autoría y derivación","partial","Fundamentos ausentes o no reconocidos: "+invalid.map(x=>x.id).join(", ")+". No se verifica sustento científico.","Cotejar fundamentos y autoría en anexo.");
 const proposals=profileProposals(p);
 const undocumented=(p.choices??[]).filter(c=>!c.by?.trim()||!Number.isFinite(Date.parse(c.at)));
 // v3.5.0: las conclusiones y recomendaciones se aceptan con el Perfil; solo se audita la autoría de las decisiones históricas.
 add("16","16 ter","Aceptación de conclusiones y recomendaciones",p.status==="review"?"not-applicable":undocumented.length?"issue":proposals.length?"technical":"partial","Propuestas reconocidas y aceptadas con el Perfil: "+proposals.length+"; decisiones históricas sin autoría o fecha: "+undocumented.length+".","Comprobar que la versión institucional reproduce las conclusiones y recomendaciones del Perfil.");
 manual("17","8 ter","Afirmación tipada y con evidencia","Cotejar tabla de trazabilidad.");
 const body=headings.flatMap(h=>{const m=/^([1-7])\.\s/.exec(h);return m?[Number(m[1])]:[]});
 add("18","16 ter","Orden de conclusiones y recomendaciones","partial","Orden de apartados numerados reconocidos: "+body.join(", ")+". Secuencia 1–2–5 reconocida: "+(body.includes(1)&&body.includes(2)&&body.includes(5)&&body.indexOf(1)<body.indexOf(2)&&body.indexOf(2)<body.indexOf(5)?"sí":"no")+".","Cotejar ubicación de conclusiones y recomendaciones.");
 const required=[1,2,4,5,6,7];
 const validBody=required.every(n=>body.includes(n))&&body.every((n,i)=>i===0||n>body[i-1]);
 add("19","16 quater","Estructura del cuerpo","partial","Apartados reconocidos: "+body.join(", ")+". Orden y apartados obligatorios reconocidos: "+(validBody?"sí":"no")+". El apartado 3 puede omitirse con justificación; esta no se verifica automáticamente.","Comprobar estructura, justificación de omisiones y anexo.");
 const untyped=s.recommendations.filter(x=>!x.type);
 add("20","8 quater","Tipología y techo de certeza","partial","Recomendaciones sin tipo reconocido: "+untyped.map(x=>x.id).join(", ")+". No se acredita grado 1 o 2 para Abordar.","Revisar tipos y sustento de Abordar.");
 manual("21","13 bis","Datos epidemiológicos oficiales","Cotejar literalmente con fuente oficial.");
 add("22","17 quater","Panel comparable","partial","Resultados estructurados: "+p.results.length+". Sin cotejo del núcleo, comparadores, significación ni renta por sección.","Cotejar catálogo y fuentes oficiales.");
 manual("23","16 bis","Perfil vigente y planificación","Cotejar enlaces y decisiones propias del Grupo Motor sin modificarlas.");
 manual("24","8","Clasificación única","Contrastar tipos y grados en todo el documento.");
 return rows;
}
