import { ImplementationResources } from "./ImplementationResources";
import { buildDefinitiveActionPlanProjection } from "../../domain/action-plan-catalog/DefinitiveActionPlanProjection";
import { compasPlanDraft } from "../../application/action-plan/compasPrioritisation";
import { EVALUATION_RESPONSIBLES, PRESELECTED_RESPONSIBLE, acceptPreselectedChoices, evaluationChoiceOptions, frameworkFromChoices, keepPreviousNarrative, preselectedChoice } from "../../domain/action-plan-catalog/evaluationChoices";
import type { EvaluationObjectiveChoice } from "../../domain/health-plan/LocalHealthPlanDocument";
import type { IndicatorWorksheet } from "../../domain/action-plan-catalog/IndicatorWorksheet";
import { actionPlanElementCode } from "../../domain/action-plan-catalog/ActionPlanNotation";
import type { ReactNode } from "react";
import { getSupportDocument, type SupportDocument } from "../../domain/strategy/SupportDocuments";
import { repertoireEntry } from "../../domain/strategy/StrategicRepertoire";
import { documentAccessUrl } from "./documentAccessUtils";
import type { ActionPlanCatalogModule, CatalogElementProvenance, CatalogGeneralObjectiveTemplate, CatalogSpecificObjectiveTemplate } from "../../domain/action-plan-catalog/ActionPlanCatalog";
import { planDecisionWithStatus } from "../../domain/action-plan-catalog/PlanPreparationDraft";
import {
  evaluationFrameworkStatus,
  cleanActionPlanProposalText,
  cleanObsoleteActionPlanProgramLabels,
  consolidatedTextFor,
  excludedByAncestor,
  plainProposalText,
  proposalBlocks,
  proposalObjectiveTexts,
  proposalStrategicText,
  proposedTextFor,
  type PlanPreparationDecision,
  type PlanPreparationDraft,
  type PlanPreparationReview,
  type PlanPreparationReviewDecision,
  type PlanPreparationReviewStatus,
} from "../../domain/action-plan-catalog/PlanPreparationDraft";

export function ProposalText({text}: {text: string}) {
  return <>{text.split(/(\*\*.*?\*\*)/g).map((part, i) => part.startsWith("**") ? <strong key={i}>{part.slice(2,-2)}</strong> : part)}</>;
}

const PROVENANCE_LABEL = { literal: "Literal", adaptado: "Adaptado", propio: "Propio de COMPÁS" } as const;
/** Procedencia declarada del elemento del catálogo (fuente y tipo), si la tiene. */
function ElementProvenance({ p }: { p?: CatalogElementProvenance }) {
  if (!p) return null;
  const docs = (p.documents ?? []).map(getSupportDocument).filter((d): d is NonNullable<typeof d> => d !== undefined);
  return <p className="pcm-element-provenance" data-provenance={p.kind}>
    <span>Procedencia · {PROVENANCE_LABEL[p.kind]}</span> {p.source}
    {p.via && <> <em>Tomado del {p.via}.</em></>}
    {docs.length > 0 && <> Documentación: {docs.map((d, i) => <span key={d.id} className="pcm-support-doc">{i > 0 && " · "}<SupportDocumentLink doc={d}/></span>)}</>}
  </p>;
}

/** Enlace al documento de apoyo: el PDF conservado en COMPÁS o su dirección pública. */
export function SupportDocumentLink({ doc }: { doc: SupportDocument }) {
  const href = doc.location.kind === "compas" ? documentAccessUrl(doc.location.path) : doc.location.url;
  if (!href) return <>{doc.shortName}</>;
  return <a href={href} target="_blank" rel="noopener noreferrer" title={`${doc.title} · ${doc.period}`}>{doc.shortName}</a>;
}

const SAVED_STATUS_LABEL: Record<PlanPreparationDecision["status"], string> = {
 pending: "Pendiente", included: "Incluido", modified: "Modificado", excluded: "Excluido",
};

/** Redacción guardada de un borrador que no puede abrirse para editar: se muestra tal cual, en solo lectura. */
function SavedDraftReadOnly({draft}: {draft: PlanPreparationDraft}) {
 const entries = Object.entries(draft.decisions);
 if (!entries.length) return <p className="panel-note">El borrador guardado no contiene decisiones.</p>;
 return <details className="pcm-legacy-draft__saved">
  <summary>Redacción guardada · versión {draft.version} · {draft.updatedAt.slice(0, 10)} · solo lectura</summary>
  <p className="panel-note">Códigos y textos tal como se guardaron. Para volver a editarlo hace falta revisar su compatibilidad con la versión vigente del catálogo.</p>
  <dl>{entries.map(([code, decision]) => <div key={code}>
   <dt>{code} · {SAVED_STATUS_LABEL[decision.status]}</dt>
   <dd>{decision.text ?? decision.sourceText}{decision.text && decision.text !== decision.sourceText && <small> Texto de partida: {decision.sourceText}</small>}</dd>
  </div>)}</dl>
 </details>;
}

