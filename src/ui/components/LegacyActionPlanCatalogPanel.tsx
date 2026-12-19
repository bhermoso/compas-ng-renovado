import { recommendationLabel } from "../../application/health-profile/profileStructure";
import type { AgendaActuation } from "../../domain/agenda/AgendaActuation";
import { actionPlanElementCode } from "../../domain/action-plan-catalog/ActionPlanNotation";
import { PlanPreparationPanel, SupportDocumentLink } from "./PlanPreparationPanel";
import { type PlanPreparationDraft } from "../../domain/action-plan-catalog/PlanPreparationDraft";
import { canMigrateDraftToLiteral, literalMigrationRejectedElements, municipalActionPlanModule, prepareMunicipalActionPlanDraft } from "../../domain/action-plan-catalog/MunicipalActionPlanModule";
import { useState, type ReactNode } from "react";
import { IndicatorWorksheetEditor } from "./IndicatorWorksheetEditor";
import { worksheetKey, type IndicatorWorksheet, type WorksheetContext } from "../../domain/action-plan-catalog/IndicatorWorksheet";
import { type CatalogGeneralObjectiveTemplate, type CatalogSpecificObjectiveTemplate } from "../../domain/action-plan-catalog/ActionPlanCatalog";
type RenderWorksheet = (module: ActionPlanCatalogModule, general: CatalogGeneralObjectiveTemplate, specific: CatalogSpecificObjectiveTemplate) => ReactNode;
import type {
  CatalogDecisionStatus,
  CatalogElementDecision,
  EligibleActionPlanModule,
  MunicipalActionPlanModuleReview,
} from "../../domain/action-plan-catalog";
import { createPendingModuleReview, isModuleReviewStale } from "../../domain/action-plan-catalog";
import { ACTION_PLAN_CATALOG, type ActionPlanCatalogModule } from "../../domain/action-plan-catalog";
import { SUPPORT_DOCUMENTS } from "../../domain/strategy/SupportDocuments";
import type { DeliberativePrioritySelection } from "../../domain/deliberative-prioritisation";
import type { LecturaEstrategicaLocal } from "../../domain/strategic-scenario";
import type { ProfilePlanTraceContext } from "./ProfilePlanTracePanel";

export interface LegacyActionPlanCatalogPanelProps {
  /** Qué parte del panel se muestra: "lineas" (edición), "resultante" (Plan resultante) o "todo". */
  section?: "lineas" | "resultante" | "todo";
  /** El catálogo anterior se consulta, no se edita como si fuera la propuesta única vigente. */
  archiveOnly?: boolean;
  /** Nombre visible del ámbito; si falta, se muestra su identificador. */
  municipalityName?: string;
  validatedActionPlans?: import("../../domain/action-plan-catalog/PlanDocument").PlanDocument[];
  onValidatePlan?: (document: import("../../domain/action-plan-catalog/PlanDocument").PlanDocument) => boolean | Promise<boolean>;
  onDeletePlanVersion?: (document: import("../../domain/action-plan-catalog/PlanDocument").PlanDocument) => Promise<boolean>;
  withdrawnPlans?: Array<import("../../domain/validation/ValidationWithdrawal").ValidationWithdrawal & { kind: "action-plan" }>;
  onWithdrawPlanVersion?: (document: import("../../domain/action-plan-catalog/PlanDocument").PlanDocument) => Promise<boolean>;
  onRestorePlanVersion?: (withdrawalId: string) => Promise<boolean>;
  municipalityId: string;
  drafts?: PlanPreparationDraft[];
  /** Objetivos que la tabla de correspondencias validada relaciona con las recomendaciones vigentes: preselección COMPÁS. */
  compasObjectiveCodes?: readonly string[];
  /** Propuesta de COMPÁS de necesidades no priorizadas (Plan resultante). */
  proposedNeeds?: readonly import("../../domain/health-plan/LocalHealthPlanDocument").UnaddressedNeed[];
  onDraftChange?: (draft: PlanPreparationDraft) => void;
  lectura?: LecturaEstrategicaLocal;
  selection?: DeliberativePrioritySelection;
  profileTrace?: ProfilePlanTraceContext;
  eligibleModules: EligibleActionPlanModule[];
  reviews: MunicipalActionPlanModuleReview[];
  worksheets: IndicatorWorksheet[];
  onWorksheetChange: (sheet: IndicatorWorksheet) => void;
  onSave: (review: MunicipalActionPlanModuleReview) => readonly string[];
  /** Muestra la ficha de un indicador desde el Plan resultante. */
  onOpenIndicatorFicha?: (indicatorCode: string) => void;
  /**
   * Estado de la decisión del Grupo Motor. Solo las líneas que adopta una
   * decisión vigente son editables; las demás, y todas si no hay decisión
   * vigente, quedan para consulta (decisión del responsable, 28/11/2026).
   */
  groupMotor?: GroupMotorPlanState;
  /** Actuaciones de la agenda: la ficha del indicador muestra las que declaran contribuir a él. */
  agendaActuations?: AgendaActuation[];
  onGoToAgenda?: () => void;
}

