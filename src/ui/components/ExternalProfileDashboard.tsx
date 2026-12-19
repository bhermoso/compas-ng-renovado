import { auditConclusionTrace } from "../../application/health-profile/conclusionTraceAudit";
import { ProfileMethodologyAudit } from './ProfileMethodologyAudit';
import { inspectStoredRevision } from '../../application/health-profile/profileFreshness';
import type { TerritorialStatisticsSnapshot } from '../../domain/territorial-statistics/TerritorialStatistics';
import { externalProfileDocument } from '../../application/health-profile/externalProfileDocument';
import { auditProfileCustody, findUnpublishedValueConflicts, profileAttachmentEdition } from '../../application/health-profile/profileCustodyAudit';
import { useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { parseProfileStructure, prefillFromStructure } from '../../application/health-profile/profileStructure';
import { profileStructureIssues } from '../../application/health-profile/profileMonitor';
import { ProfileOriginalPdf, ProfileReader } from './ProfileReader';
import { ProfileCompactView } from './ProfileCompactView';
import { ProfileInfographic } from './ProfileInfographic';
import { discardedPresentation } from '../../application/health-profile/profileChoices';
import type { ExternalHealthProfile, ExternalProfileLibrary, ProfileAttachment, ProfileResult } from '../../domain/health-profile/ExternalHealthProfile';
import type { LocalHealthProfileArtifact } from '../../domain/health-profile-artifact';
import { externalProfilePackage, externalProfileCustodyCopy, appendExternalProfile, archiveExternalProfileVersion, deleteExternalProfileVersion, importProfileFile, prepareImportedProfileRevision, profileAttachmentBlob } from '../../application/health-profile/externalProfiles';
import { PSLCArtifactViewer } from './PSLCArtifactViewer';
import { ProfileResultsDashboard } from './ProfileResultsDashboard';
import { ProfileOriginalVerifier } from './ProfileOriginalVerifier';
import { ProfileUpdaterPanel, type ProfileUpdateOutcome } from './ProfileUpdaterPanel';
import { printCompleteProfile } from './printCompleteProfile';
import type { ProfileUpdateKind } from '../../application/health-profile/profileUpdater';
import type { ProfileTextPackage } from '../../application/health-profile/profileTextOperations';
import { validateProfileRevision, withdrawProfileValidation } from '../../application/validation/validationWithdrawals';
import { ProfileCoreWarning } from './ProfileCoreWarning';
import './ExternalProfileDashboard.css';

interface Props {
 /** Pieza del Perfil vigente a mostrar (C3, R1…); cada petición lleva un número nuevo. */
 focusRequest?: { target: string; nonce: number };
 auditWorkspace?: import('../../domain/workspace').MunicipalityWorkspace;
 compact?: boolean;
 municipalityId: string;
 municipalityName: string;
 library: ExternalProfileLibrary;
 snapshots?: TerritorialStatisticsSnapshot[];
 archiveRequest?: { profileId?: string };
 maintenanceRequest?: {kinds:ProfileUpdateKind[];nonce:number};
 legacyProfiles?: LocalHealthProfileArtifact[];
 legacyText?: string;
 authorName: string;
 onSave: (library: ExternalProfileLibrary, onProgress?: (message: string) => void) => Promise<void>;
 onDirtyChange?: (dirty: boolean) => void;
 incomingTerritorialRevision?: { municipalityId: string; results: ProfileResult[]; note: string };
 onIncomingTerritorialRevisionConsumed?: () => void;
 updaterMunicipalities?: Array<{ id: string; name: string }>;
 onRunProfileUpdates?: (ids: string[], kinds: ProfileUpdateKind[], apply: boolean, onProgress: (message: string) => void, textPackage?: ProfileTextPackage) => Promise<ProfileUpdateOutcome[]>;
}
const date = (s: string) => new Date(s).toLocaleDateString('es-ES', {day:'numeric',month:'short',year:'numeric'});
const lines = (s: string) => s.split('\n').map(v => v.trim()).filter(Boolean);
function download(blob: Blob, name: string) {
 const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url;a.download=name;a.click();
 window.setTimeout(() => URL.revokeObjectURL(url),1000);
}
/** Imprime la lectura completa del perfil, no solo las cuatro páginas de datos. */
function emptyProfile(municipalityId: string): ExternalHealthProfile {
 return {schema:'compas-external-profile/v1',id:crypto.randomUUID(),municipalityId,title:'',period:'',author:'',createdAt:new Date().toISOString(),
  status:'review',summary:'',text:'',results:[],findings:[],limitations:[],areas:[],attachmentIds:[]};
}
export function ExternalProfileDashboard({focusRequest,auditWorkspace,compact=false,municipalityId,municipalityName,library,snapshots,archiveRequest,maintenanceRequest,legacyProfiles=[],legacyText,authorName,onSave,onDirtyChange,incomingTerritorialRevision,onIncomingTerritorialRevisionConsumed,updaterMunicipalities,onRunProfileUpdates}: Props) {
 const [selectedId,setSelectedId]=useState(archiveRequest?.profileId ?? library.activeId);
 const [tab,setTab]=useState<'results'|'document'|'compact'|'infographic'|'versions'|'updater'|null>(maintenanceRequest ? 'updater' : archiveRequest ? 'versions' : compact ? null : 'results');
 useEffect(()=>{if(maintenanceRequest)setTab('updater');},[maintenanceRequest]);
 // Una mención a C3 o R1 abre el documento vigente situado en esa pieza (CONTRACT-INTERNAL-LINKS).
 // La petición llega de fuera; el cambio de pestaña responde a ella.
 // eslint-disable-next-line react-hooks/set-state-in-effect
 useEffect(()=>{if(!focusRequest)return;setSelectedId(library.activeId);setTab('document');
  let tries=0;const t=setInterval(()=>{const el=document.getElementById(`epr-${focusRequest.target}`);if(el||++tries>40){clearInterval(t);if(el){el.scrollIntoView({behavior:'smooth',block:'center'});el.classList.add('epr-focus');setTimeout(()=>el.classList.remove('epr-focus'),3000);}}},75);
  return ()=>clearInterval(t);
 // Cada petición se atiende una vez, por su número; la biblioteca no la repite.
 // eslint-disable-next-line react-hooks/exhaustive-deps
 },[focusRequest?.nonce]);
 const [draft,setDraft]=useState<ExternalHealthProfile>();
 const draftText = draft?.text;
 const [traceConclusionId, setTraceConclusionId] = useState('');
 const [traceIndicatorQuery, setTraceIndicatorQuery] = useState('');
 const draftStructure = useMemo(() => draftText ? parseProfileStructure(draftText) : undefined, [draftText]);
 const traceConclusions = draftStructure?.conclusions ?? [];
 const traceConclusion = traceConclusions.find(item => item.id === traceConclusionId) ?? traceConclusions[0];

 const [newFiles,setNewFiles]=useState<ProfileAttachment[]>([]);
 const [busy,setBusy]=useState(false); const [message,setMessage]=useState(''); const [error,setError]=useState('');
 const [fileUrls,setFileUrls]=useState<Record<string,string>>({});
 const [resultDraft,setResultDraft]=useState<ProfileResult>();
 const fileInput=useRef<HTMLInputElement>(null);
 const draftFileInput=useRef<HTMLInputElement>(null);
 const replaceAttachmentId=useRef<string|undefined>(undefined);
 const fullProfileRef=useRef<HTMLDivElement>(null);
 const active=library.profiles.find(p=>p.id===library.activeId&&!p.archivedAt);
 const selected=library.profiles.find(p=>p.id===(selectedId ?? library.activeId)) ?? active;
 const traceAudit = useMemo(() => selected ? auditConclusionTrace(selected) : undefined, [selected]);
 const custody=selected ? auditProfileCustody(selected,library) : undefined;
 const numericConflicts=selected ? findUnpublishedValueConflicts(selected.text) : [];
 // La descarga nace en Diagnóstico; aquí se prepara una nueva revisión sin alterar la vigente.
 useEffect(() => {
   if (!incomingTerritorialRevision || incomingTerritorialRevision.municipalityId !== municipalityId) return;
   const current = library.profiles.find(p => p.id === library.activeId);
   if (!current) { onIncomingTerritorialRevisionConsumed?.(); return; }
   // La revisión que llega del Diagnóstico se convierte en borrador una sola vez y se consume.
   // eslint-disable-next-line react-hooks/set-state-in-effect
   setDraft({
     ...structuredClone(current),
     id: crypto.randomUUID(),
     revisionOf: current.id,
     createdAt: new Date().toISOString(),
     status: 'review',
     validatedBy: undefined,
     validatedAt: undefined,
     archivedAt: undefined,
     archivedBy: undefined,
     results: structuredClone(incomingTerritorialRevision.results),
     limitations: [...current.limitations.filter(Boolean), incomingTerritorialRevision.note],
   });
   setNewFiles([]);
   setResultDraft(undefined);
   setError('');
   setSelectedId(current.id);
   setMessage('Revisión preparada con datos del diagnóstico. Comprueba los indicadores antes de guardar; el Perfil vigente no se modifica.');
   onIncomingTerritorialRevisionConsumed?.();
 }, [incomingTerritorialRevision, municipalityId, library, onIncomingTerritorialRevisionConsumed]);
 useEffect(()=>{onDirtyChange?.(!!draft);return()=>onDirtyChange?.(false);},[draft,onDirtyChange]);
 useEffect(()=>{
  if(!draft)return;
  const warn=(e:BeforeUnloadEvent)=>{e.preventDefault();};window.addEventListener('beforeunload',warn);
  return()=>window.removeEventListener('beforeunload',warn);
 },[draft]);
 useEffect(()=>{
  let active=true;const urls:string[]=[];
  // Se vacían los enlaces del Perfil anterior antes de preparar los del seleccionado.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  setFileUrls({});
  void (async()=>{
   const map:Record<string,string>={};
   for(const id of selected?.attachmentIds ?? []){
    const file=library.attachments.find(f=>f.id===id);if(!file)continue;
    try {const blob=await profileAttachmentBlob(file);if(!active)return;const url=URL.createObjectURL(blob);urls.push(url);map[id]=url;}
    catch {if(active)setError('No se ha podido verificar un archivo. Conserva el expediente y revisa su copia en Firebase.');}
   }
   if(active)setFileUrls(map);
  })();return()=>{active=false;urls.forEach(url=>URL.revokeObjectURL(url));};
 },[selected,library.attachments]);
 const files=library.attachments.filter(f=>selected?.attachmentIds.includes(f.id));
 const versionChecks=useMemo(()=>new Map(library.profiles.map(p=>[p.id,inspectStoredRevision(library,p.id,snapshots)])),[library,snapshots]);
 const selectedText=selected?.text;
 /** Imprime solo el producto visible (compacto o infográfico). */
 const printProduct=()=>{document.body.classList.add('pp-printing');const done=()=>{document.body.classList.remove('pp-printing');window.removeEventListener('afterprint',done);};window.addEventListener('afterprint',done);window.print();};
 const structure=useMemo(()=>selectedText ? parseProfileStructure(selectedText) : undefined,[selectedText]);
 // Estructura del Art. 16 quater y 17 ter: sin ella no se valida (15/12/2026).
 const structureIssues=selected?profileStructureIssues(parseProfileStructure(selected.text)):[];
 const {labelled:discarded,omitted}=selected ? discardedPresentation(selected) : {labelled:new Set<string>(),omitted:new Set<string>()};
 const [readerAnchor,setReaderAnchor]=useState<string>();
 useEffect(()=>{
  if(tab!=='document'||!readerAnchor)return;
  const timer=window.setTimeout(()=>{document.getElementById(readerAnchor)?.scrollIntoView({behavior:'smooth',block:'start'});setReaderAnchor(undefined);},60);
  return()=>window.clearTimeout(timer);
 },[tab,readerAnchor]);
 const pdf=files.find(f=>f.mimeType==='application/pdf');
 const pdfEdition=pdf ? profileAttachmentEdition(pdf.name) : undefined;
 const originalPdf=pdf && fileUrls[pdf.id] ? {
  url: fileUrls[pdf.id],
  name: pdf.name,
  edition: ['PDF original', pdfEdition?.version ? `revisión ${pdfEdition.version}` : pdf.name, pdfEdition?.date].filter(Boolean).join(' · '),
  differentRevision: Boolean(pdfEdition?.version && custody?.currentVersion && pdfEdition.version !== custody.currentVersion),
 } : undefined;
 async function loadFiles(list: FileList | null) {
  if(!list?.length)return;
  if(draft&&!window.confirm('Se sustituirá el borrador sin guardar. Las versiones guardadas se conservan. ¿Continuar?'))return;
  setBusy(true);setError('');setMessage('Leyendo el perfil y comprobando sus archivos…');
  try{
   const imported=[];for(const file of Array.from(list))imported.push(await importProfileFile(file,municipalityId));
   const packaged=imported.find(x=>x.attachment.mimeType==='application/json')?.content;
   const documentText=imported.find(x=>x.attachment.mimeType!=='application/json'&&x.content.text)?.content.text ?? '';
   const base=packaged ? {...packaged,text:packaged.text||documentText} : imported.find(x=>x.content.text)?.content ?? imported[0].content;
   // Lo que el documento deja vacío se completa con su estructura reconocida (conclusiones, recomendaciones, resumen).
   const {content,recognized}=prefillFromStructure(base, {preservePackageTitle: !!packaged});
   const attachments=imported.map(x=>x.attachment);
   setNewFiles(attachments);setResultDraft(undefined);
   setDraft(prepareImportedProfileRevision(
     {...emptyProfile(municipalityId),...content,attachmentIds:attachments.map(a=>a.id)},
     selected
   ));
   const found=[recognized.summary?'el resumen':'',recognized.conclusions?`${recognized.conclusions} conclusiones`:'',recognized.recommendations?`${recognized.recommendations} recomendaciones`:''].filter(Boolean);
   const withoutPdf=!!packaged && !imported.some(x=>x.attachment.mimeType==='application/pdf');
   setMessage([
     selected?'Nueva revisión enlazada a la versión seleccionada: la versión vigente se conserva hasta que la promociones explícitamente.':'',
     withoutPdf?'El paquete JSON no incluye un PDF original; selecciona el PDF y el paquete JSON juntos para conservar ambos en Firebase.':'',
     ...imported.map(x=>x.notice).filter(Boolean),
     found.length?`Se han reconocido en el documento ${found.join(', ')}. Revísalos antes de guardar.`:'Archivo leído. Revisa los datos y guarda el perfil en Firebase.'
   ].filter(Boolean).join(' '));
  }catch(e){setError(e instanceof Error?e.message:'No se pudo leer el perfil.');setMessage('');}
  finally{setBusy(false);if(fileInput.current)fileInput.current.value='';}
 }
 /** Attach or replace a file only in the new draft revision. */
 async function changeDraftFiles(list: FileList | null) {
  const file=list?.[0], replacedId=replaceAttachmentId.current;
  replaceAttachmentId.current=undefined;
  if(!file||!draft||busy)return;
  setBusy(true);setError('');setMessage('Comprobando integridad del nuevo archivo…');
  try {
   const imported=await importProfileFile(file,municipalityId);
   const old=replacedId&&[...library.attachments,...newFiles].find(a=>a.id===replacedId);
   if(replacedId&&!old)throw new Error('El archivo a sustituir ya no está en el borrador.');
   if(old&&old.mimeType!==imported.attachment.mimeType)throw new Error('Para sustituir un archivo debe conservarse su formato. Para otro formato, añade un archivo.');
   setNewFiles(current=>[...current.filter(f=>f.id!==replacedId),imported.attachment]);
   setDraft(current=>current?{...current,attachmentIds:[...current.attachmentIds.filter(id=>id!==replacedId),imported.attachment.id]}:current);
   setMessage(replacedId?'Sustituido solo en la nueva revisión. El original de las versiones anteriores se conserva; comprueba el texto y los resultados.':'Archivo añadido a esta revisión. Se incorporará a Firebase al guardarla.');
  }catch(e){setError(e instanceof Error?e.message:'No se pudo incorporar el archivo.');setMessage('');}
  finally{setBusy(false);}
 }
 function openDraftFilePicker(replaceId?:string){
  replaceAttachmentId.current=replaceId;
  draftFileInput.current?.click();
 }
 function removeDraftAttachment(id:string){
  setDraft(current=>current?{...current,attachmentIds:current.attachmentIds.filter(x=>x!==id)}:current);
  setNewFiles(current=>current.filter(file=>file.id!==id));
  setMessage('Adjunto retirado solo de esta revisión. Las versiones guardadas permanecen intactas.');
 }

 function edit() {
  if(!selected)return;
  setDraft({...structuredClone(selected),id:crypto.randomUUID(),revisionOf:selected.id,createdAt:new Date().toISOString(),status:'review',validatedBy:undefined,validatedAt:undefined,archivedAt:undefined,archivedBy:undefined,choices:undefined,choiceHistory:undefined});
  setNewFiles([]);setResultDraft(undefined);setError('');setMessage('Estás preparando una nueva revisión. La versión anterior y sus originales se conservan.');
 }
 async function archiveVersion(profile:ExternalHealthProfile){
  if(!window.confirm(`¿Archivar «${profile.title}»? Los archivos, las fuentes y la historia permanecerán accesibles.`))return;
  try{await commit(archiveExternalProfileVersion(library,profile.id,authorName),'Versión archivada y conservada en Firebase.');}catch(e){setError(e instanceof Error?e.message:'No se pudo archivar.');}
 }
 async function deleteVersion(profile:ExternalHealthProfile){
  if(!window.confirm(`¿Eliminar definitivamente «${profile.title}»${library.activeId===profile.id?' (versión vigente)':''}? Las demás versiones y sus archivos compartidos se conservarán. Si es vigente se designará otra versión disponible. Esta operación no se puede deshacer.`))return;
  setBusy(true);setError('');setMessage('Eliminando del expediente compartido…');
  try{
   const next=deleteExternalProfileVersion(library,profile.id);
   await onSave(next,progress=>setMessage(progress));
   setSelectedId(next.activeId); if(!next.profiles.length)setTab('results');
   setMessage('Versión eliminada en Firebase. Se conservaron las demás versiones y sus archivos.');
  }catch(e){setError(e instanceof Error?e.message:'No se pudo eliminar.');setMessage('');}
  finally{setBusy(false);}
 }
 async function saveDraft(e: React.FormEvent) {
  e.preventDefault();if(!draft?.title.trim())return;
  if(resultDraft){setError('Añade o cancela el indicador que estás editando antes de guardar el perfil.');return;}
  const conclusionIds = new Set(parseProfileStructure(draft.text).conclusions.map(c=>c.id));
  const invalidLinks = draft.results.flatMap(r=>(r.supportsConclusions??[]).filter(id=>!conclusionIds.has(id)).map(id=>`${r.title}: ${id}`));
  if(invalidLinks.length){setError(`Hay vínculos a conclusiones que ya no figuran en el documento: ${invalidLinks.join(', ')}. Corrígelos antes de guardar.`);return;}
  setBusy(true);setError('');setMessage('Guardando el documento, los resultados y la versión en Firebase…');
  try{
   const appended=appendExternalProfile(library,{...draft,title:draft.title.trim()},newFiles.filter(file=>draft.attachmentIds.includes(file.id)),municipalityId);
   // Una nueva revisión no sustituye la versión vigente hasta una promoción explícita.
   const next=draft.revisionOf && library.activeId ? {...appended,activeId:library.activeId} : appended;
   await onSave(next, progress => setMessage(progress));setSelectedId(draft.id);setDraft(undefined);setNewFiles([]);setTab('results');
   setMessage('Revisión guardada con originales y resultados. La versión vigente se establece desde Gestión y versiones.');
  }catch(e){setError(e instanceof Error?e.message:'No se ha podido guardar. Tu borrador permanece en pantalla.');setMessage('');}
  finally{setBusy(false);}
 }
 async function exportRevision() {
  if (!selected) return;
  setBusy(true);setError('');setMessage('Maquetando la revisión guardada…');
  try {
   const model = externalProfileDocument(selected,municipalityName);
   const [{buildPSLCDocx},{Packer},{loadEditorialFonts}]=await Promise.all([import('../../application/psl-c-export/pslcDocx'),import('docx'),import('../../application/documents/editorialFonts')]);
   download(await Packer.toBlob(buildPSLCDocx(model,await loadEditorialFonts())),model.fileName);
   setMessage('Descarga preparada con el contenido de esta revisión guardada en Firebase.');
  } catch {setError('No se ha podido preparar la descarga. Los originales y el perfil guardado siguen disponibles.');setMessage('');}
  finally {setBusy(false);}
 }

 function exportProfilePdf() {
  if (!selected) return;
  if (!structure) {
   printCompleteProfile(fullProfileRef.current, selected.title);
   return;
  }
  setError('');
  const documentBody = document.createElement('div');
  const root = createRoot(documentBody);
  try {
   const statusLabel = [
    selected.archivedAt ? 'Revisión archivada' : selected.id === active?.id ? 'Revisión vigente' : 'Revisión no vigente',
    selected.status === 'validated' ? 'Validada técnicamente' : 'En revisión técnica',
   ].join(' · ');
   flushSync(() => root.render(
    <ProfileReader structure={structure} title={selected.title} statusLabel={statusLabel} discarded={discarded} omitted={omitted} printable />
   ));
   if (!printCompleteProfile(documentBody, selected.title)) {
    setError('No se pudo abrir la impresión del Perfil.');
   }
  } catch {
   setError('No se pudo preparar el Perfil para impresión.');
  } finally {
   root.unmount();
  }
 }
 async function commit(next:ExternalProfileLibrary,success:string) {
  setBusy(true);setError('');setMessage('Guardando en Firebase…');
  try{await onSave(next, progress => setMessage(progress));setMessage(success);return true;}catch(e){setError(e instanceof Error?e.message:'No se ha podido guardar en Firebase.');setMessage('');return false;}finally{setBusy(false);}
 }
 function patch(change:Partial<ExternalHealthProfile>){setDraft(p=>p?{...p,...change}:p);}
 const spaces = selected ? ([
  ['document','Documento completo', structure ? 'Lectura por apartados' : pdf ? 'PDF original adjunto' : 'Sin texto extraíble'],
  ['compact','Perfil compacto', 'Indicadores, conclusiones y recomendaciones en tablas'],
  ['infographic','Perfil infográfico', 'Lámina para presentar y difundir'],
  ['results','Perfil en datos', `${selected.results.length} indicadores · ${selected.id===library.activeId?'versión vigente':'revisión no vigente'}`],
  ['versions','Gestión y versiones', `${library.profiles.length} ${library.profiles.length===1?'versión':'versiones'} · ${selected.status==='validated'?'validada':'en revisión'}`],
  ...(onRunProfileUpdates ? [['updater','Actualizador de perfiles','Nuevas fuentes, en una revisión aparte'] as const] : []),
 ] as const) : [];
 const draftFindingsField = draft && <label>Hallazgos principales · uno por línea<textarea rows={5} value={draft.findings.join('\n')} onChange={e=>patch({findings:e.target.value.split('\n')})}/></label>;
 const draftAreasField = draft && <label>Áreas que el perfil propone para la deliberación · una por línea<textarea rows={3} value={draft.areas.map(a=>a.title).join('\n')} onChange={e=>patch({areas:lines(e.target.value).map(title=>draft.areas.find(a=>a.title===title)??{id:crypto.randomUUID(),title,rationale:''})})}/></label>;
 return <section className={compact ? "external-profile external-profile--compact" : "external-profile"} aria-label="Perfil de Salud Local">
  {!compact && !selected && <header className="ep-header"><div className="ep-header__body"><div><p className="ep-eyebrow">PERFIL DE SALUD LOCAL · {municipalityName}</p><h1>Incorporar un perfil</h1></div></div></header>}
  <input className="ep-sr-only" ref={fileInput} type="file" aria-label="Cargar perfil" multiple accept=".pdf,.docx,.txt,.md,.json" disabled={busy} onChange={e=>void loadFiles(e.currentTarget.files)} />
  <input className="ep-sr-only" ref={draftFileInput} type="file" aria-label="Añadir o sustituir archivo" accept=".pdf,.docx,.txt,.md,.json" disabled={busy} onChange={e=>{const files=e.currentTarget.files;void changeDraftFiles(files);e.currentTarget.value='';}} />
  {message&&<p className="ep-message" role="status">{message}</p>}{error&&<p className="ep-error" role="alert">{error}</p>}
  {draft ? <form className="ep-editor" onSubmit={e=>void saveDraft(e)}>
   <div className="ep-section-heading"><div><p className="ep-eyebrow">{draft.revisionOf?'NUEVA REVISIÓN':'INCORPORAR UN PERFIL EXTERNO'}</p><h2>Revisa el perfil antes de guardarlo</h2></div>
    <button type="button" disabled={busy} onClick={()=>{if(window.confirm('¿Descartar este borrador sin guardar?')){setDraft(undefined);setNewFiles([]);setResultDraft(undefined);setMessage('');}}}>Cancelar</button></div>
   <fieldset disabled={busy}><legend className="ep-sr-only">Datos del perfil</legend>
   <div className="ep-fields"><label>Título del perfil<input required value={draft.title} onChange={e=>patch({title:e.target.value})}/></label>
    <label>Periodo o fecha del documento<input value={draft.period} onChange={e=>patch({period:e.target.value})} placeholder="Tal como figura en el perfil"/></label>
    <label>Autoría del contenido<input value={draft.author} onChange={e=>patch({author:e.target.value})}/></label></div>
   <label>Lectura de conjunto<textarea rows={4} value={draft.summary} onChange={e=>patch({summary:e.target.value})} placeholder="Síntesis aportada con el perfil; no se redacta automáticamente"/></label>
   <label>Texto del perfil<textarea className="ep-fulltext" rows={14} value={draft.text} onChange={e=>patch({text:e.target.value})}/></label>
   <p className="ep-help">Puedes editar el texto de esta revisión. Los archivos originales permanecen intactos; su PDF o DOCX no se reescribe al cambiar este texto.</p>
   <div className="ep-fields ep-fields--two">{!draftStructure?.conclusions.length && draftFindingsField}
    <label>Limitaciones y cautelas · una por línea<textarea rows={5} value={draft.limitations.join('\n')} onChange={e=>patch({limitations:e.target.value.split('\n')})}/></label></div>
   <div className="ep-section-heading"><div><h3>Indicadores y gráficos</h3><p>Solo cifras del perfil, con su periodo, ámbito y fuente. Las preferencias ciudadanas no son prevalencias.</p></div>
    <button type="button" onClick={()=>setResultDraft({id:crypto.randomUUID(),title:'',value:'',unit:'',source:'',page:'',period:'',caution:'',topic:'',scale:'',denominator:'',temporalContext:'not-stated'})}>Añadir indicador</button></div>
   {draft.results.map(r=><div className="ep-edit-result" key={r.id}><span><strong>{r.title}</strong> · {r.value} {r.unit} · {r.period}</span><div><button type="button" onClick={()=>setResultDraft(structuredClone(r))}>Editar indicador</button><button className="accion accion--borrado" type="button" onClick={()=>patch({results:draft.results.filter(x=>x.id!==r.id)})}>Quitar de esta revisión</button></div></div>)}
   {resultDraft&&<fieldset className="ep-result-form"><legend>Editar indicador del perfil</legend><div className="ep-fields">
    {([['title','Indicador'],['value','Valor literal'],['unit','Unidad'],['topic','Tema'],['period','Periodo del dato'],['source','Fuente'],['page','Página o tabla'],['scale','Ámbito territorial'],['denominator','Denominador o base'],['caution','Cautela']] as const).map(([key,label])=><label key={key}>{label}<input value={resultDraft[key]??''} onChange={e=>setResultDraft({...resultDraft,[key]:e.target.value})}/></label>)}
    <label>Vigencia del dato<select value={resultDraft.temporalContext??'not-stated'} onChange={e=>setResultDraft({...resultDraft,temporalContext:e.target.value as ProfileResult['temporalContext']})}><option value="not-stated">Sin declarar</option><option value="current">Referencia actual declarada</option><option value="historical">Antecedente histórico</option></select></label>
    <label>Valor numérico para el gráfico · opcional<input type="number" step="any" value={resultDraft.chartValue??''} onChange={e=>setResultDraft({...resultDraft,chartValue:e.target.value===''?undefined:Number(e.target.value)})}/></label>
    <label>Referencia comparable · nombre<input value={resultDraft.comparison?.label??''} onChange={e=>setResultDraft({...resultDraft,comparison:{label:e.target.value,value:resultDraft.comparison?.value??Number.NaN}})}/></label>
    <label>Referencia comparable · valor<input type="number" step="any" value={Number.isFinite(resultDraft.comparison?.value)?resultDraft.comparison!.value:''} onChange={e=>setResultDraft({...resultDraft,comparison:e.target.value===''?undefined:{label:resultDraft.comparison?.label??'',value:Number(e.target.value)}})}/></label>
   </div><div className="ep-actions"><button type="button" onClick={()=>{if(!resultDraft.title.trim()||!resultDraft.value.trim()||!resultDraft.source.trim()){setError('Indica el nombre, el valor y la fuente del indicador.');return;}if(resultDraft.comparison&&(!resultDraft.comparison.label.trim()||!Number.isFinite(resultDraft.comparison.value))){setError('Completa el nombre y el valor de la referencia comparable, o retírala.');return;}patch({results:[...draft.results.filter(r=>r.id!==resultDraft.id),resultDraft]});setResultDraft(undefined);setError('');}}>Incorporar indicador</button><button type="button" onClick={()=>setResultDraft(undefined)}>Cancelar indicador</button></div></fieldset>}
   {!draftStructure?.recommendations.length && draftAreasField}
   {(!!draftStructure?.conclusions.length || !!draftStructure?.recommendations.length) && <details>
    <summary>Campos auxiliares del perfil</summary>
    {!!draftStructure?.conclusions.length && draftFindingsField}
    {!!draftStructure?.recommendations.length && draftAreasField}
   </details>}
   <section className="ep-link-editor" aria-label="Vínculos entre indicadores y conclusiones">
    <h3>Trazabilidad de la revisión</h3>
    <p className="ep-help">Relaciona cada indicador únicamente con las conclusiones que lo citan o fundamentan expresamente. No se proponen vínculos automáticamente. Los cambios se guardan como una revisión nueva y no modifican el documento original.</p>
    {!traceConclusion
      ? <p className="ep-help">El texto de esta revisión no contiene conclusiones C1, C2… reconocibles. No es posible añadir vínculos hasta incorporarlas al documento.</p>
      : <>
        <label>Conclusión <select value={traceConclusion.id} onChange={event => {
          setTraceConclusionId(event.currentTarget.value);
          setTraceIndicatorQuery('');
        }}>
          {traceConclusions.map(conclusion => <option key={conclusion.id} value={conclusion.id}>{conclusion.id} · {conclusion.title}</option>)}
        </select></label>
        <p>{draft.results.filter(result => result.supportsConclusions?.includes(traceConclusion.id)).length} indicadores vinculados a {traceConclusion.id}.</p>
        <label>Filtrar indicadores <input type="search" value={traceIndicatorQuery} onChange={event => setTraceIndicatorQuery(event.currentTarget.value)} /></label>
        <fieldset className="ep-link-editor__item">
          <legend>Indicadores que fundamentan {traceConclusion.id}</legend>
          <div className="ep-link-editor__options">{draft.results.filter(result =>
            result.title.toLocaleLowerCase('es').includes(traceIndicatorQuery.trim().toLocaleLowerCase('es'))
          ).map(result => <label key={result.id}>
            <input type="checkbox" checked={result.supportsConclusions?.includes(traceConclusion.id) ?? false}
              onChange={event => {
                const links = result.supportsConclusions ?? [];
                const supportsConclusions = event.target.checked
                  ? [...new Set([...links, traceConclusion.id])]
                  : links.filter(id => id !== traceConclusion.id);
                patch({results: draft.results.map(item => item.id === result.id ? {...item, supportsConclusions} : item)});
              }} />
            <span>{result.title} · {result.value} {result.unit}{result.period && ` · ${result.period}`}</span>
          </label>)}</div>
        </fieldset>
      </>}
   </section>
   <section className="ep-attached" aria-label="Archivos de esta revisión">
      <div className="ep-document-toolbar__top"><strong>Archivos de esta revisión</strong><button type="button" disabled={busy} onClick={()=>openDraftFilePicker()}>Añadir archivo</button></div>
      {draft.attachmentIds.map(id=>{
       const file=[...library.attachments,...newFiles].find(a=>a.id===id);
       if(!file)return <p key={id} role="alert">Referencia de archivo no disponible: {id}</p>;
       return <div key={id} className="ep-attached__row">
         <span>{file.name} · {(file.size/1024).toLocaleString('es-ES',{maximumFractionDigits:0})} KB</span>
         <div className="ep-actions">
          <button className="accion accion--consulta" type="button" disabled={busy} onClick={()=>void profileAttachmentBlob(file).then(blob=>download(blob,file.name)).catch(()=>setError('No se ha podido verificar este archivo.'))}>Descargar</button>
          <button type="button" disabled={busy} onClick={()=>openDraftFilePicker(id)}>Sustituir</button>
          <button className="accion accion--borrado" type="button" disabled={busy} onClick={()=>{if(window.confirm('¿Retirar este adjunto solo de la nueva revisión? Las versiones anteriores conservarán su original.'))removeDraftAttachment(id);}}>Retirar</button>
         </div>
       </div>;
      })}
      {!draft.attachmentIds.length&&<p>Sin adjuntos en esta revisión; se conservarán el texto y los resultados.</p>}
      <p className="ep-help">Sustituir o retirar aquí no modifica originales anteriores. Los cambios solo son definitivos tras la confirmación de Firebase.</p>
    </section>
   <div className="ep-editor__footer"><p>Se guardará una versión en revisión. El guardado solo finaliza al confirmarlo Firebase; no cierres la pestaña mientras aparezca «Guardando…».</p><button className="ep-primary" disabled={busy||!draft.title.trim()} type="submit">{busy?'Guardando en Firebase…':'Guardar perfil en Firebase'}</button></div>
   </fieldset>
  </form> : !selected ? compact ? <details className="ep-access hp-phase hp-phase--1">
    <summary><strong>Incorporar un perfil</strong><span>Ninguna versión en este expediente</span></summary>
    <div className="ep-access__body">
     <p>Selecciona el documento elaborado fuera de COMPÁS y sus archivos asociados: PDF, Word DOCX, texto, Markdown o paquete de resultados JSON. Hasta 20 MB por archivo; se guardan en Firebase.</p>
     <button className="ep-primary" type="button" disabled={busy} onClick={()=>fileInput.current?.click()}>Seleccionar el perfil</button>
    </div>
  </details> : <><div className="ep-empty"><div className="ep-paper" aria-hidden="true"><span>COMPÁS</span><i/><i/><i/><i/><i/></div>
   <div><p className="ep-eyebrow">PERFIL DE SALUD LOCAL · EXPEDIENTE MUNICIPAL</p><h2>{legacyProfiles.length>0||legacyText ? "Ya existe un perfil anterior de COMPÁS" : "Incorpora el Perfil de Salud Local"}</h2>
   <p>{legacyProfiles.length>0||legacyText ? "El expediente conserva un perfil elaborado previamente en COMPÁS. Puedes consultarlo más abajo, en «Perfiles anteriores de COMPÁS». Si también deseas incorporar un documento externo, se guardará por separado y no sustituirá el anterior." : "Carga el documento elaborado fuera de COMPÁS. Podrás consultarlo, descargar sus originales, editar una revisión y presentar sus resultados con la identidad institucional."}</p>
   <p className="ep-formats">PDF · Word DOCX · texto · Markdown · paquete de resultados JSON</p>
   <button className="ep-primary" type="button" disabled={busy} onClick={()=>fileInput.current?.click()}>Seleccionar el perfil</button>
   <p className="ep-help">Hasta 20 MB por archivo. Originales, texto, resultados y versiones se guardan en Firebase. El navegador es una caché.</p></div>
  </div></> : <>
   <section className="ep-validation-summary" aria-label="Estado de la revisión del Perfil">
    <p><strong>{selected.archivedAt ? 'Revisión archivada' : selected === active ? 'Revisión vigente' : 'Revisión no vigente'}{custody?.currentVersion ? ` · ${custody.currentVersion}` : ''}</strong></p>
    <p><strong>Validación técnica:</strong> {selected.status === 'validated' ? 'Validada por el equipo técnico' : 'Pendiente de validación técnica'}.
      {selected.status === 'validated' && <>{' '}{[
        selected.validatedBy || 'Responsable sin registrar',
        selected.validatedAt ? date(selected.validatedAt) : 'Fecha sin registrar',
      ].join(' · ')}</>}
    </p>
    {selected === active && selected.status === 'review' && <>
     <p>La validación se registra expresamente para esta revisión y queda asociada a la cuenta que la registra. Sus conclusiones y recomendaciones se aceptan con el Perfil.</p>
     {tab !== 'versions' && <button type="button" className="ea-act" onClick={()=>setTab('versions')}>Ir a Registrar validación técnica</button>}
    </>}
    {active && selected !== active && <button type="button" className="ea-act accion accion--consulta" onClick={()=>setSelectedId(active.id)}>Ver el estado de la revisión vigente</button>}
   </section>
   {compact ? <div className="ep-spaces" role="group" aria-label="Espacios del perfil">{spaces.map(([key,label,detail],index)=><button key={key} type="button" className={`ep-space hp-phase hp-phase--${(index % 6) + 1}`} aria-expanded={tab===key} onClick={()=>{setTab(current=>current===key?null:key);if(tab!==key)requestAnimationFrame(()=>document.querySelector('.ep-main')?.scrollIntoView({behavior:'smooth',block:'start'}));}}><strong>{label}</strong><span>{detail}</span></button>)}</div>
   : <nav className="ep-tabs ep-tabs--primary" aria-label="Espacios del perfil">{spaces.map(([key,label])=><button key={key} type="button" aria-current={tab===key?'page':undefined} onClick={()=>{setTab(key);requestAnimationFrame(()=>document.querySelector('.ep-main')?.scrollIntoView({behavior:'smooth',block:'start'}));}}>{label}</button>)}</nav>}
   {(!compact || tab!==null) && selected.reviewFlags && selected.reviewFlags.length > 0 && <div className="ep-review-flags" role="note"><strong>Para revisar en esta revisión</strong><ul>{selected.reviewFlags.map((f,i)=><li key={i}><b>{f.target}</b>: {f.reason}</li>)}</ul><small>Marcas del Actualizador de perfiles. No forman parte del texto publicado.</small></div>}
   {(!compact || tab==='versions') && <div className="ep-document-toolbar" aria-label="Acceso a archivos y versiones">
     <div className="ep-document-toolbar__top">
       <span><strong>Archivos y versiones</strong> · {selected.status==='validated'?'Validada':'En revisión'}{selected.archivedAt?' · Archivada':''}</span>
       {tab!=='versions'&&<button type="button" disabled={busy} onClick={()=>setTab('versions')}>Gestionar archivos y versiones</button>}
       {tab!=='versions'&&<button type="button" disabled={busy} onClick={edit}>Crear una nueva revisión</button>}
     </div>
     <div className="ep-document-toolbar__files">
       {files.map(file=><span key={file.id} className="ep-document-toolbar__file">
         <span>{file.name}</span>
         {file.mimeType==='application/pdf'&&fileUrls[file.id]&&<a href={fileUrls[file.id]} target="_blank" rel="noopener noreferrer">Abrir</a>}
         {fileUrls[file.id]&&<a href={fileUrls[file.id]} download={file.name}>Descargar</a>}
         {!fileUrls[file.id]&&<small>Verificando original…</small>}
       </span>)}
       {files.length===0&&<small>No hay archivos adjuntos a esta versión.</small>}
     </div>
   </div>}

   {tab==='compact'&&<main className="ep-main ep-main--profile"><ProfileCompactView profile={selected} {...(structure ? {structure} : {})} municipalityName={municipalityName} omitted={omitted} onPrint={printProduct}/></main>}
   {tab==='infographic'&&<main className="ep-main ep-main--profile"><ProfileInfographic profile={selected} {...(structure ? {structure} : {})} municipalityName={municipalityName} omitted={omitted} onPrint={printProduct}/></main>}
   {tab==='results'&&<main className="ep-main ep-main--profile">
    {custody?.distinctOriginal&&<p className="ep-review-flags" role="note"><strong>Original anterior a esta revisión.</strong> Los archivos adjuntos identifican la versión {custody.attachmentVersions.join(", ")}; la lectura actual corresponde a la revisión {custody.currentVersion}. El original no incorpora las transformaciones posteriores.</p>}
     {numericConflicts.map(c=><p className="ep-review-flags" role="alert" key={c.section}><strong>Incoherencia documental por cotejar.</strong> La tabla de la sección censal {c.section} presenta {c.displayed} como porcentaje exacto, mientras otro pasaje del Perfil dice que ese porcentaje no está publicado. No se modifica ninguna cifra automáticamente.</p>)}
    <div className="ep-complete-download pdp-noprint">
      <div><strong>Perfil de Salud Local completo</strong><span>Datos, interpretación, conclusiones y recomendaciones de esta versión. La exportación de COMPÁS no sustituye el PDF original.</span></div>
      <button type="button" className="ep-primary" disabled={busy} onClick={exportProfilePdf}>↓ {structure ? 'Exportar Perfil a PDF' : 'Exportar resultados disponibles · PDF'}</button>
      {pdf && fileUrls[pdf.id] ? <a className="ep-original-download" href={fileUrls[pdf.id]} download={pdf.name}>↓ Descargar PDF original{custody?.distinctOriginal && custody.attachmentVersions.length ? ` (versión ${custody.attachmentVersions.join(", ")})` : ""} · {pdf.name}</a> : <span className="ep-help">PDF original no adjunto a esta versión.</span>}
    </div>
    <div ref={fullProfileRef}><ProfileResultsDashboard profile={selected} municipalityName={municipalityName} structure={structure} discarded={discarded} omitted={omitted} onOpenReader={anchor=>{setReaderAnchor(anchor);setTab('document');}}/></div></main>}
   {tab==='document'&&<main className="ep-main ep-main--document"><section className="ep-document-view"><h2>{selected.title}</h2>
    {selected.revisionOf&&<p className="ep-help">El texto puede contener cambios de esta revisión. Los archivos adjuntos siguen siendo los originales aportados.</p>}
    {structure ? <ProfileReader key={selected.id} structure={structure} title={selected.title} pdf={originalPdf} discarded={discarded} omitted={omitted} onExport={exportProfilePdf}/>
     : originalPdf ? <ProfileOriginalPdf pdf={originalPdf}/>
     : <p>No hay texto extraíble. Consulta el archivo original o incorpora una transcripción.</p>}
   </section></main>}
   {tab==='updater'&&onRunProfileUpdates&&<main className="ep-main ep-main--statistics"><ProfileUpdaterPanel key={maintenanceRequest?.nonce} initialKinds={maintenanceRequest?.kinds} municipalities={updaterMunicipalities??[]} currentId={municipalityId} onRun={onRunProfileUpdates}/></main>}
   {tab==='versions'&&<main className="ep-main ep-main--management">
    {traceAudit && <details>
      <summary>Comprobaciones automáticas de trazabilidad</summary>
      <p>Revisión seleccionada: {selected.title}. Los avisos requieren cotejo con las fuentes.</p>
      <p>{traceAudit.orphaned.length} vínculos a conclusiones inexistentes · {traceAudit.duplicateIndicators.length} fichas con datos y referencia repetidos · {traceAudit.missingMetadata.length} fichas vinculadas sin fuente o periodo declarado.</p>
      <ul>{[...traceAudit.links].map(([id, results]) => <li key={id}>{id}: {results.length} indicadores vinculados</li>)}</ul>
      {traceAudit.orphaned.length > 0 && <ul>{traceAudit.orphaned.map(({result, conclusionId}) => <li key={result.id + conclusionId}>{result.title} → {conclusionId}</li>)}</ul>}
      {traceAudit.duplicateIndicators.length > 0 && <ul>{traceAudit.duplicateIndicators.map(result => <li key={result.id}>Posible duplicado: {result.title} · {result.period}</li>)}</ul>}
      {traceAudit.missingMetadata.length > 0 && <ul>{traceAudit.missingMetadata.map(result => <li key={result.id}>Fuente o periodo sin declarar: {result.title}</li>)}</ul>}
    </details>}

    <section className="ep-management-upload"><div><p className="ep-eyebrow">ADMINISTRACIÓN DOCUMENTAL</p><h2>Gestionar el perfil de {municipalityName}</h2><p>Para incorporar una revisión, selecciona conjuntamente su PDF original y su paquete JSON de resultados. Se conservará la versión anterior y la nueva quedará en revisión, sin validación automática.</p></div><button type="button" className="ep-primary" disabled={busy} onClick={()=>fileInput.current?.click()}>↑ Incorporar nueva revisión</button></section>
    {selected.id===library.activeId&&selected.status==='review'&&<section className="ep-validation"><div><h3>Revisión técnica</h3><p>Registra la validación cuando el equipo técnico haya revisado esta versión. Quedará vinculada a tu cuenta y a la fecha del registro.</p>{structureIssues.length>0&&(()=>{const issues=structureIssues;return <p role="note" className="ep-validation__blocked"><strong>No se puede validar todavía: estructura incompleta.</strong> {issues.join(' ')} Lo exigen el Art. 16 quater y el 17 ter de la metodología.</p>;})()}</div><button className="accion accion--decision" disabled={busy||structureIssues.length>0} onClick={()=>{if(structureIssues.length){setError(structureIssues.join(' '));return;}if(!authorName.trim()){setError('Identifícate para registrar la validación.');return;}if(window.confirm('¿Registrar la validación técnica de esta versión con tu cuenta?'))void commit(validateProfileRevision(library,selected.id,authorName,new Date().toISOString()),'Validación técnica registrada en Firebase.');}}>Registrar validación técnica</button></section>}
    {selected.id===library.activeId&&selected.status==='validated'&&<section className="ep-validation ep-validation--withdraw"><div><h3>Retirar la validación</h3><p>La revisión vuelve a «en revisión», tal como estaba: se conservan el texto y la elección, que se puede cambiar de nuevo. La retirada queda registrada con tu cuenta y la fecha, y la revisión se puede volver a validar. Mientras no se valide de nuevo, la priorización, el Plan y el documento del Plan Local de Salud declaran que el Perfil vigente no está validado.</p>{(selected.validationHistory?.length??0)>0&&<ol className="ep-validation__history">{selected.validationHistory!.map((e,i)=><li key={i}>{e.action==='validated'?'Validada':'Validación retirada'} por {e.by} · {new Date(e.at).toLocaleString('es-ES')}</li>)}</ol>}</div><button className="accion accion--borrado" type="button" disabled={busy} onClick={()=>{if(!authorName.trim()){setError('Identifícate para retirar la validación.');return;}if(window.confirm(`¿Retirar la validación técnica de «${selected.title}»? Podrás volver a validarla.`))void commit(withdrawProfileValidation(library,selected.id,authorName,new Date().toISOString()),'Validación retirada y registrada en Firebase.');}}>Retirar la validación</button></section>}
    {selected.id===library.activeId&&<ProfileCoreWarning profile={selected} busy={busy} authorName={authorName} onError={setError} onOpenUpdater={onRunProfileUpdates?()=>setTab('updater'):undefined} onChange={(next,msg)=>void commit({...library,profiles:library.profiles.map(x=>x.id===next.id?next:x)},msg)}/>}
    <div className="ep-management-grid"><aside className="ep-document-card"><p className="ep-eyebrow">DOCUMENTO DE REFERENCIA</p>
    <div className="ep-cover"><span>COMPÁS</span><div><small>{municipalityName}</small><h2>{selected.title}</h2><p>{selected.period||'Periodo no declarado'}</p></div><small>PERFIL DE SALUD LOCAL</small></div>
    <p className="ep-status">{selected.id===library.activeId?'Versión de referencia':'Revisión no vigente'} · {selected.status==='validated'?'Validada técnicamente':'En revisión'}</p>
    <dl className="ep-metadata"><div><dt>Autoría</dt><dd>{selected.author||'No declarada'}</dd></div><div><dt>Incorporación</dt><dd>{date(selected.createdAt)}</dd></div>{selected.validatedBy&&<div><dt>Validación</dt><dd>{selected.validatedBy} · {date(selected.validatedAt!)}</dd></div>}</dl>
    {custody&&<section className="ep-review-flags" aria-label="Control documental de esta revisión"><strong>Origen y cadena de revisiones</strong><p>Revisión actual: {custody.currentVersion??"sin número identificable"}. {custody.distinctOriginal?"Los archivos originales adjuntos son de una revisión anterior y no contienen los cambios posteriores.":"La coincidencia de nombres no certifica la equivalencia del original y esta lectura."}</p><p>Revisiones conservadas como registros en esta biblioteca: {library.profiles.length}. {custody.declaredRevisions.length>0?`Revisiones mencionadas en las notas: ${custody.declaredRevisions.join(", ")}.`:"No constan revisiones anteriores citadas en las notas estructuradas."}</p>{custody.missingRevisions.length>0&&<p><strong>No constan como registros independientes:</strong> {custody.missingRevisions.join(", ")}. Su mención textual no permite recuperar ni comparar sus contenidos exactos.</p>}{numericConflicts.map(c=><p key={c.section}><strong>Cifra pendiente de cotejo:</strong> sección {c.section}, porcentaje {c.displayed}; otra parte del documento declara que ese valor exacto no está publicado.</p>)}</section>}
     <div className="ep-file-actions"><button type="button" disabled={busy} onClick={()=>void exportRevision()}>↓ Descargar esta revisión · Word</button>{files.map(file=><a key={file.id} aria-disabled={!fileUrls[file.id]} href={fileUrls[file.id]} download={file.name}>↓ Descargar original · {file.name}</a>)}
     {selected.text&&<button type="button" onClick={()=>download(new Blob([selected.text],{type:'text/plain;charset=utf-8'}),`${selected.title}.txt`)}>↓ Descargar texto de esta revisión</button>}
     <button type="button" onClick={()=>download(new Blob([JSON.stringify(externalProfilePackage(selected),null,2)],{type:'application/json'}),`${selected.title}-resultados.json`)}>↓ Descargar paquete de trabajo (JSON)</button>
     <button type="button" onClick={()=>download(new Blob([JSON.stringify(externalProfileCustodyCopy(selected,library),null,2)],{type:'application/json'}),`${selected.title}-custodia.json`)}>↓ Descargar copia privada de custodia (JSON)</button>
     <p className="ep-help">Ambos JSON conservan todas las propuestas; la copia de custodia incluye decisiones y metadatos de esta revisión. No son versiones institucionales publicables.</p>
    </div><button className="ep-primary" disabled={busy} onClick={edit}>Crear una nueva revisión</button>
    <p className="ep-help">Los archivos originales adjuntos no se modifican. Las ediciones nuevas se registran aparte; una revisión anterior solo puede recuperarse si continúa conservada en esta biblioteca. No se reconstruye a partir de sus menciones textuales.</p>
   </aside>
    <section className="ep-versions"><p className="ep-eyebrow">HISTORIAL CONSERVADO EN FIREBASE</p><h2>Versiones del perfil</h2><p className="ep-version-summary" role="status">{library.profiles.length} versiones · {library.activeId?1:0} vigente{library.activeId?'':'s'} · {library.profiles.length} eliminables. <strong>Eliminar</strong> está disponible incluso en la versión vigente; <strong>Archivar</strong> solo en las no vigentes. Ninguna acción se realiza sin confirmación y guardado remoto.</p>{[...library.profiles].reverse().map(p=><article key={p.id}><div><h3>{p.title}</h3><p>{date(p.createdAt)} · {p.author||'Autoría no declarada'} · {p.status==='validated'?'Validada':'En revisión'}{p.id===library.activeId?' · Vigente':''}{p.archivedAt?' · Archivada':''}</p><ProfileMethodologyAudit profile={p} library={library} workspace={auditWorkspace}/><details><summary>Vigencia y formatos de esta revisión</summary><p>Comparación con descarga guardada; no altera la versión histórica.</p><ul>{versionChecks.get(p.id)?.checks.map(c=><li key={c.kind}>{c.kind}: {c.state==="changes"?"diferencias":c.state==="unchanged"?"sin diferencias":"no comprobable"}</li>)}</ul><p>Texto navegable y PDF generado: {p.text.trim()?"misma fuente de texto; salida no cotejada":"sin texto"} · Perfil en datos: {p.results.length} resultados de esta revisión · PDF original: {library.attachments.some(a=>p.attachmentIds.includes(a.id)&&a.mimeType==="application/pdf")?"conservado; equivalencia no certificada":"no adjunto"}.</p></details>{p.revisionLog?.length?<details className="ep-revision-log"><summary>Cambios aplicados por COMPÁS ({p.revisionLog.length})</summary><ol>{p.revisionLog.map((n,i)=><li key={i}>{n}</li>)}</ol></details>:null}</div><div className="ep-actions"><button className="accion accion--consulta" onClick={()=>{setSelectedId(p.id);setTab('document');}}>Consultar versión</button>{p.id!==library.activeId&&!p.archivedAt&&<button disabled={busy} onClick={()=>void commit({...library,activeId:p.id},'Versión vigente actualizada en Firebase.').then(ok=>{if(ok)setSelectedId(p.id);})}>Establecer como vigente</button>}
      {p.id!==library.activeId&&!p.archivedAt&&<button disabled={busy} onClick={()=>void archiveVersion(p)}>Archivar versión</button>}
      <button type="button" className="ep-delete-version accion accion--borrado" aria-label={`Eliminar versión de ${p.title}${p.id===library.activeId?' (vigente)':''}`} title="Eliminar definitivamente esta versión con confirmación" disabled={busy} onClick={()=>void deleteVersion(p)}>Eliminar versión</button></div></article>)}</section></div>

   </main>}
  </>}
  {!draft&&(compact ? <details className={`ep-access hp-phase hp-phase--${selected ? Math.min(spaces.length, 5) + 1 : 2}`}><summary><strong>Comprobar PDF original</strong><span>Cotejar un PDF con los registros, sin guardar</span></summary><div className="ep-access__body"><ProfileOriginalVerifier key={municipalityId} library={library}/></div></details> : <ProfileOriginalVerifier key={municipalityId} library={library}/>)}
  {(legacyProfiles.length>0||legacyText)&&<details className={compact ? "ep-legacy ep-access hp-phase hp-phase--3" : "ep-legacy"}>{compact ? <summary><strong>Perfiles anteriores de COMPÁS</strong><span>Legado conservado, no vigente</span></summary> : <summary>Consultar perfiles anteriores de COMPÁS · legado conservado</summary>}<p>Estos documentos históricos se conservan. No se regeneran ni se convierten automáticamente en el perfil externo vigente.</p>{legacyText&&<details><summary>Texto del perfil anterior</summary><p className="ep-legacy-text">{legacyText}</p></details>}{legacyProfiles.map(a=><details key={a.id}><summary>{a.portada.municipalityName} · {a.artifactVersion}</summary><PSLCArtifactViewer artifact={a}/></details>)}</details>}
  {(!compact || tab!==null || draft) && <footer className="ep-footnote">Documento elaborado fuera de COMPÁS · Contenido y gráficos trazables a su versión · Conservación completa en Firebase</footer>}
 </section>;
}
