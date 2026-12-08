import { useState } from "react";
import type { LecturaEstrategicaLocal } from "../../domain/strategic-scenario";
import type { ThematicPrioritisation } from "../../domain/thematic-prioritisation";
import { THEMATIC_TOPICS } from "../../domain/thematic-prioritisation";
import {
  PRIORITISATION_MODALITY_LABELS,
  type DeliberativePrioritySelection,
  type GroupMotorOwnPriority,
  type PrioritisationModality,
} from "../../domain/deliberative-prioritisation";
import { ACTION_PLAN_CATALOG } from "../../domain/action-plan-catalog";

type OwnPriorityDraft = Omit<GroupMotorOwnPriority, "id">;

interface DeliberativePrioritySelectionPanelProps {
  lectura: LecturaEstrategicaLocal;
  citizenPrioritisation?: ThematicPrioritisation;
  selection?: DeliberativePrioritySelection;
  isStale: boolean;
  municipalityName?: string;
  onSave: (input: {
    selectedScenarioIds: string[];
    catalogModuleLinks: Array<{ scenarioId: string; moduleId: string }>;
    adoptedModuleIds: string[];
    modality?: PrioritisationModality;
    ownPriorities: OwnPriorityDraft[];
    deliberationRationale: string;
    citizenInfluenceStatement: string;
    decidedBy: string;
    decisionDate: string;
  }) => readonly string[];
}

/**
 * Decisión del Grupo Motor (modelo del 08/12/2026): adopta líneas del Plan de
 * Acción. Las recomendaciones del Perfil son un resumen informativo previo;
 * citarlas como apoyo de una línea es opcional.
 */