export interface GroupMotorPlanState {
  state: "current" | "stale" | "none";
  decidedBy?: string;
  decidedAt?: string;
  /** La decisión es anterior a la separación entre relacionar y adoptar líneas. */
  pendingAdoption?: boolean;
  /** La decisión vigente es la propuesta de Plan de Acción de COMPÁS aceptada, no una decisión del Grupo Motor. */
  compas?: boolean;
  onOpenPrioritization?: () => void;
}

/** Aviso común a «Líneas e indicadores» y «Plan resultante». */
export function GroupMotorPlanNotice({ groupMotor, adoptedTitles }: { groupMotor?: GroupMotorPlanState; adoptedTitles: string[] }) {
  const state = groupMotor?.state ?? "none";
  if (state === "current" && groupMotor?.pendingAdoption) {
    const date = groupMotor.decidedAt ? new Date(groupMotor.decidedAt).toLocaleDateString("es-ES") : undefined;
    return <p className="pcm-group-motor-notice" data-state="stale">
      <strong>Falta decidir qué líneas adopta el Grupo Motor.</strong>
      {" "}La decisión{date ? ` del ${date}` : ""} relaciona recomendaciones con líneas, pero se registró cuando relacionar equivalía a adoptar. Hasta que se marquen en «Priorización» las líneas adoptadas, las líneas quedan para consulta. El trabajo guardado se conserva.
      {groupMotor.onOpenPrioritization && <> <button className="accion accion--consulta" type="button" onClick={groupMotor.onOpenPrioritization}>Abrir decisión en Priorización</button></>}
    </p>;
  }
  if (state === "current" && groupMotor?.compas) {
    const date = groupMotor.decidedAt ? new Date(groupMotor.decidedAt).toLocaleDateString("es-ES") : undefined;
    return <p className="pcm-group-motor-notice" data-state="current">
      <strong>Propuesta de Plan de Acción de COMPÁS</strong>, derivada de las recomendaciones del Perfil y aceptada{groupMotor.decidedBy ? ` por ${groupMotor.decidedBy}` : ""}{date ? ` el ${date}` : ""}: {adoptedTitles.join(" · ")}.
      {" "}Incluye los objetivos propuestos, sus indicadores y la herramienta de medición de cada indicador. Revísala, incluye o excluye lo que haga falta; el Grupo Motor la aprueba o la cambia al priorizar.
      {groupMotor.onOpenPrioritization && <> <button className="accion accion--consulta" type="button" onClick={groupMotor.onOpenPrioritization}>Ir a la decisión del Grupo Motor</button></>}
    </p>;
  }
  if (state === "current") {
    const date = groupMotor?.decidedAt ? new Date(groupMotor.decidedAt).toLocaleDateString("es-ES") : undefined;
    return <p className="pcm-group-motor-notice" data-state="current">
      <strong>Líneas adoptadas por el Grupo Motor{date ? ` el ${date}` : ""}:</strong> {adoptedTitles.length > 0 ? adoptedTitles.join(" · ") : "ninguna línea del catálogo"}.
      {" "}{adoptedTitles.length > 0 ? "Las líneas adoptadas se pueden editar." : "Las prioridades sin línea vinculada siguen registradas en Priorización."}
      {groupMotor?.onOpenPrioritization && <> <button className="accion accion--consulta" type="button" onClick={groupMotor.onOpenPrioritization}>Abrir decisión en Priorización</button></>}
    </p>;
  }
  return <p className="pcm-group-motor-notice" data-state={state}>
    <strong>{state === "stale" ? "La decisión registrada del Grupo Motor no corresponde al Perfil vigente." : "El Grupo Motor no ha registrado su decisión."}</strong>
    {" "}Las líneas quedan para consulta. El trabajo guardado se conserva.
    {groupMotor?.onOpenPrioritization && <> <button className="accion accion--consulta" type="button" onClick={groupMotor.onOpenPrioritization}>Abrir decisión en Priorización</button></>}
  </p>;
}

