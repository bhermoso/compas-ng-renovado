import type { LecturaEstrategicaLocal } from "../../domain/strategic-scenario";
import { OWN_PRIORITY_ORIGIN_LABELS, selectionNeedsLineAdoption, type DeliberativePrioritySelection } from "../../domain/deliberative-prioritisation";
import { ACTION_PLAN_CATALOG } from "../../domain/action-plan-catalog";
import { THEMATIC_TOPICS } from "../../domain/thematic-prioritisation";

/**
 * Lectura de la decisión vigente del Grupo Motor: recomendaciones del Perfil
 * adoptadas, prioridades propias (no proceden del Perfil) y líneas del Plan.
 * Solo muestra lo registrado; no interpreta ni completa.
 */
export function GroupMotorDecisionSummary({ selection, lectura, isStale, registerHint, onOpenPlan, onWithdraw }: {
  /** Retira un registro erróneo (no una decisión que se quiera cambiar: esa se actualiza). */
  onWithdraw?: () => void;
  onOpenPlan?: () => void;
  selection?: DeliberativePrioritySelection;
  lectura?: LecturaEstrategicaLocal;
  isStale: boolean;
  /** Texto que indica dónde se registra o modifica la decisión. */
  registerHint?: string;
}) {
  if (!selection) {
    return (
      <section className="workspace-panel priority-decision">
        <p className="eyebrow">Decisión del Grupo Motor</p>
        <p className="empty-state">El Grupo Motor no ha registrado todavía su decisión.{registerHint ? ` ${registerHint}` : ""}</p>
      </section>
    );
  }
  const moduleTitle = (id: string) => ACTION_PLAN_CATALOG.find((m) => m.id === id)?.title ?? id;
  const adopted = selection.selectedScenarioIds.map((id) => {
    const scenario = lectura?.escenarios.find((s) => s.id === id);
    const lines = (selection.catalogModuleLinks ?? []).filter((l) => l.scenarioId === id).map((l) => moduleTitle(l.moduleId));
    return { id, title: scenario?.tema ?? id, lines };
  });
  const pendingAdoption = selectionNeedsLineAdoption(selection);
  const lines = ACTION_PLAN_CATALOG.filter((m) => selection.adoptedModuleIds?.includes(m.id)).map((m) => m.title);

  return (
    <section className="workspace-panel priority-decision">
      <p className="eyebrow">Decisión del Grupo Motor</p>
      <h2>Prioridades adoptadas</h2>
      <p className="panel-note">
        Adoptada por {selection.decidedBy} el {new Date(selection.decidedAt).toLocaleDateString("es-ES")}.
        {registerHint ? ` ${registerHint}` : ""}
      </p>
      {isStale && (
        <div className="phase-blocked-notice">
          <strong>Decisión pendiente de renovación</strong>
          <p>El Perfil vigente, sus recomendaciones elegidas o la priorización ciudadana han cambiado desde que se registró.</p>
        </div>
      )}
      {pendingAdoption ? (
        <p className="phase-blocked-notice">
          <strong>Falta decidir qué líneas adopta el Grupo Motor.</strong> Esta decisión se registró cuando relacionar
          una recomendación con una línea equivalía a adoptarla. Las relaciones se conservan; marca las líneas adoptadas y
          vuelve a registrar la decisión.
        </p>
      ) : (
        <p><strong>Líneas adoptadas para el Plan de Acción:</strong> {lines.length > 0 ? lines.join(" · ") : "ninguna"}</p>
      )}
      {adopted.length > 0 && (
        <div>
          <p className="deliberative-selection__label">Recomendaciones del Perfil adoptadas</p>
          <ul>{adopted.map((a) => <li key={a.id}>{a.title}{a.lines.length ? ` · relacionada con: ${a.lines.join(", ")}` : " · sin línea relacionada"}</li>)}</ul>
        </div>
      )}
      {(selection.ownPriorities?.length ?? 0) > 0 && (
        <div>
          <p className="deliberative-selection__label">Prioridades propias del Grupo Motor</p>
          <ul>
            {selection.ownPriorities!.map((own) => (
              <li key={own.id}>
                <strong>{own.title}</strong>
                <span className="deliberative-selection__own-badge">No procede del Perfil · {OWN_PRIORITY_ORIGIN_LABELS[own.origin]}</span>
                {own.citizenTopicIds.length > 0 && <> · temáticas: {own.citizenTopicIds.map((id) => THEMATIC_TOPICS.find((t) => t.id === id)?.label ?? id).join(", ")}</>}
                {own.catalogModuleIds.length > 0 ? <> · relacionada con: {own.catalogModuleIds.map(moduleTitle).join(", ")}</> : " · sin línea relacionada"}
                <br />{own.rationale}
              </li>
            ))}
          </ul>
        </div>
      )}
      {!isStale && lines.length > 0 && onOpenPlan && <button type="button" onClick={onOpenPlan}>Abrir líneas en el Plan de Acción</button>}
      <details>
        <summary>Motivación e influencia ciudadana</summary>
        <p>{selection.deliberationRationale}</p>
        <p>{selection.citizenInfluenceStatement}</p>
      </details>
      {onWithdraw && (
        <details className="priority-decision__withdraw">
          <summary>Retirar un registro erróneo</summary>
          <p className="panel-note">
            Para cambiar la decisión, actualízala en el formulario. Retira el registro solo si no recoge
            una decisión real del Grupo Motor: el expediente quedará sin decisión registrada.
          </p>
          <button type="button" onClick={() => {
            if (window.confirm(`¿Retirar el registro atribuido a ${selection.decidedBy} el ${new Date(selection.decidedAt).toLocaleDateString("es-ES")}? El expediente quedará sin decisión del Grupo Motor. No se puede deshacer salvo restaurando una copia.`)) onWithdraw();
          }}>Retirar este registro</button>
        </details>
      )}
    </section>
  );
}