export function DeliberativePrioritySelectionPanel({
  lectura,
  citizenPrioritisation,
  selection,
  isStale,
  municipalityName,
  onSave,
}: DeliberativePrioritySelectionPanelProps) {
  const candidateIds = new Set(lectura.escenarios.map((scenario) => scenario.id));
  // Decisión registrada antes de que el Grupo Motor adoptara líneas directamente.
  const legacyDecision = selection != null && selection.adoptedModuleIds === undefined;
  const [adoptedIds, setAdoptedIds] = useState<string[]>(() => [...(selection?.adoptedModuleIds ?? [])]);
  // Solo se conservan los apoyos en recomendaciones del Perfil vigente y en líneas adoptadas.
  const [supports, setSupports] = useState(() =>
    (selection?.catalogModuleLinks ?? []).filter((link) =>
      candidateIds.has(link.scenarioId) && (selection?.adoptedModuleIds ?? []).includes(link.moduleId)));
  const [modality, setModality] = useState<PrioritisationModality | undefined>(selection?.modality);
  const [rationale, setRationale] = useState(selection?.deliberationRationale ?? "");
  const [citizenInfluence, setCitizenInfluence] = useState(selection?.citizenInfluenceStatement ?? "");
  const [decidedBy, setDecidedBy] = useState(selection?.decidedBy ?? "");
  // Una decisión que ya no está vigente, o anterior a este modelo, no presta su fecha a la nueva.
  const [decisionDate, setDecisionDate] = useState(
    selection && !isStale && !legacyDecision ? selection.decidedAt.slice(0, 10) : new Date().toISOString().slice(0, 10),
  );
  const [violations, setViolations] = useState<readonly string[]>([]);

  function toggleLine(moduleId: string) {
    setAdoptedIds((current) => {
      if (current.includes(moduleId)) {
        setSupports((links) => links.filter((link) => link.moduleId !== moduleId));
        return current.filter((id) => id !== moduleId);
      }
      return [...current, moduleId];
    });
  }

  function toggleSupport(moduleId: string, scenarioId: string) {
    setSupports((current) => current.some((link) => link.moduleId === moduleId && link.scenarioId === scenarioId)
      ? current.filter((link) => link.moduleId !== moduleId || link.scenarioId !== scenarioId)
      : [...current, { scenarioId, moduleId }]);
  }

  const choiceName = municipalityName ? `«${municipalityName} elige»` : "la consulta «elige»";
  const adoptedLines = ACTION_PLAN_CATALOG.filter((module) => adoptedIds.includes(module.id));
  const previousOwn = selection?.ownPriorities ?? [];

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const links = supports.filter((link) => adoptedIds.includes(link.moduleId));
    setViolations(onSave({
      selectedScenarioIds: lectura.escenarios.map((s) => s.id).filter((id) => links.some((link) => link.scenarioId === id)),
      catalogModuleLinks: links,
      adoptedModuleIds: ACTION_PLAN_CATALOG.map((module) => module.id).filter((id) => adoptedIds.includes(id)),
      ...(modality ? { modality } : {}),
      ownPriorities: [],
      deliberationRationale: rationale,
      citizenInfluenceStatement: citizenInfluence,
      decidedBy,
      decisionDate,
    }));
  }

  const citizenTopicIds = citizenPrioritisation?.selectedTopicIds ?? [];

  return (
    <section className="workspace-panel deliberative-selection">
      <p className="eyebrow">Decisión del Grupo Motor</p>
      <h2>Líneas del Plan de Acción</h2>
      <p className="panel-note">
        El Grupo Motor decide qué líneas del catálogo trabaja el Plan de Acción. Las recomendaciones del Perfil
        se muestran como resumen previo; COMPÁS no selecciona nada por su cuenta.
      </p>

      {selection != null && !isStale && (
        <p className="deliberative-selection__status">
          Decisión registrada por {selection.decidedBy} el {new Date(selection.decidedAt).toLocaleDateString("es-ES")}.
          {legacyDecision && " Falta decidir qué líneas adopta para el Plan de Acción."}
        </p>
      )}
      {isStale && (
        <div className="phase-blocked-notice">
          <strong>Decisión pendiente de renovación</strong>
          <p>El Perfil vigente, sus recomendaciones elegidas o la priorización ciudadana han cambiado.</p>
        </div>
      )}
      {legacyDecision && (
        <p className="phase-blocked-notice" role="status">
          La decisión del {new Date(selection!.decidedAt).toLocaleDateString("es-ES")} se registró eligiendo
          recomendaciones y vinculándolas a líneas{previousOwn.length > 0 ? ", con prioridades propias" : ""}. Ahora el
          Grupo Motor adopta directamente las líneas: márcalas y registra la decisión.
        </p>
      )}

      <form className="deliberative-selection__form" onSubmit={submit}>
        <fieldset className="deliberative-selection__summary">
          <legend>Recomendaciones del Perfil vigente · resumen</legend>
          {lectura.escenarios.length === 0 ? (
            <p className="empty-state">El Perfil vigente no tiene recomendaciones elegidas por el equipo técnico.</p>
          ) : (
            <ul>{lectura.escenarios.map((scenario) => <li key={scenario.id}>{scenario.tema}</li>)}</ul>
          )}
          <p className="panel-note">Informativo: no se marcan. Si una línea se apoya en alguna, puede citarse al adoptarla.</p>
        </fieldset>

        <fieldset className="deliberative-selection__modality" role="radiogroup" aria-label="Modalidad de la priorización">
          <legend>Cómo se ha priorizado</legend>
          {(Object.keys(PRIORITISATION_MODALITY_LABELS) as PrioritisationModality[]).map((value) => (
            <label key={value}>
              <input type="radio" name="prioritisation-modality" checked={modality === value} onChange={() => setModality(value)} />
              <span>{PRIORITISATION_MODALITY_LABELS[value]}</span>
            </label>
          ))}
        </fieldset>

        <fieldset className="deliberative-selection__adoption">
          <legend>Líneas que adopta el Grupo Motor</legend>
          <p className="panel-note">Solo las líneas adoptadas pasan al Plan de Acción y a {choiceName}.</p>
          {ACTION_PLAN_CATALOG.map((module) => {
            const adopted = adoptedIds.includes(module.id);
            const cited = supports.filter((link) => link.moduleId === module.id).length;
            return (
              <div key={module.id} className="deliberative-selection__line">
                <label className="deliberative-selection__adopt" title={module.strategicObjective}>
                  <input type="checkbox" checked={adopted} onChange={() => toggleLine(module.id)} />
                  <span><strong>{module.title}</strong></span>
                </label>
                {adopted && lectura.escenarios.length > 0 && (
                  <details className="deliberative-selection__supports" open={cited > 0 || undefined}>
                    <summary>
                      Recomendaciones del Perfil en las que se apoya (opcional){cited > 0 && ` · ${cited} citada${cited === 1 ? "" : "s"}`}
                    </summary>
                    {lectura.escenarios.map((scenario) => (
                      <label key={scenario.id}>
                        <input type="checkbox"
                          checked={supports.some((link) => link.moduleId === module.id && link.scenarioId === scenario.id)}
                          onChange={() => toggleSupport(module.id, scenario.id)} />
                        <span>{scenario.tema}</span>
                      </label>
                    ))}
                  </details>
                )}
              </div>
            );
          })}
        </fieldset>

        <div>
          <p className="deliberative-selection__label">Priorización ciudadana disponible</p>
          {citizenTopicIds.length > 0 ? (
            <div className="tp-chips">
              {citizenTopicIds.map((id) => (
                <span key={id} className="tp-chip">
                  {THEMATIC_TOPICS.find((topic) => topic.id === id)?.label ?? id}
                </span>
              ))}
            </div>
          ) : (
            <p className="empty-state">No consta todavía una priorización ciudadana.</p>
          )}
        </div>

        <label>
          <span className="deliberative-selection__label">Motivación de la decisión</span>
          <textarea value={rationale} onChange={(event) => setRationale(event.target.value)} rows={4} />
        </label>
        <label>
          <span className="deliberative-selection__label">Influencia de profesionales y ciudadanía</span>
          <textarea
            value={citizenInfluence}
            onChange={(event) => setCitizenInfluence(event.target.value)}
            rows={4}
            placeholder="Documenta su influencia o, si no hubo aportación, deja constancia expresa."
          />
        </label>
        <label>
          <span className="deliberative-selection__label">Grupo Motor que adopta la decisión</span>
          <input value={decidedBy} onChange={(event) => setDecidedBy(event.target.value)} />
        </label>
        <label>
          <span className="deliberative-selection__label">Fecha de la decisión</span>
          <input
            type="date"
            value={decisionDate}
            max={new Date().toISOString().slice(0, 10)}
            onChange={(event) => setDecisionDate(event.target.value)}
          />
        </label>

        <div className="deliberative-selection__result" role="status">
          <p className="deliberative-selection__label">Lo que se registra</p>
          {adoptedLines.length === 0 ? (
            <p>Ninguna línea adoptada. El Plan de Acción no tendrá líneas y {choiceName} no tendrá qué ofrecer.</p>
          ) : (
            <p>
              {adoptedLines.length === 1 ? "Línea adoptada, con la que" : `${adoptedLines.length} líneas adoptadas, con las que`}
              {" "}trabajarán el Plan de Acción y {choiceName}: {adoptedLines.map((line) => line.title).join(" · ")}.
            </p>
          )}
        </div>

        {violations.length > 0 && (
          <ul className="deliberative-selection__violations">
            {violations.map((violation) => <li key={violation}>{violation}</li>)}
          </ul>
        )}
        <button type="submit" className="tp-panel__open-btn">
          {selection == null || isStale || legacyDecision ? "Registrar la decisión del Grupo Motor" : "Actualizar la decisión"}
        </button>
      </form>
    </section>
  );
}