const decisionLabels: Record<CatalogDecisionStatus, string> = {
  pending: "Pendiente",
  accepted: "Aceptar",
  adapted: "Modificar / adaptar",
  rejected: "Rechazar",
};

function resolvedLegacyActionPlanText(decision: CatalogElementDecision | undefined, originalText: string): string {
  return decision?.status === "adapted" && decision.adaptedText?.trim() ? decision.adaptedText : originalText;
}

function ModuleReview({
  municipalityId,
  lectura,
  selection,
  eligible,
  savedReview,
  onSave,
  renderWorksheet,
}: Omit<LegacyActionPlanCatalogPanelProps, "eligibleModules" | "reviews" | "selection" | "lectura" | "worksheets" | "onWorksheetChange"> & {
  lectura: LecturaEstrategicaLocal;
  selection: DeliberativePrioritySelection;
  eligible: EligibleActionPlanModule;
  savedReview?: MunicipalActionPlanModuleReview;
  renderWorksheet: RenderWorksheet;
}) {
  const literal = eligible.module.strategicObjectiveProvenance?.kind === "literal";
  const savedIsStale = savedReview != null && isModuleReviewStale(savedReview, eligible, lectura, selection);
  const [initial] = useState(() =>
    savedIsStale || savedReview == null
      ? createPendingModuleReview(municipalityId, eligible, lectura, selection)
      : savedReview
  );
  const [decisions, setDecisions] = useState<CatalogElementDecision[]>(initial.decisions);
  const [reviewedBy, setReviewedBy] = useState(initial.reviewedBy);
  const [violations, setViolations] = useState<readonly string[]>([]);
  const byId = new Map(decisions.map((decision) => [decision.elementId, decision]));
  const visibleText = (elementId: string, originalText: string) => literal ? originalText : resolvedLegacyActionPlanText(byId.get(elementId), originalText);

  function updateDecision(elementId: string, status: CatalogDecisionStatus, adaptedText?: string) {
    setDecisions((current) => current.map((decision) =>
      decision.elementId === elementId
        ? { elementId, status, ...(status === "adapted" ? { adaptedText: adaptedText ?? decision.adaptedText ?? "" } : {}) }
        : decision
    ));
  }

  function setAll(status: "pending" | "accepted" | "rejected") {
    setDecisions((current) => current.map(({ elementId }) => ({ elementId, status })));
  }

  function decisionControl(elementId: string, originalText: string, label = "Decisión del Grupo Motor") {
    const decision = byId.get(elementId) ?? { elementId, status: "pending" as const };
    return (
      <div className="pcm-decision">
        <label>
          <span className="pcm-decision__label">{label}</span>
          <select
            value={literal && decision.status === "adapted" ? "pending" : decision.status}
            onChange={(event) => {
              const status = event.target.value as CatalogDecisionStatus;
              updateDecision(elementId, status, status === "adapted" ? decision.adaptedText ?? originalText : undefined);
            }}
          >
            {Object.entries(decisionLabels).filter(([value]) => !literal || value !== "adapted").map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
        {!literal && decision.status === "adapted" && (
          <label>
            <span className="pcm-decision__label">Nueva redacción municipal</span>
            <textarea
              rows={3}
              value={decision.adaptedText ?? originalText}
              onChange={(event) => updateDecision(elementId, "adapted", event.target.value)}
            />
          </label>
        )}
      </div>
    );
  }

  function save() {
    const review: MunicipalActionPlanModuleReview = {
      ...initial,
      decisions,
      reviewedBy: reviewedBy.trim(),
      reviewedAt: new Date().toISOString(),
    };
    setViolations(onSave(review));
  }

  const resolved = decisions.filter((decision) => decision.status !== "pending").length;
  return (
    <article className="workspace-panel pcm-module">
      <div className="pcm-module__header">
        <div>
          <p className="eyebrow">Módulo propuesto · versión {eligible.module.version}</p>
          <h2>{eligible.module.title}</h2>
        </div>
        <span className="status-pill">{resolved}/{decisions.length} revisados</span>
      </div>
      <p className="panel-note">{eligible.module.strategicObjective}</p>
      <div className="pcm-line-decision">
        {decisionControl(
          eligible.module.id,
          `${eligible.module.title}\n${eligible.module.strategicObjective}`,
          "Decisión sobre la línea estratégica"
        )}
      </div>
      <p className="pcm-trace">
        Adoptada por el Grupo Motor{eligible.sourceScenarioIds.length > 0 && `; se apoya en: ${eligible.sourceScenarioIds.map((id) => recommendationLabel(lectura.escenarios.find((scenario) => scenario.id === id)?.tema ?? id)).join("; ")}`}.
      </p>
      <p className="pcm-source">Fuente de la propuesta: {eligible.module.sourceLabel} ({eligible.module.sourceDate}).</p>
      {savedIsStale && (
        <div className="phase-blocked-notice">
          <strong>Revisión anterior obsoleta</strong>
          <p>La selección deliberativa, la lectura estratégica o la versión del módulo han cambiado. Debe registrarse una nueva revisión.</p>
        </div>
      )}
      <div className="pcm-bulk-actions" aria-label="Decisión sobre el módulo completo">
        <span>Aplicar al módulo completo:</span>
        <button className="accion accion--decision" type="button" onClick={() => setAll("accepted")}>Aceptar todo</button>
        <button type="button" onClick={() => setAll("rejected")}>Rechazar todo</button>
        <button type="button" onClick={() => setAll("pending")}>Dejar todo pendiente</button>
      </div>

      <div className="pcm-objectives">
        {eligible.module.generalObjectives.map((general) => (
          <details key={general.code} className="pcm-general">
            <summary><span>{general.displayCode ?? general.code}</span> {visibleText(general.code, general.title)}</summary>
            {decisionControl(general.code, general.title)}
            <div className="pcm-specifics">
              {general.specificObjectives.map((specific) => (
                <section key={specific.code} className="pcm-specific">
                  <h3><span>{actionPlanElementCode(eligible.module,specific.code)}</span> {visibleText(specific.code, specific.title)}</h3>
                  {decisionControl(specific.code, specific.title)}
                  <div className="pcm-indicator">
                    <p><strong>{actionPlanElementCode(eligible.module,specific.indicator.code)}</strong> {visibleText(specific.indicator.code, specific.indicator.title)}</p>
                    <dl>
                      <div><dt>Fuente propuesta</dt><dd>{specific.indicator.suggestedSource}</dd></div>
                      <div><dt>Unidad</dt><dd>{specific.indicator.unit}</dd></div>
                      <div><dt>Periodicidad</dt><dd>{specific.indicator.periodicity}</dd></div>
                      <div><dt>Sentido</dt><dd>{specific.indicator.direction === "ascending" ? "Ascendente" : "Descendente"}</dd></div>
                    </dl>
                    <details className="pcm-sheet">
                      <summary>Ver ficha técnica propuesta</summary>
                      <dl>
                        <div><dt>Definición operacional</dt><dd>{specific.indicator.operationalDefinition}</dd></div>
                        <div><dt>Método de cálculo</dt><dd>{specific.indicator.calculationMethod}</dd></div>
                        <div><dt>Desagregación</dt><dd>{specific.indicator.disaggregation}</dd></div>
                        <div><dt>Línea base</dt><dd>{specific.indicator.baseline}</dd></div>
                        <div><dt>Meta</dt><dd>{specific.indicator.target}</dd></div>
                        <div><dt>Responsable del dato</dt><dd>{specific.indicator.dataOwner}</dd></div>
                        <div><dt>Criterio de calidad</dt><dd>{specific.indicator.qualityCriterion}</dd></div>
                        <div><dt>Limitación</dt><dd>{specific.indicator.limitation}</dd></div>
                      </dl>
                    </details>
                    {decisionControl(specific.indicator.code, specific.indicator.title)}
                    {renderWorksheet(eligible.module, general, specific)}
                  </div>
                </section>
              ))}
            </div>
          </details>
        ))}
      </div>

      <div className="pcm-review-footer">
        <label>
          <span className="pcm-decision__label">Equipo o Grupo Motor que registra la revisión</span>
          <input value={reviewedBy} onChange={(event) => setReviewedBy(event.target.value)} />
        </label>
        {violations.length > 0 && <ul className="deliberative-selection__violations">{violations.map((v) => <li key={v}>{v}</li>)}</ul>}
        <button type="button" className="tp-panel__open-btn accion accion--edicion" onClick={save}>Guardar revisión del módulo</button>
      </div>

      <div className="pcm-cautions">
        <strong>Límites de la propuesta</strong>
        <ul>{eligible.module.cautions.map((caution) => <li key={caution}>{caution}</li>)}</ul>
      </div>
    </article>
  );
}

function AvailableModule({ module, renderWorksheet }: { module: ActionPlanCatalogModule; renderWorksheet: RenderWorksheet }) {
  const specifics = module.generalObjectives.flatMap((general) => general.specificObjectives);
  return (
    <article className="workspace-panel pcm-module pcm-module--available">
      <div className="pcm-module__header">
        <div>
          <p className="eyebrow">Línea disponible · versión {module.version}</p>
          <h2>{module.title}</h2>
        </div>
        <span className="status-pill">Consulta</span>
      </div>
      <p className="panel-note">{module.strategicObjective}</p>
      <p className="pcm-locked-note">
        Puedes examinar su arquitectura. Para aceptar, adaptar o rechazar sus elementos,
        el Grupo Motor debe relacionar expresamente esta línea con una prioridad seleccionada.
      </p>
      <p className="pcm-source">Fuente de la propuesta: {module.sourceLabel} ({module.sourceDate}).</p>
      <p className="pcm-counts">{module.generalObjectives.length} objetivos generales · {specifics.length} objetivos específicos · {specifics.length} indicadores</p>
      <div className="pcm-objectives">
        {module.generalObjectives.map((general) => (
          <details key={general.code} className="pcm-general">
            <summary><span>{general.code}</span> {general.title}</summary>
            <div className="pcm-specifics pcm-specifics--preview">
              {general.specificObjectives.map((specific) => (
                <section key={specific.code} className="pcm-specific">
                  <h3><span>{actionPlanElementCode(module,specific.code)}</span> {specific.title}</h3>
                  <p className="pcm-preview-indicator"><strong>{actionPlanElementCode(module,specific.indicator.code)}</strong> {specific.indicator.title}</p>
                  <details className="pcm-sheet">
                    <summary>Ver ficha técnica propuesta</summary>
                    <dl>
                      <div><dt>Fuente propuesta</dt><dd>{specific.indicator.suggestedSource}</dd></div>
                      <div><dt>Unidad</dt><dd>{specific.indicator.unit}</dd></div>
                      <div><dt>Periodicidad</dt><dd>{specific.indicator.periodicity}</dd></div>
                      <div><dt>Sentido</dt><dd>{specific.indicator.direction === "ascending" ? "Ascendente" : "Descendente"}</dd></div>
                      <div><dt>Definición operacional</dt><dd>{specific.indicator.operationalDefinition}</dd></div>
                      <div><dt>Método de cálculo</dt><dd>{specific.indicator.calculationMethod}</dd></div>
                      <div><dt>Desagregación</dt><dd>{specific.indicator.disaggregation}</dd></div>
                      <div><dt>Línea base</dt><dd>{specific.indicator.baseline}</dd></div>
                      <div><dt>Meta</dt><dd>{specific.indicator.target}</dd></div>
                      <div><dt>Responsable del dato</dt><dd>{specific.indicator.dataOwner}</dd></div>
                      <div><dt>Criterio de calidad</dt><dd>{specific.indicator.qualityCriterion}</dd></div>
                      <div><dt>Limitación</dt><dd>{specific.indicator.limitation}</dd></div>
                    </dl>
                  </details>
                  {renderWorksheet(module, general, specific)}
                </section>
              ))}
            </div>
          </details>
        ))}
      </div>
    </article>
  );
}

export function LegacyActionPlanCatalogPanel(props: LegacyActionPlanCatalogPanelProps) {
  const worksheetRenderer = (preparation: boolean): RenderWorksheet => (module, general, specific) => {
    const eligible = props.eligibleModules.find((item) => item.module.id === module.id);
    const review = props.reviews.find((item) => item.moduleId === module.id);
    const current = !preparation && review && review.moduleVersion === module.version && eligible && props.lectura && props.selection &&
      !isModuleReviewStale(review, eligible, props.lectura, props.selection);
    const decisions = current ? review.decisions : [];
    const title = (id: string, original: string) => {
      const decision = decisions.find((item) => item.elementId === id);
      return decision?.status === "adapted" && decision.adaptedText?.trim() ? decision.adaptedText : original;
    };
    const ids = [module.id, general.code, specific.code, specific.indicator.code];
    const rejected = ids.some((id) => decisions.find((item) => item.elementId === id)?.status === "rejected");
    const accepted = ids.every((id) => ["accepted", "adapted"].includes(decisions.find((item) => item.elementId === id)?.status ?? "pending"));
    const reviewNotice = preparation ? "Ficha de trabajo vinculada al texto vigente del territorio. Los cambios de objetivos e indicadores se guardan directamente en el expediente."
      : rejected ? "Algún elemento de esta línea u objetivo está rechazado. La ficha se conserva como borrador y no representa un compromiso del Plan."
      : accepted ? "Los elementos cuentan con revisión guardada del Grupo Motor. La definición de medición y las actuaciones de esta ficha requieren sus propios acuerdos."
      : "Propuesta pendiente de revisión vigente del Grupo Motor. Puedes preparar la recogida de datos sin incorporar el objetivo al Plan.";
    const context: WorksheetContext = {
      municipalityId: props.municipalityId, moduleId: module.id, moduleVersion: module.version,
      line: title(module.id, module.title), generalObjective: `${general.displayCode ?? general.code} · ${title(general.code, general.title)}`,
      objective: `${specific.displayCode ?? specific.code} · ${title(specific.code, specific.title)}`,
      indicatorCode: specific.indicator.code, indicatorDisplayCode: specific.indicator.displayCode, indicator: title(specific.indicator.code, specific.indicator.title),
      unit: specific.indicator.unit, source: module.sourceLabel,
    };
    return <IndicatorWorksheetEditor key={worksheetKey(context)} context={context} module={module} reviewNotice={reviewNotice}
      sheet={props.worksheets.find((sheet) => worksheetKey(sheet.context) === worksheetKey(context))}
      onChange={props.onWorksheetChange} agendaActuations={props.agendaActuations} onGoToAgenda={props.onGoToAgenda} />;
  };
  const renderWorksheet = worksheetRenderer(false);
  const directTerritorialEdit = Boolean(props.onDraftChange);
  const adopted = new Set(props.eligibleModules.map((item) => item.module.id));
  const orderedCatalog = [...ACTION_PLAN_CATALOG].sort((a, b) => Number(adopted.has(b.id)) - Number(adopted.has(a.id)));
  // En las líneas de consulta no se edita la ficha; si existe, se avisa de que se conserva.
  const consultationWorksheet: RenderWorksheet = (module, _general, specific) =>
    props.worksheets.some((sheet) => sheet.context.municipalityId === props.municipalityId && sheet.context.moduleId === module.id && sheet.context.indicatorCode === specific.indicator.code)
      ? <p className="panel-note">Este indicador tiene una ficha guardada. Se conserva y vuelve a editarse cuando el Grupo Motor adopte la línea.</p>
      : null;
  return (
    <div className="pcm-root">
      <section className="workspace-panel pcm-catalog-header">
        <p className="eyebrow hp-cover__chain">Catálogo RELAS de Plan de Acción</p>
        <h2 className="hp-cover__section-title">Líneas del catálogo para el Plan de Acción</h2>
        <hr className="home-cover__rule hp-cover__rule" />
        <details className="pcm-help-fold pcm-support-docs" data-support-documents="true"><summary>Documentación de apoyo</summary>
          <p className="panel-note">Estrategias y planes de los que proceden los objetivos e indicadores del catálogo. Cada objetivo e indicador muestra la referencia exacta al texto literal.</p>
          <ul>{SUPPORT_DOCUMENTS.map(doc => <li key={doc.id}><SupportDocumentLink doc={doc}/> · {doc.title}. {doc.issuer}. {doc.period}.{doc.location.kind === "compas" ? " Original conservado en COMPÁS." : " Consulta en la dirección pública."}{doc.note ? ` ${doc.note}` : ""}</li>)}</ul>
        </details>
        <details className="pcm-help-fold"><summary>Cómo funciona</summary>
        <p className="panel-note">Consulta en cualquier expediente los módulos del catálogo: objetivos estratégicos, objetivos generales y específicos, indicadores y fichas técnicas. El borrador recoge las elecciones del territorio. La aprobación corresponde al Grupo Motor.</p>
        <p className="pcm-source">Cada módulo indica fuente y versión. Las fichas de indicador y de actuación permiten preparar instrumentos de medición y recogida de datos. Los planes de acción, programas y compromisos operativos deben concretarse localmente, sin copiarlos automáticamente de otro expediente.</p>
        <p className="panel-note">
          {directTerritorialEdit
            ? "Incluye o excluye líneas, objetivos e indicadores. La redacción procede del catálogo y la aprobación corresponde al Grupo Motor."
            : "Prepara tu selección de líneas, objetivos e indicadores en el borrador. La aprobación formal es posterior: la revisión se habilita solo cuando el Grupo Motor relaciona una línea con una prioridad seleccionada. Cada indicador dispone de una ficha cumplimentable con actuaciones y entregas de datos, preparable como borrador."}
        </p>
        </details>
      </section>
      {props.onDraftChange && <GroupMotorPlanNotice groupMotor={props.groupMotor} adoptedTitles={ACTION_PLAN_CATALOG.filter(m => adopted.has(m.id)).map(m => m.title)} />}
      {props.onDraftChange && orderedCatalog.map(original => {
        const module = municipalActionPlanModule(props.municipalityId, original);
        const adoption = props.eligibleModules.find(item => item.module.id === original.id);
        const editable = adoption !== undefined && !props.archiveOnly;
        const priorityTitles = adoption?.sourceScenarioIds.map(id =>
          recommendationLabel(props.lectura?.escenarios.find(scenario => scenario.id === id)?.tema ??
          props.selection?.ownPriorities?.find(priority => priority.id === id)?.title ?? id)
        ) ?? [];
        const savedDraft = props.drafts?.find(d => d.moduleId === module.id && d.municipalityId === props.municipalityId);
        const incompatible = Boolean(savedDraft && savedDraft.version !== module.version);
        const canLiteral = Boolean(incompatible && savedDraft && canMigrateDraftToLiteral(savedDraft, module));
        const rejected = canLiteral && savedDraft ? literalMigrationRejectedElements(savedDraft, module) : [];
        return <div key={`${props.municipalityId}-${module.id}`}>
          {incompatible && <section className="workspace-panel pcm-compatibility-notice" aria-label={`Versiones del módulo ${module.title}`}>
            <h3>{module.title} · nueva organización del catálogo</h3>
            <p>El expediente conserva un borrador de versión {savedDraft?.version}. La plantilla disponible es {module.version}. No se sustituye ni se valida automáticamente ningún contenido.</p>
            {canLiteral ? <>
                <p>La versión {module.version} reproduce los textos de las fuentes. Quedan fuera del nuevo borrador: {rejected.length} {rejected.length === 1 ? "elemento" : "elementos"}. El borrador anterior se conserva íntegro en el historial del expediente; el marco de evaluación y las necesidades no abordadas se mantienen.</p>
                {rejected.length > 0 && <details><summary>Elementos que quedan en el original</summary><ul>{rejected.map(item => <li key={item.code}><strong>{item.code}</strong> · {item.text}</li>)}</ul></details>}
                {editable ? <button type="button" onClick={() => {
                  if (!window.confirm(`¿Pasar la línea a la redacción literal ${module.version}? Quedan fuera ${rejected.length} elementos que ya no corresponden al catálogo. El borrador anterior se conserva en el historial.`)) return;
                  try {
                    const next = prepareMunicipalActionPlanDraft(props.municipalityId, module, savedDraft);
                    if (next) props.onDraftChange?.(next);
                  } catch (error) {
                    window.alert(error instanceof Error ? error.message : "No se pudo pasar a la redacción literal.");
                  }
                }}>Pasar a la redacción literal y conservar la versión anterior</button>
                  : <p className="panel-note">La línea no está adoptada por el Grupo Motor: el paso se hace cuando la adopte.</p>}
              </>
              : <p role="alert">Versión desconocida: requiere revisión documental antes de migrar. El borrador anterior se conserva sin cambios.</p>}
          </section>}
          {incompatible && <details><summary>Consultar borrador anterior</summary>
            <PlanPreparationPanel municipalityId={props.municipalityId} municipalityName={props.municipalityName} module={module}
              draft={savedDraft} onChange={props.onDraftChange!} canEditProposal={false} renderWorksheet={consultationWorksheet}/>
          </details>}
          <PlanPreparationPanel municipalityId={props.municipalityId} municipalityName={props.municipalityName} module={module}
            draft={incompatible ? undefined : savedDraft} onChange={props.onDraftChange!} canEditProposal={editable && !incompatible} adoption={editable && !incompatible ? "adopted" : "consultation"} adoptedByCompas={props.groupMotor?.compas === true} compasObjectiveCodes={props.compasObjectiveCodes}
            worksheets={props.worksheets} priorityTitles={priorityTitles} renderWorksheet={editable && !incompatible ? worksheetRenderer(true) : consultationWorksheet}/>
        </div>;
      })}
      {!directTerritorialEdit && <>
      <details><summary>Revisión formal del catálogo</summary>
      <p>La revisión se registra sobre la versión que se muestra.</p>
      {ACTION_PLAN_CATALOG.map((module) => {
        const eligible = props.eligibleModules.find((candidate) => candidate.module.id === module.id);
        return eligible != null && props.selection != null && props.lectura != null ? (
          <ModuleReview
            key={`${module.id}-${props.selection.id}`}
            municipalityId={props.municipalityId}
            lectura={props.lectura}
            selection={props.selection}
            onSave={props.onSave}
            renderWorksheet={renderWorksheet}
            eligible={eligible}
            savedReview={props.reviews.find((review) => review.moduleId === module.id)}
          />
        ) : <AvailableModule key={module.id} module={module} renderWorksheet={renderWorksheet} />;
      })}
      </details>
      </>}
    </div>
  );
}
