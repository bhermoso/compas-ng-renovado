import { recommendationLabel } from "../../application/health-profile/profileStructure";
import type { LecturaEstrategicaLocal } from "../../domain/strategic-scenario";
import { OWN_PRIORITY_ORIGIN_LABELS, PRIORITISATION_MODALITY_LABELS, selectionNeedsLineAdoption, type DeliberativePrioritySelection } from "../../domain/deliberative-prioritisation";
import { ACTION_PLAN_CATALOG } from "../../domain/action-plan-catalog";
import { THEMATIC_TOPICS } from "../../domain/thematic-prioritisation";

/**
 * Lectura de la decisión vigente del Grupo Motor: recomendaciones del Perfil
 * adoptadas, prioridades propias (no proceden del Perfil) y líneas del Plan.
 * Solo muestra lo registrado; no interpreta ni completa.
 */
export function GroupMotorDecisionSummary({ selection, lectura, isStale, registerHint, onOpenPlan, onWithdraw, withdrawn = [], onRestore }: {
  /** Retira la decisión; se conserva y se puede restaurar. */
  onWithdraw?: () => void;
  /** Decisiones retiradas sin restaurar, de la más reciente a la más antigua. */
  withdrawn?: Array<{ id: string; selection: DeliberativePrioritySelection; withdrawnBy: string; withdrawnAt: string }>;
  onRestore?: (withdrawalId: string) => void;
  onOpenPlan?: () => void;
  selection?: DeliberativePrioritySelection;
  lectura?: LecturaEstrategicaLocal;
  isStale: boolean;
  /** Texto que indica dónde se registra o modifica la decisión. */
  registerHint?: string;
}) {
  const date = (iso: string) => new Date(iso).toLocaleDateString("es-ES");
  if (!selection) {
    return (
      <section className="workspace-panel priority-decision">
        <p className="eyebrow">Decisión del Grupo Motor</p>
        <p className="empty-state">{withdrawn.length ? "No hay decisión del Grupo Motor vigente." : "El Grupo Motor no ha registrado todavía su decisión."}{registerHint ? ` ${registerHint}` : ""}</p>
        {withdrawn.length > 0 && (
          <div className="priority-decision__withdrawn">
            <h3>Decisiones retiradas</h3>
            <ul>{withdrawn.map((w) => (
              <li key={w.id}>
                Registrada por {w.selection.decidedBy} el {date(w.selection.decidedAt)}, con {w.selection.adoptedModuleIds?.length ?? 0} líneas adoptadas; retirada por {w.withdrawnBy} el {date(w.withdrawnAt)}.
                {onRestore && <button className="accion accion--decision" type="button" onClick={() => {
                  if (window.confirm(`¿Restaurar la decisión registrada por ${w.selection.decidedBy} el ${date(w.selection.decidedAt)}? Vuelve tal como estaba.`)) onRestore(w.id);
                }}>Restaurar</button>}
              </li>
            ))}</ul>
          </div>
        )}
      </section>
    );
  }
  const moduleTitle = (id: string) => ACTION_PLAN_CATALOG.find((m) => m.id === id)?.title ?? id;
  const tema = (id: string) => lectura?.escenarios.find((s) => s.id === id)?.tema ?? id;
  const pendingAdoption = selectionNeedsLineAdoption(selection);
  const lines = ACTION_PLAN_CATALOG.filter((m) => selection.adoptedModuleIds?.includes(m.id)).map((m) => ({
    id: m.id,
    title: m.title,
    supports: (selection.catalogModuleLinks ?? []).filter((l) => l.moduleId === m.id).map((l) => recommendationLabel(tema(l.scenarioId))),
  }));
  // Decisiones anteriores al 08/12/2026: recomendaciones elegidas y prioridades propias, tal como se registraron.
  const legacyRecommendations = pendingAdoption ? selection.selectedScenarioIds.map((id) => ({
    id, title: tema(id),
    lines: (selection.catalogModuleLinks ?? []).filter((l) => l.scenarioId === id).map((l) => moduleTitle(l.moduleId)),
  })) : [];

  return (
    <section className="workspace-panel priority-decision">
      <p className="eyebrow">{selection.modality === "compas" ? "Propuesta de Plan de Acción de COMPÁS aceptada" : "Decisión del Grupo Motor"}</p>
      <h2>Líneas adoptadas</h2>
      <p className="panel-note">
        {selection.modality === "compas" ? "Aceptada" : "Registrada"} por {selection.decidedBy} el {new Date(selection.decidedAt).toLocaleDateString("es-ES")}
        {selection.modality && selection.modality !== "compas" ? ` · ${PRIORITISATION_MODALITY_LABELS[selection.modality]}` : ""}.
        {registerHint ? ` ${registerHint}` : ""}
      </p>
      {isStale && (
        <div className="phase-blocked-notice">
          <strong>Decisión pendiente de renovación</strong>
          <p>El Perfil vigente o la priorización ciudadana han cambiado desde que se registró.</p>
        </div>
      )}
      {pendingAdoption ? (
        <p className="phase-blocked-notice">
          <strong>Falta decidir qué líneas adopta el Grupo Motor.</strong> Esta decisión se registró eligiendo
          recomendaciones y vinculándolas a líneas. Ahora el Grupo Motor adopta directamente las líneas: márcalas y
          vuelve a registrar la decisión.
        </p>
      ) : lines.length === 0 ? <p>Ninguna línea adoptada.</p> : (
        <ul>
          {lines.map((line) => (
            <li key={line.id}><strong>{line.title}</strong>{line.supports.length > 0 && <> · se apoya en: {line.supports.join("; ")}</>}</li>
          ))}
        </ul>
      )}
      {legacyRecommendations.length > 0 && (
        <div>
          <p className="deliberative-selection__label">Recomendaciones citadas en la decisión anterior</p>
          <ul>{legacyRecommendations.map((a) => <li key={a.id}>{a.title}{a.lines.length ? ` · relacionada con: ${a.lines.join(", ")}` : " · sin línea relacionada"}</li>)}</ul>
        </div>
      )}
      {pendingAdoption && (selection.ownPriorities?.length ?? 0) > 0 && (
        <div>
          <p className="deliberative-selection__label">Prioridades propias de la decisión anterior</p>
          <ul>
            {selection.ownPriorities!.map((own) => (
              <li key={own.id}>
                <strong>{own.title}</strong>
                <span className="deliberative-selection__own-badge">No procede del Perfil · {OWN_PRIORITY_ORIGIN_LABELS[own.origin]}</span>
                {own.citizenTopicIds.length > 0 && <> · temáticas: {own.citizenTopicIds.map((id) => THEMATIC_TOPICS.find((t) => t.id === id)?.label ?? id).join(", ")}</>}
                {own.catalogModuleIds.length > 0 ? <> · relacionada con: {own.catalogModuleIds.map(moduleTitle).join(", ")}</> : " · sin línea relacionada"}
              </li>
            ))}
          </ul>
        </div>
      )}
      {!isStale && lines.length > 0 && onOpenPlan && <button className="accion accion--consulta" type="button" onClick={onOpenPlan}>Abrir líneas en el Plan de Acción</button>}
      <details>
        <summary>Motivación e influencia de profesionales y ciudadanía</summary>
        <p>{selection.deliberationRationale}</p>
        <p>{selection.citizenInfluenceStatement}</p>
      </details>
      {onWithdraw && (
        <details className="priority-decision__withdraw">
          <summary>Retirar la decisión</summary>
          <p className="panel-note">
            Para cambiar la decisión, actualízala en el formulario. Al retirarla, el expediente queda sin decisión
            vigente y el Plan de Acción lo declara; la decisión se conserva con quién la retiró y cuándo, y se puede
            restaurar tal como estaba.
          </p>
          <button className="accion accion--borrado" type="button" onClick={() => {
            if (window.confirm(`¿Retirar la decisión registrada por ${selection.decidedBy} el ${date(selection.decidedAt)}? Podrás restaurarla.`)) onWithdraw();
          }}>Retirar la decisión</button>
        </details>
      )}
    </section>
  );
}
