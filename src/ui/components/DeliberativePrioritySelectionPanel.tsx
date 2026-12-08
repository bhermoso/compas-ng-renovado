import { useState } from "react";
import type { LecturaEstrategicaLocal } from "../../domain/strategic-scenario";
import type { ThematicPrioritisation } from "../../domain/thematic-prioritisation";
import { THEMATIC_TOPICS } from "../../domain/thematic-prioritisation";
import { OWN_PRIORITY_ORIGIN_LABELS, type DeliberativePrioritySelection, type GroupMotorOwnPriority } from "../../domain/deliberative-prioritisation";

type OwnPriorityDraft = Omit<GroupMotorOwnPriority, "id">;
const EMPTY_OWN: OwnPriorityDraft = { title: "", origin: "group-motor-deliberation", citizenTopicIds: [], catalogModuleIds: [], rationale: "" };
import { ACTION_PLAN_CATALOG } from "../../domain/action-plan-catalog";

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
    ownPriorities: OwnPriorityDraft[];
    deliberationRationale: string;
    citizenInfluenceStatement: string;
    decidedBy: string;
    decisionDate: string;
  }) => readonly string[];
}

export function DeliberativePrioritySelectionPanel({
  lectura,
  citizenPrioritisation,
  selection,
  isStale,
  municipalityName,
  onSave,
}: DeliberativePrioritySelectionPanelProps) {
  // Una decisión anterior puede citar recomendaciones que ya no están en el Perfil vigente
  // (otra revisión, o descartadas al validarlo). No se precargan: no se verían ni se podrían
  // desmarcar, y el registro fallaría con G-DPS-3.
  const candidateIds = new Set(lectura.escenarios.map((scenario) => scenario.id));
  const previousIds = selection?.selectedScenarioIds ?? [];
  const droppedCount = previousIds.filter((id) => !candidateIds.has(id)).length;
  const [selectedIds, setSelectedIds] = useState<string[]>(() => previousIds.filter((id) => candidateIds.has(id)));
  const [catalogModuleLinks, setCatalogModuleLinks] = useState(() =>
    (selection?.catalogModuleLinks ?? []).filter((link) => candidateIds.has(link.scenarioId)));
  // Una decisión anterior al 08/12/2026 no distinguía relación y adopción: no trae líneas adoptadas.
  const [adoptedIds, setAdoptedIds] = useState<string[]>(() => [...(selection?.adoptedModuleIds ?? [])]);
  const [ownPriorities, setOwnPriorities] = useState<OwnPriorityDraft[]>(
    (selection?.ownPriorities ?? []).map(({ id: _id, ...rest }) => rest)
  );
  const [rationale, setRationale] = useState(selection?.deliberationRationale ?? "");
  const [citizenInfluence, setCitizenInfluence] = useState(selection?.citizenInfluenceStatement ?? "");
  const [decidedBy, setDecidedBy] = useState(selection?.decidedBy ?? "");
  const legacyDecision = selection != null && selection.adoptedModuleIds === undefined;
  // Una decisión que ya no está vigente, o a la que le falta la adopción de líneas, no presta su fecha a la nueva.
  const [decisionDate, setDecisionDate] = useState(
    selection && !isStale && !legacyDecision ? selection.decidedAt.slice(0, 10) : new Date().toISOString().slice(0, 10),
  );
  const [violations, setViolations] = useState<readonly string[]>([]);

  function toggleScenario(id: string) {
    setSelectedIds((current) => {
      if (current.includes(id)) {
        setCatalogModuleLinks((links) => links.filter((link) => link.scenarioId !== id));
        return current.filter((candidateId) => candidateId !== id);
      }
      return [...current, id];
    });
  }

  function toggleCatalogModule(scenarioId: string, moduleId: string) {
    setCatalogModuleLinks((current) => {
      const exists = current.some((link) => link.scenarioId === scenarioId && link.moduleId === moduleId);
      return exists
        ? current.filter((link) => link.scenarioId !== scenarioId || link.moduleId !== moduleId)
        : [...current, { scenarioId, moduleId }];
    });
  }

  function updateOwn(index: number, patch: Partial<OwnPriorityDraft>) {
    setOwnPriorities((current) => current.map((own, i) => (i === index ? { ...own, ...patch } : own)));
  }

  function toggleIn(list: string[], id: string): string[] {
    return list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
  }

  // Prioridades elegidas con las que se relaciona cada línea, en el orden del catálogo.
  const relatedLines = ACTION_PLAN_CATALOG.map((module) => ({
    id: module.id,
    title: module.title,
    sources: [
      ...lectura.escenarios
        .filter((scenario) => selectedIds.includes(scenario.id) &&
          catalogModuleLinks.some((link) => link.scenarioId === scenario.id && link.moduleId === module.id))
        .map((scenario) => scenario.tema),
      ...ownPriorities.filter((own) => own.catalogModuleIds.includes(module.id))
        .map((own) => `Prioridad propia: ${own.title.trim() || "sin título"}`),
    ],
  })).filter((line) => line.sources.length > 0);
  const relatedIds = new Set(relatedLines.map((line) => line.id));
  const adoptedLines = relatedLines.filter((line) => adoptedIds.includes(line.id));
  const choiceName = municipalityName ? `«${municipalityName} elige»` : "la consulta «elige»";

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setViolations(onSave({
      selectedScenarioIds: selectedIds,
      catalogModuleLinks,
      // Una línea que ya no se relaciona con ninguna prioridad elegida deja de estar adoptada.
      adoptedModuleIds: adoptedIds.filter((id) => relatedIds.has(id)),
      ownPriorities,
      deliberationRationale: rationale,
      citizenInfluenceStatement: citizenInfluence,
      decidedBy,
      decisionDate,
    }));
  }

  const citizenTopicIds = citizenPrioritisation?.selectedTopicIds ?? [];

  return (
    <section className="workspace-panel deliberative-selection">
      <p className="eyebrow">Compuerta deliberativa · Grupo Motor</p>
      <h2>Selección de prioridades</h2>
      <p className="panel-note">
        La lectura estratégica aporta candidaturas y la participación ciudadana aporta conocimiento independiente.
        COMPÁS no cruza ni selecciona automáticamente: el Grupo Motor decide, motiva y deja
        constancia de cómo influyó la ciudadanía.
      </p>

      {selection != null && !isStale && (
        <p className="deliberative-selection__status">
          Selección vigente adoptada por {selection.decidedBy} el{" "}
          {new Date(selection.decidedAt).toLocaleDateString("es-ES")}.
          {legacyDecision && " Falta decidir qué líneas adopta para el Plan de Acción."}
        </p>
      )}
      {isStale && (
        <div className="phase-blocked-notice">
          <strong>Selección pendiente de renovación</strong>
          <p>El PSL, la Lectura Estratégica o la priorización ciudadana han cambiado.</p>
        </div>
      )}

      {droppedCount > 0 && (
        <p className="panel-note" role="status">
          {droppedCount === 1
            ? "Una recomendación elegida en la decisión anterior ya no está en el Perfil vigente y aparece sin marcar."
            : `${droppedCount} recomendaciones elegidas en la decisión anterior ya no están en el Perfil vigente y aparecen sin marcar.`}
          {" "}Revisa la selección antes de registrar la decisión.
        </p>
      )}

      <form className="deliberative-selection__form" onSubmit={submit}>
        <fieldset>
          <legend>Recomendaciones del Perfil vigente</legend>
          {lectura.escenarios.length === 0 && (
            <p className="empty-state">
              El Perfil vigente no tiene recomendaciones elegidas por el equipo técnico. El Grupo Motor puede
              registrar igualmente sus prioridades propias.
            </p>
          )}
          {lectura.escenarios.map((scenario) => {
            const selected = selectedIds.includes(scenario.id);
            return (
              <div key={scenario.id} className="deliberative-selection__candidate-block">
                <label className="deliberative-selection__candidate">
                  <input type="checkbox" checked={selected} onChange={() => toggleScenario(scenario.id)} />
                  <span>{scenario.tema}</span>
                </label>
                {selected && (
                  <fieldset className="deliberative-selection__catalog-links">
                    <legend>Líneas del catálogo con las que se relaciona</legend>
                    <p className="panel-note">Puede relacionarse con varias. Relacionar no adopta: la adopción se decide más abajo.</p>
                    {ACTION_PLAN_CATALOG.map((module) => (
                      <label key={module.id} title={module.strategicObjective}>
                        <input
                          type="checkbox"
                          checked={catalogModuleLinks.some((link) => link.scenarioId === scenario.id && link.moduleId === module.id)}
                          onChange={() => toggleCatalogModule(scenario.id, module.id)}
                        />
                        <span>{module.title}</span>
                      </label>
                    ))}
                  </fieldset>
                )}
              </div>
            );
          })}
        </fieldset>

        <fieldset className="deliberative-selection__own">
          <legend>Prioridades propias del Grupo Motor (no proceden del Perfil)</legend>
          <p className="panel-note">
            Prioridades que el Grupo Motor adopta por priorización ciudadana o por su propia deliberación, sin una
            recomendación del Perfil que las respalde. Se registran con su origen y su motivación.
          </p>
          {ownPriorities.map((own, index) => (
            <div key={index} className="deliberative-selection__own-item">
              <label>
                <span className="deliberative-selection__label">Prioridad</span>
                <input value={own.title} onChange={(event) => updateOwn(index, { title: event.target.value })} />
              </label>
              <div className="deliberative-selection__own-origin" role="radiogroup" aria-label="Origen de la prioridad">
                {(Object.keys(OWN_PRIORITY_ORIGIN_LABELS) as OwnPriorityDraft["origin"][]).map((origin) => (
                  <label key={origin}>
                    <input
                      type="radio"
                      name={`own-origin-${index}`}
                      checked={own.origin === origin}
                      onChange={() => updateOwn(index, { origin, citizenTopicIds: origin === "citizen-prioritisation" ? own.citizenTopicIds : [] })}
                    />
                    <span>{OWN_PRIORITY_ORIGIN_LABELS[origin]}</span>
                  </label>
                ))}
              </div>
              {own.origin === "citizen-prioritisation" && (
                <fieldset className="deliberative-selection__catalog-links">
                  <legend>Temáticas de la priorización ciudadana en las que se apoya</legend>
                  {citizenTopicIds.length === 0 && <p className="empty-state">No consta una priorización ciudadana registrada.</p>}
                  {citizenTopicIds.map((id) => (
                    <label key={id}>
                      <input type="checkbox" checked={own.citizenTopicIds.includes(id)} onChange={() => updateOwn(index, { citizenTopicIds: toggleIn(own.citizenTopicIds, id) })} />
                      <span>{THEMATIC_TOPICS.find((topic) => topic.id === id)?.label ?? id}</span>
                    </label>
                  ))}
                </fieldset>
              )}
              <fieldset className="deliberative-selection__catalog-links">
                <legend>Líneas del catálogo con las que se relaciona</legend>
                {ACTION_PLAN_CATALOG.map((module) => (
                  <label key={module.id} title={module.strategicObjective}>
                    <input type="checkbox" checked={own.catalogModuleIds.includes(module.id)} onChange={() => updateOwn(index, { catalogModuleIds: toggleIn(own.catalogModuleIds, module.id) })} />
                    <span>{module.title}</span>
                  </label>
                ))}
              </fieldset>
              <label>
                <span className="deliberative-selection__label">Motivación de esta prioridad</span>
                <textarea rows={3} value={own.rationale} onChange={(event) => updateOwn(index, { rationale: event.target.value })} />
              </label>
              <button type="button" className="deliberative-selection__own-remove" onClick={() => setOwnPriorities((current) => current.filter((_, i) => i !== index))}>
                Quitar esta prioridad
              </button>
            </div>
          ))}
          <button type="button" className="deliberative-selection__own-add" onClick={() => setOwnPriorities((current) => [...current, { ...EMPTY_OWN }])}>
            Añadir prioridad propia
          </button>
        </fieldset>

        <fieldset className="deliberative-selection__adoption">
          <legend>Líneas que adopta el Grupo Motor para el Plan de Acción</legend>
          <p className="panel-note">
            Solo las líneas adoptadas pasan al Plan de Acción y a {choiceName}. Aquí aparecen las líneas relacionadas
            con alguna recomendación o prioridad propia elegida.
          </p>
          {legacyDecision && (
            <p className="phase-blocked-notice" role="status">
              La decisión del {new Date(selection!.decidedAt).toLocaleDateString("es-ES")} no distinguía entre relacionar y
              adoptar líneas, así que no consta ninguna línea adoptada. Las relaciones se conservan. Marca las líneas que
              adopta el Grupo Motor y registra la decisión.
            </p>
          )}
          {relatedLines.length === 0 ? (
            <p className="empty-state">Ninguna línea relacionada todavía. Relaciona antes una recomendación o una prioridad propia con alguna línea.</p>
          ) : relatedLines.map((line) => (
            <label key={line.id} className="deliberative-selection__adopt">
              <input type="checkbox" checked={adoptedIds.includes(line.id)} onChange={() => setAdoptedIds((current) => toggleIn(current, line.id))} />
              <span><strong>{line.title}</strong><br /><small>Relacionada con: {line.sources.join(" · ")}</small></span>
            </label>
          ))}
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
          <span className="deliberative-selection__label">Motivación de la decisión en su conjunto</span>
          <textarea value={rationale} onChange={(event) => setRationale(event.target.value)} rows={4} />
        </label>
        <label>
          <span className="deliberative-selection__label">Influencia del conocimiento ciudadano</span>
          <textarea
            value={citizenInfluence}
            onChange={(event) => setCitizenInfluence(event.target.value)}
            rows={4}
            placeholder="Documenta su influencia o, si no existe aportación disponible, deja constancia expresa."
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
          {selection == null || isStale ? "Registrar selección del Grupo Motor" : "Actualizar selección"}
        </button>
      </form>
    </section>
  );
}