export function PlanPreparationPanel({module, municipalityId, municipalityName, draft, onChange, review, onReviewChange, canEditProposal=true, canReview=false, reviewIsCurrent=true, renderWorksheet, worksheets, persistenceMessage, adoption, adoptedByCompas = false, compasObjectiveCodes, priorityTitles = []}: {
 /** Relación de la línea con la decisión del Grupo Motor; sin valor, no se muestra. */
 adoption?: "adopted" | "consultation";
 /** La adopción procede de la propuesta de Plan de Acción de COMPÁS aceptada, no de una decisión del Grupo Motor. */
 adoptedByCompas?: boolean;
 /** Preselección COMPÁS de objetivos (tabla de correspondencias validada); se ofrece mientras la línea no tenga decisiones. */
 compasObjectiveCodes?: readonly string[];
 priorityTitles?: readonly string[];
 persistenceMessage?: string;
 /** Nombre visible del ámbito; si falta, se usa su identificador. */
 municipalityName?: string;
 module: ActionPlanCatalogModule;
 municipalityId: string;
 draft?: PlanPreparationDraft;
 onChange: (draft: PlanPreparationDraft) => void;
 review?: PlanPreparationReview;
 onReviewChange?: (review: PlanPreparationReview) => void;
 canEditProposal?: boolean;
 canReview?: boolean;
 reviewIsCurrent?: boolean;
 worksheets?: readonly IndicatorWorksheet[];
 renderWorksheet: (module: ActionPlanCatalogModule, general: CatalogGeneralObjectiveTemplate, specific: CatalogSpecificObjectiveTemplate) => ReactNode;
}) {
 if (draft && (draft.municipalityId !== municipalityId || draft.moduleId !== module.id || draft.version !== module.version)) {
  return <section className="pcm-legacy-draft">
   <p role="alert">La versión del borrador requiere revisión de compatibilidad. Se conserva sin modificar y no se puede editar.</p>
   <SavedDraftReadOnly draft={draft} />
  </section>;
 }
 const selectedIndicators = buildDefinitiveActionPlanProjection(municipalityId, [module], draft ? [draft] : [])[0]?.rows ?? [];
 const evaluationOptions = selectedIndicators.map(({specific}) => {
  const sheet = worksheets?.find(item => item.context.municipalityId === municipalityId &&
   item.context.moduleId === module.id && item.context.moduleVersion === module.version &&
   item.context.indicatorCode === specific.indicator.code);
  const baseline = sheet?.baselineValues?.map(value =>
   `${value.series}: ${typeof value.value === "number" ? value.value.toLocaleString("es-ES") : value.value} (${value.period}, ${value.source})`).join(" · ");
  return evaluationChoiceOptions(module, specific, baseline || undefined);
 });
 const requiredObjectives = evaluationOptions.map(o => o.code);

 const fourBlocks = module.generalObjectives.length === 4 && module.generalObjectives.every(general => Boolean(general.thematicBlockName));
 const literal = module.strategicObjectiveProvenance?.kind === "literal";
 const consultation = adoption === "consultation";
 const directTerritorialEdit = (canEditProposal && !canReview) || consultation;
 const emphasized = (text: string) => cleanActionPlanProposalText([proposalStrategicText, ...Object.values(proposalObjectiveTexts), ...proposalBlocks.map(b => b.text)].find(candidate => plainProposalText(candidate) === cleanActionPlanProposalText(text)) ?? text);
 const territorialText = (id: string, text: string) => literal ? text : draft?.decisions[id]?.status === "modified" ? cleanActionPlanProposalText(draft.decisions[id].text ?? text) : emphasized(text);
 const consolidatedText = (id: string, text: string) => literal ? text : consolidatedTextFor(text, draft?.decisions[id], reviewIsCurrent ? review?.decisions[id] : undefined);
 const sourceTextById = new Map<string, string>([[module.id, cleanActionPlanProposalText(module.strategicObjective)]]);
 for (const general of module.generalObjectives) {
  sourceTextById.set(general.code, cleanActionPlanProposalText(general.title));
  for (const specific of general.specificObjectives) {
   sourceTextById.set(specific.code, cleanActionPlanProposalText(specific.title));
   sourceTextById.set(specific.indicator.code, cleanActionPlanProposalText(specific.indicator.title));
  }
 }

 function emitDraftPatch(patch: Partial<Pick<PlanPreparationDraft, "unaddressedNeeds" | "evaluationFramework">>) {
  onChange({
   ...draft,
   municipalityId,
   moduleId: module.id,
   version: module.version,
   updatedAt: new Date().toISOString(),
   decisions: {...draft?.decisions},
   unaddressedNeeds: draft?.unaddressedNeeds,
   evaluationFramework: draft?.evaluationFramework,
   ...patch,
  });
 }

 function updateEvaluationChoice(code: string | null, field: keyof EvaluationObjectiveChoice | "responsible", value: string) {
  const previous = draft?.evaluationFramework;
  const choices: Record<string, EvaluationObjectiveChoice> = {...(previous?.objectiveChoices ?? {})};
  let responsible = previous?.objectiveChoices ? previous.evaluationResponsible : "";
  if (field === "responsible") responsible = value;
  else if (code) choices[code] = {...choices[code], [field]: value || undefined};
  emitDraftPatch({evaluationFramework: keepPreviousNarrative(frameworkFromChoices(evaluationOptions, choices, responsible), draft?.evaluationFramework)});
 }

 function updateDraftDecision(id: string, source: string, status: PlanPreparationDecision["status"], textOverride?: string, ancestors: string[] = []) {
  if (literal && status === "modified") return;
  const decisions = {...draft?.decisions};
  const cleanSource = literal ? source : cleanActionPlanProposalText(source);
  if (status === "included" || status === "modified") {
   for (const ancestorId of ancestors) {
    const previousAncestor = decisions[ancestorId];
    if (previousAncestor?.status === "included" || previousAncestor?.status === "modified" || previousAncestor?.status === "excluded") continue;
    decisions[ancestorId] = {
     status: "included",
     sourceText: sourceTextById.get(ancestorId) ?? previousAncestor?.sourceText ?? ancestorId,
    };
   }
  }
  const previous = decisions[id];
  const next = literal ? { status, sourceText: source } : planDecisionWithStatus(previous, cleanSource, status,
   status === "modified" ? (textOverride ?? previous?.text ?? cleanSource) : undefined);
  onChange({
   ...draft,
   municipalityId,
   moduleId: module.id,
   version: module.version,
   updatedAt: new Date().toISOString(),
   decisions: {...decisions, [id]: next},
   unaddressedNeeds: draft?.unaddressedNeeds,
   evaluationFramework: draft?.evaluationFramework,
  });
 }

 function selectAgingObjective(general: {code: string; title: string}, objective: {code: string; title: string}, selected: boolean) {
  const decisions = {...draft?.decisions};
  if (selected) {
   decisions[module.id] = {status: "included", sourceText: module.strategicObjective};
   decisions[general.code] = {status: "included", sourceText: general.title};
  }
  decisions[objective.code] = {status: selected ? "included" : "excluded", sourceText: objective.title};
  onChange({
   ...draft,
   municipalityId,
   moduleId: module.id,
   version: module.version,
   updatedAt: new Date().toISOString(),
   decisions,
  });
 }

 function updateReview(id: string, source: string, patch: Partial<PlanPreparationReviewDecision>) {
  if (literal || !canReview || !onReviewChange) return;
  const proposal = proposedTextFor(draft?.decisions[id], source);
  const previous = reviewIsCurrent ? review?.decisions[id] : undefined;
  const next: PlanPreparationReviewDecision = {
   status: patch.status ?? previous?.status ?? "reformulated",
   sourceText: source,
   proposedText: draft?.decisions[id]?.status === "modified" ? proposal : undefined,
   consolidatedText: patch.consolidatedText ?? previous?.consolidatedText,
   reviewedAt: new Date().toISOString(),
  };
  onReviewChange({
   municipalityId,
   moduleId: module.id,
   sourceVersion: module.version,
   sourceDraftVersion: review?.sourceDraftVersion ?? 0,
   updatedAt: new Date().toISOString(),
   decisions: {...(reviewIsCurrent ? review?.decisions : {}), [id]: next},
  });
 }

 function reviewControl(id: string, source: string) {
  if (literal || !canReview) return null;
  const proposal = draft?.decisions[id];
  const hasTerritorialProposal = proposal?.status === "modified";
  const reviewed = reviewIsCurrent ? review?.decisions[id] : undefined;
  const status = reviewed?.status ?? "";
  const effective = consolidatedTextFor(source, proposal, reviewed);
  const sourceDiffersFromCurrent = effective !== source;
  return <fieldset className="pcm-admin-review">
   <legend>Edición administrativa · {actionPlanElementCode(module,id)}</legend>
   {!reviewIsCurrent && review && <p role="alert">La revisión guardada corresponde a una versión anterior. Debe revisarse de nuevo antes de consolidar.</p>}
   <p><strong>Texto vigente consolidado:</strong> {effective}</p>
   {sourceDiffersFromCurrent && <details className="pcm-trace"><summary>Ver texto fuente anterior</summary><p>{source}</p></details>}
   {hasTerritorialProposal && <p><strong>Redacción territorial:</strong> {proposedTextFor(proposal, source)}</p>}
   <label>Acción administrativa
    <select aria-label={`Revisión administrativa ${actionPlanElementCode(module,id)}`} value={status} onChange={e => {
     const value=e.target.value as PlanPreparationReviewStatus | "";
     if (!value) return;
     updateReview(id, source, {status:value, consolidatedText:value === "reformulated" ? (reviewed?.consolidatedText ?? (hasTerritorialProposal ? proposedTextFor(proposal, source) : effective)) : undefined});
    }}>
     <option value="">Sin cambio administrativo</option>
     {hasTerritorialProposal && <option value="accepted">Aceptar redacción territorial</option>}
     {hasTerritorialProposal && <option value="rejected">Rechazar redacción y mantener texto vigente</option>}
     <option value="reformulated">Modificar texto directamente</option>
    </select>
   </label>
   {status === "reformulated" && <label>Nueva redacción administrativa
    <textarea aria-label={`Nueva redacción administrativa ${actionPlanElementCode(module,id)}`} rows={3} value={reviewed?.consolidatedText ?? effective} onChange={e=>updateReview(id,source,{status:"reformulated",consolidatedText:e.target.value})}/>
   </label>}
  </fieldset>;
 }

 function control(id: string, source: string, ancestors: string[], alwaysShowEditor = false) {
  const cleanSource = cleanActionPlanProposalText(source);
  const decision = draft?.decisions[id];
  const excluded = excludedByAncestor(draft, ancestors);
  const stale = decision && cleanActionPlanProposalText(decision.sourceText) !== cleanActionPlanProposalText(source);
  const statusLabel = directTerritorialEdit ? `Estado del Plan · ${actionPlanElementCode(module,id)}` : `Selección de borrador · ${actionPlanElementCode(module,id)}`;
  const statusAriaLabel = directTerritorialEdit ? `Estado del Plan ${actionPlanElementCode(module,id)}` : `Selección de borrador ${actionPlanElementCode(module,id)}`;
  const textLabel = alwaysShowEditor
   ? `Redacción del objetivo general · ${actionPlanElementCode(module,id)}`
   : directTerritorialEdit ? `Redacción vigente · ${actionPlanElementCode(module,id)}` : `Nueva redacción · ${actionPlanElementCode(module,id)}`;
  // Preserve authored text exactly except for legacy campaign labels that are no longer part of the plan.
  const textareaText = cleanObsoleteActionPlanProgramLabels(decision?.text ?? cleanActionPlanProposalText(source));
  return <div className="pcm-decision">
   {!literal && alwaysShowEditor && <p className="panel-note"><strong>Propuesta inicial de objetivo general:</strong> {cleanSource}</p>}
   <label><span>{statusLabel}</span><select disabled={!canEditProposal} aria-label={statusAriaLabel} value={literal && decision?.status === "modified" ? "pending" : decision?.status ?? "pending"} onChange={e => updateDraftDecision(id, source, e.target.value as PlanPreparationDecision["status"], undefined, ancestors)}><option value="pending">{directTerritorialEdit ? "Sin incorporar" : "Pendiente"}</option><option value="included">Incluir</option><option value="excluded">Excluir</option>{!literal && <option value="modified">Modificar</option>}</select></label>
   {literal && decision?.status === "modified" && <p className="panel-note">Hay una redacción anterior guardada. Decide si incorporas el texto literal.</p>}
   {!literal && (decision?.status === "modified" || alwaysShowEditor) && canEditProposal && <label>{textLabel}<textarea aria-label={textLabel} value={textareaText} rows={3} onChange={e => updateDraftDecision(id, source, "modified", e.target.value, ancestors)}/>{alwaysShowEditor && textareaText !== cleanSource && <span className="pcm-save-row"><button type="button" onClick={() => updateDraftDecision(id, source, "modified", cleanSource, ancestors)} aria-label={`Usar propuesta inicial · ${actionPlanElementCode(module,id)}`}>Usar propuesta inicial</button></span>}{!textareaText.trim() && <p role="alert">Completa la redacción.</p>}<span className="panel-note">{alwaysShowEditor && decision?.status !== "modified" ? "Propuesta inicial del objetivo general. Si la editas, tu redacción pasa a ser la vigente y se guarda en el expediente al escribir." : directTerritorialEdit ? "La nueva redacción pasa a ser el texto vigente de este territorio y se guarda en su expediente al escribir." : "La redacción queda registrada en el expediente al escribir."}</span></label>}
   {!literal && decision?.status === "modified" && !canEditProposal && <p className="panel-note"><strong>Redacción territorial:</strong> {proposedTextFor(decision, source)}</p>}
   {excluded && <p className="panel-note">Fuera del Plan porque un elemento superior está excluido. Se conservan la elección individual, la ficha y las actuaciones.</p>}
   {stale && <p role="status">La referencia de partida ha cambiado. Se conserva la redacción territorial anterior para que pueda revisarse.</p>}
   {reviewControl(id, source)}
  </div>;
 }

 function applyModuleSelection(status: "included" | "excluded") {
  if (!canEditProposal) return;
  const decisions = {...draft?.decisions};
  const select = (id: string, source: string) => {
   // Preserve explicit municipal adaptations when including a complete module.
   const existing = decisions[id];
   if (!literal && status === "included" && existing?.status === "modified") return;
   decisions[id] = literal ? { status, sourceText: source } : planDecisionWithStatus(existing, cleanActionPlanProposalText(source), status);
  };
  select(module.id, module.strategicObjective);
  for (const general of module.generalObjectives) {
   select(general.code, general.title);
   for (const specific of general.specificObjectives) {
    select(specific.code, specific.title);
    select(specific.indicator.code, specific.indicator.title);
   }
  }
  onChange({
   ...draft,
   municipalityId,
   moduleId: module.id,
   version: module.version,
   updatedAt: new Date().toISOString(),
   decisions,
   unaddressedNeeds: draft?.unaddressedNeeds,
   evaluationFramework: draft?.evaluationFramework,
  });
 }

 const supportDocs = (module.supportDocumentIds ?? []).map(getSupportDocument).filter(doc => doc !== undefined);
 const specificCount = module.generalObjectives.reduce((sum, general) => sum + general.specificObjectives.length, 0);
 const framework = evaluationFrameworkStatus(draft?.evaluationFramework, requiredObjectives);
 const noDecisions = !draft || Object.values(draft.decisions).every(d => d.status === "pending");
 const compasCodes = new Set(compasObjectiveCodes ?? []);
 const compasOffered = !consultation && canEditProposal && noDecisions && compasCodes.has(module.id);
 const compasSpecifics = module.generalObjectives.flatMap(g => g.specificObjectives).filter(sp => compasCodes.has(sp.code));
 function acceptCompasObjectives() {
  const proposal = compasPlanDraft(module, municipalityId, compasCodes, new Date().toISOString());
  onChange({...proposal, unaddressedNeeds: draft?.unaddressedNeeds, evaluationFramework: draft?.evaluationFramework});
 }
 const legacyFramework = draft?.evaluationFramework && !draft.evaluationFramework.objectiveChoices ? draft.evaluationFramework : draft?.evaluationFramework?.previousNarrative;
 const legacyReplaced = Boolean(draft?.evaluationFramework?.objectiveChoices);
 const evaluationReference = module.evaluationReference;
 const referenceObjective = evaluationReference && repertoireEntry(evaluationReference.objective);
 const referenceIndicator = evaluationReference && repertoireEntry(evaluationReference.indicator);
 const referenceDocument = getSupportDocument(referenceObjective?.document ?? referenceIndicator?.document ?? "");
 const frameworkStateKey = consultation ? "consultation" : framework.state;
 const frameworkLabel = consultation ? "No exigible: la línea no forma parte del Plan" : framework.state === "complete" ? "Completo" : framework.state === "missing" ? "Sin definir · exigible para validar el Plan" : `Incompleto · falta ${framework.missing.join(", ")}`;
 const frameworkAcceptable = canEditProposal && !consultation && framework.state !== "complete" && evaluationOptions.length > 0;
 return <article className="workspace-panel pcm-preparation">
  {/* Visible sin abrir la línea (13/12/2026): el marco incompleto se resuelve aquí con un clic. */}
  {frameworkAcceptable && <div className="pcm-compas-preselection" role="status">
   <p><strong>Marco de evaluación pendiente en «{module.title}».</strong> COMPÁS preselecciona en los menús, para cada uno de los {evaluationOptions.length} objetivos incluidos, la pregunta del semáforo, la medición al cierre de cada año y la línea base de la ficha del indicador, y la coordinación del Grupo Motor como responsable.{legacyFramework && !legacyReplaced ? " El marco anterior en texto libre se conserva como historial." : ""} Se puede cambiar después menú a menú.</p>
   <button type="button" className="tp-panel__open-btn accion accion--decision" onClick={() => emitDraftPatch({evaluationFramework: acceptPreselectedChoices(evaluationOptions, draft?.evaluationFramework)})}>Aceptar preselección COMPÁS del marco</button>
  </div>}
  <details className="pcm-line-fold">
  <summary className="pcm-line-fold__summary">
   <span className="eyebrow">Línea estratégica</span>
   <strong>{module.title}</strong>
   <small>{module.generalObjectives.length} objetivos generales · {specificCount} objetivos específicos e indicadores</small>
   {adoption && <span className="pcm-line-fold__adoption" data-adoption={adoption}>{consultation ? "Solo consulta" : adoptedByCompas ? "Propuesta de Plan de Acción de COMPÁS aceptada" : "Adoptada por el Grupo Motor"}</span>}
   {!consultation && <span className={`pcm-framework-state pcm-framework-state--${frameworkStateKey}`}>Marco de evaluación: {frameworkLabel}</span>}
  </summary>
  <header className="pcm-editorial-header">
   <p className="eyebrow">{consultation ? "Plan de Acción · solo consulta" : directTerritorialEdit ? "Plan de Acción · edición territorial directa" : "Preparación del Plan · borrador editable"}</p>
   <h2>{module.title}</h2>
   {priorityTitles.length > 0 && <p className="pcm-trace"><strong>Se apoya en:</strong> {priorityTitles.join(" · ")}</p>}
   <p className="pcm-provenance">{module.sourceLabel}<br /><span>Versión de referencia · {module.sourceDate}</span></p>
   {module.cautions.length > 0 && <details className="pcm-guidance-fold"><summary>Alcance de la línea</summary><ul>{module.cautions.map(caution => <li key={caution}>{caution}</li>)}</ul></details>}
   {supportDocs.length > 0 && <p className="pcm-element-provenance">Documentos de apoyo: {supportDocs.map((doc, i) => <span key={doc.id} className="pcm-support-doc">{i > 0 && " · "}<SupportDocumentLink doc={doc}/></span>)}</p>}
  </header>
  {compasOffered && <div className="pcm-compas-preselection" role="status">
   <p><strong>Preselección COMPÁS.</strong> {compasSpecifics.length
    ? `La tabla de correspondencias validada relaciona esta línea con ${compasSpecifics.length} objetivo${compasSpecifics.length === 1 ? "" : "s"} específico${compasSpecifics.length === 1 ? "" : "s"}: ${compasSpecifics.map(sp => actionPlanElementCode(module, sp.code)).join(", ")}. Al aceptarla entran con su indicador; el resto queda excluido y se puede incluir después.`
    : "La tabla de correspondencias validada relaciona esta línea sin precisar objetivos: al aceptarla entran todos, con sus indicadores."}</p>
   <button type="button" className="tp-panel__open-btn accion accion--decision" onClick={acceptCompasObjectives}>Aceptar preselección COMPÁS</button>
  </div>}
  {consultation && <p className="panel-note">El Grupo Motor no ha adoptado esta línea. Puedes consultar sus objetivos, indicadores y fichas; para incorporarla al Plan, el Grupo Motor debe adoptarla en «Priorización».</p>}
  {!consultation && <details className="pcm-guidance-fold"><summary>Cómo revisar y editar</summary>
  <aside className="pcm-guidance" aria-label="Cómo revisar la propuesta">
   <p><strong>{directTerritorialEdit ? "Edición directa del territorio" : canReview ? "Edición y revisión administrativa" : "Cómo revisar el Plan"}</strong></p>
   {literal ? <><p>Incluye o excluye objetivos e indicadores sin alterar su redacción literal. Las fichas de medida se desarrollan aparte.</p><p>Estas elecciones no constituyen aprobación del Grupo Motor.</p></> : directTerritorialEdit ? <><p>Selecciona, excluye o modifica objetivos e indicadores. Cuando modificas una redacción, <strong>ese texto pasa a ser el vigente para este territorio</strong>; no queda pendiente de una revisión administrativa posterior.</p><p>La eventual aprobación del Grupo Motor es una fase distinta y posterior.</p></> : canReview ? <><p>Puedes modificar directamente cualquier objetivo o indicador y guardar la nueva redacción como texto consolidado.</p><p>La consolidación administrativa <strong>no constituye aprobación del Grupo Motor</strong>.</p></> : <><p>Selecciona y modifica los elementos del Plan.</p><p>Estas elecciones <strong>no constituyen aprobación del Grupo Motor</strong>.</p></>}
  </aside>
  </details>}
  <section className="pcm-strategic" aria-label="Objetivo estratégico vigente">
   <h3>{directTerritorialEdit ? "Objetivo estratégico vigente" : "Objetivo estratégico propuesto"}</h3>
   <p><ProposalText text={canReview ? consolidatedText(module.id, module.strategicObjective) : territorialText(module.id, module.strategicObjective)}/></p>
   <ElementProvenance p={module.strategicObjectiveProvenance}/>
  </section>
  {canEditProposal && <div className="pcm-bulk-actions" role="group" aria-label={`Incorporación de propuestas de ${module.title}`}>
   <button type="button" onClick={() => applyModuleSelection("included")}>{directTerritorialEdit ? "Incluir todos sus objetivos e indicadores" : "Incorporar módulo completo al borrador"}</button>
   <button type="button" onClick={() => applyModuleSelection("excluded")}>{directTerritorialEdit ? "Excluir todos sus objetivos e indicadores" : "Excluir módulo del borrador"}</button>
   <p className="panel-note">Las decisiones se guardan en el expediente de {municipalityName ?? municipalityId}. {literal ? "La redacción literal se mantiene." : "Al incluirlos todos se respetan las redacciones modificadas."} Qué líneas entran en el Plan lo decide el Grupo Motor en «Priorización»; aquí se eligen sus objetivos e indicadores. El catálogo es común a todos los expedientes: no trae datos de seguimiento ni acuerdos de ningún territorio, y no aprueba el Plan.</p>
  </div>}
  {control(module.id, module.strategicObjective, [])}
  {fourBlocks && literal && <fieldset className="pcm-tree-module">
   <legend>Elegir objetivos específicos</legend>
   <div className="pcm-tree-branches">
    {module.generalObjectives.flatMap(general => general.specificObjectives.map(specific => {
     const selected = draft?.decisions[specific.code]?.status === "included" &&
      !excludedByAncestor(draft, [module.id, general.code]);
     return <label className="pcm-tree-node pcm-tree-node--objective" key={specific.code}>
      <span className="pcm-tree-node__label">{general.thematicBlockName} · {specific.displayCode ?? specific.code}</span>
      <input type="checkbox" checked={selected} disabled={!canEditProposal}
       onChange={event => selectAgingObjective(general, specific, event.target.checked)} />{" "}{specific.title}
     </label>;
    }))}
   </div>
  </fieldset>}
  {module.generalObjectives.map(general => {
   const sourceGeneral = general.title;
   const visibleGeneral = canReview ? consolidatedText(general.code, sourceGeneral) : territorialText(general.code, sourceGeneral);
   return <details className="pcm-general" key={general.code}>
    <summary>{(fourBlocks ? general.thematicBlockName : undefined) ?? `${general.displayCode ?? general.code} · ${visibleGeneral}`}</summary>
    {draft?.decisions[general.code]?.status === "pending" && <p className="panel-note">Bloque pendiente de revisión.</p>}
    <p><strong>Objetivo general · {actionPlanElementCode(module,general.code)}:</strong> <ProposalText text={visibleGeneral}/></p>
    <ElementProvenance p={general.provenance}/>
    {general.thematicBlockName === "Soledad no deseada" && <ImplementationResources theme={general.thematicBlockName}/>}
    {control(general.code, sourceGeneral, [module.id], true)}
    {general.specificObjectives.map(specific => {
     const indicator = specific.indicator;
     const sourceSpecific = specific.title;
     const sourceIndicator = indicator.title;
     const visibleSpecific = canReview ? consolidatedText(specific.code, sourceSpecific) : territorialText(specific.code, sourceSpecific);
     const visibleIndicator = canReview ? consolidatedText(indicator.code, sourceIndicator) : territorialText(indicator.code, sourceIndicator);
     const draftModule = {...module, strategicObjective: plainProposalText(canReview ? consolidatedText(module.id,module.strategicObjective) : territorialText(module.id,module.strategicObjective))};
     const draftGeneral = {...general, title: plainProposalText(visibleGeneral)};
     const draftSpecific = {...specific, title: plainProposalText(visibleSpecific), indicator: {...indicator, title: plainProposalText(visibleIndicator)}};
     return <section className="pcm-specific" key={specific.code}>
      <h3>Objetivo específico · {specific.displayCode ?? specific.code}</h3><p><ProposalText text={visibleSpecific}/></p>
      <ElementProvenance p={specific.provenance}/>
      {control(specific.code, sourceSpecific, [module.id, general.code])}
      <details className="pcm-sheet" id={`ficha-${indicator.code}`}><summary>Indicador y ficha · {actionPlanElementCode(module,indicator.code)}</summary>
       <p>{visibleIndicator}</p>
       <ElementProvenance p={indicator.provenance}/>
       <p className="panel-note">Indicador vigente del territorio. Su ficha técnica puede seguir desarrollándose sin alterar el texto fuente histórico.</p>
       {control(indicator.code, sourceIndicator, [module.id, general.code, specific.code])}
       {indicator.measureReference ? <section aria-label="Ficha técnica de referencia">
        <h4>Ficha técnica de referencia · propuesta metodológica</h4>
        <dl><dt>Correspondencia objetivo-indicador</dt><dd>{indicator.measureReference.correspondence}</dd>
        <dt>Unidad de medida de referencia</dt><dd>{indicator.measureReference.measureUnit}</dd>
        <dt>Instrumento o registro</dt><dd>{indicator.measureReference.instrument}</dd>
        <dt>Población o unidad de observación</dt><dd>{indicator.measureReference.population}</dd>
        <dt>Método de cálculo propuesto</dt><dd>{indicator.measureReference.calculation}</dd>
        <dt>Momento de medición</dt><dd>{indicator.measureReference.timing}</dd>
        <dt>Fuente propuesta</dt><dd>{indicator.suggestedSource}</dd>
        <dt>Custodia propuesta del dato</dt><dd>{indicator.measureReference.suggestedCustodian}</dd>
        <dt>Límites de interpretación</dt><dd>{indicator.measureReference.limitation}</dd></dl>
        <p className="panel-note">Referencia común, pendiente de cierre técnico donde se indica. No sustituye los acuerdos ni los valores del expediente municipal.</p>
       </section> : <dl><dt>Definición operacional de referencia</dt><dd>{indicator.operationalDefinition}</dd><dt>Método de referencia</dt><dd>{indicator.calculationMethod}</dd><dt>Fuente propuesta</dt><dd>{indicator.suggestedSource}</dd></dl>}
       {renderWorksheet(draftModule, draftGeneral, draftSpecific)}
      </details>
     </section>;
    })}
   </details>;
  })}
  <details className="pcm-fold-block pcm-framework" open={!consultation && framework.state !== "complete" ? true : undefined}><summary><strong>Marco de evaluación de la línea</strong>{" "}
   <small className={`pcm-framework-state pcm-framework-state--${frameworkStateKey}`}>{frameworkLabel}</small></summary>
  <section className="pcm-pls-readiness" aria-label="Marco de evaluación de la línea">
   {consultation
    ? <p>Esta línea no la ha adoptado el Grupo Motor: no forma parte del Plan de Acción y su marco no se exige ni se edita. Si el Grupo Motor la adopta en «Priorización», su marco pasará a ser exigible para validar el Plan.</p>
    : <p>El marco dice cómo se evaluará esta línea. Es exigible: el Plan de Acción no se valida mientras alguna línea no lo tenga completo.
    Al validar el Plan queda fijado en esa versión, y la evaluación lee el de la versión validada. Para cambiarlo después hay que validar una versión nueva.</p>}
   <p className="panel-note">Un juego de menús por cada objetivo específico incluido en la línea: la pregunta que se responderá, cuándo se mide y de dónde sale la línea base. El responsable se elige una vez para toda la línea. Cada menú admite una sola opción. Si incluyes o excluyes un objetivo, sus menús aparecen o desaparecen.</p>
   <p className="panel-note">Las necesidades diagnosticadas que no se priorizan se documentan una sola vez, para todo el Plan, en «Plan resultante».</p>
   <fieldset className="pcm-admin-review pcm-framework__fields">
    <legend>Marco de evaluación</legend>
    {evaluationReference && <details>
      <summary>Referencia para evaluar el alcance comunitario en infancia</summary>
      {referenceObjective && <p><strong>Objetivo</strong> · {referenceObjective.text}</p>}
      {referenceIndicator && <p><strong>Indicador</strong> · {referenceIndicator.text}</p>}
      {referenceDocument && <p className="panel-note">Texto literal. <SupportDocumentLink doc={referenceDocument}/> · {[referenceObjective?.reference, referenceIndicator?.reference].filter(Boolean).join("; ")}.</p>}
    </details>}
    {legacyFramework && <details>
     <summary>Marco anterior, en texto libre · solo lectura</summary>
     <p className="panel-note">{legacyReplaced
      ? "Sustituido por las elecciones de los menús. Se conserva como historial."
      : "Se conserva como historial y ya no cuenta como marco: elige en los menús o acepta la preselección COMPÁS. Todos los expedientes se evalúan con los mismos menús."}</p>
     {legacyFramework.evaluationQuestions.length > 0 && <p><strong>Preguntas</strong> · {legacyFramework.evaluationQuestions.join(" · ")}</p>}
     {legacyFramework.evaluationMoments.length > 0 && <p><strong>Momentos</strong> · {legacyFramework.evaluationMoments.join(" · ")}</p>}
     {legacyFramework.evaluationResponsible && <p><strong>Responsable</strong> · {legacyFramework.evaluationResponsible}</p>}
     {legacyFramework.baselineNote && <p><strong>Línea base</strong> · {legacyFramework.baselineNote}</p>}
    </details>}
    {evaluationOptions.length === 0
     ? <p className="panel-note">Incluye al menos un objetivo específico para definir su evaluación.</p>
     : <>
      {canEditProposal && !consultation && framework.state !== "complete" && <div className="pcm-compas-preselection" role="status">
       <p><strong>Preselección COMPÁS.</strong> Los menús sin elección muestran la propuesta: la pregunta del semáforo respecto al punto de partida, medición al cierre de cada año del Plan, la línea base registrada en la ficha del indicador o, si no la hay, una primera medición antes de las actuaciones, y la coordinación del Grupo Motor como responsable. Se registra al aceptarla o al cambiar cada menú.</p>
       <button type="button" className="tp-panel__open-btn accion accion--decision" onClick={() => emitDraftPatch({evaluationFramework: acceptPreselectedChoices(evaluationOptions, draft?.evaluationFramework)})}>Aceptar preselección COMPÁS</button>
      </div>}
      <label>Responsable de evaluación de la línea
       <select aria-label="Responsable de evaluación" disabled={!canEditProposal || consultation}
        value={draft?.evaluationFramework?.objectiveChoices && draft.evaluationFramework.evaluationResponsible ? draft.evaluationFramework.evaluationResponsible : PRESELECTED_RESPONSIBLE}
        onChange={e => updateEvaluationChoice(null, "responsible", e.target.value)}>
        <option value="">Elige una opción</option>
        {EVALUATION_RESPONSIBLES.map(option => <option key={option} value={option}>{option}</option>)}
       </select>
      </label>
      {evaluationOptions.map(option => {
       const choice = draft?.evaluationFramework?.objectiveChoices?.[option.code];
       const select = (field: keyof EvaluationObjectiveChoice, label: string, values: string[]) => <label>{label}
        <select aria-label={`${label} · ${option.objective.split(" · ")[0]}`} disabled={!canEditProposal || consultation}
         value={choice?.[field] && values.includes(choice[field]!) ? choice[field] : preselectedChoice(option)[field]}
         onChange={e => updateEvaluationChoice(option.code, field, e.target.value)}>
         <option value="">Elige una opción</option>
         {values.map(value => <option key={value} value={value}>{value}</option>)}
        </select>
       </label>;
       return <fieldset key={option.code} className="pcm-framework__objective">
        <legend>{option.objective}{(!choice?.question || !choice.moment || !choice.baseline) && <small> · preselección sin registrar</small>}</legend>
        <p className="panel-note">Indicador · {option.indicator}</p>
        {select("question", "Pregunta de evaluación", option.questions)}
        {select("moment", "Momento de medición", option.moments)}
        {select("baseline", "Línea base", option.baselines)}
       </fieldset>;
      })}
     </>}
   </fieldset>
  </section>
  </details>
  <p role="status">{persistenceMessage ?? (consultation ? (draft ? "Hay trabajo guardado en esta línea: se conserva sin cambios." : "Sin trabajo guardado en esta línea.") : directTerritorialEdit ? (draft ? "Cambios consolidados en el expediente de este territorio." : "Sin cambios territoriales guardados. Las modificaciones se guardan directamente en este expediente.") : (draft ? "Borrador guardado en este navegador. Para cambiar de equipo, conserva y traslada el expediente." : "Sin elecciones guardadas. Los cambios se guardan en este navegador."))}</p>
 </details>
 </article>;
}
