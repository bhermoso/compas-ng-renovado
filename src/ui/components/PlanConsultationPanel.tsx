import { useState } from "react";
import { ConsultationQuestionnaire, type PlanConsultationTarget } from "./PlanConsultationPreview";
import { sha256Hex } from "../../application/document-ingestion/sha256";
import type { ActionPlanCatalogModule } from "../../domain/action-plan-catalog/ActionPlanCatalog";
import {
  consultationIsCurrent, consultationBallot, consultationGroups, createPlanConsultation, planConsultationDictionary,
  readPlanConsultation, setPlanConsultationRules, type ConsultationResult, type ConsultationRules, type PlanConsultation,
} from "../../application/action-plan/planConsultation";

const ruleLabels: Record<keyof ConsultationRules, string> = {
  maxChoices: "Máximo de objetivos por persona",
  maxObjectives: "Máximo de objetivos específicos en la propuesta (opcional)",
  minResponses: "Mínimo de respuestas completas",
  minVotes: "Mínimo de votos para proponer un objetivo",
};

function downloadDictionary(consultation: PlanConsultation) {
  const url = URL.createObjectURL(new Blob([planConsultationDictionary(consultation)], {type: "text/csv;charset=utf-8"}));
  const link = document.createElement("a");
  link.href = url;
  link.download = `${consultation.id}_DataDictionary.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

function SetupConsultation({module, onCreate, disabled}: {
  module: ActionPlanCatalogModule;
  onCreate: (objectives: string[]) => void;
  disabled: boolean;
}) {
  const groups = consultationGroups(module);
  const options = groups.flatMap(group => group.specifics);
  const [selected, setSelected] = useState(options.map(option => option.code));
  return <form onSubmit={event => {
    event.preventDefault();
    onCreate(selected);
  }}>
    <fieldset disabled={disabled}>
      <legend>Objetivos del cuestionario</legend>
      <details>
        <summary>{selected.length} de {options.length} objetivos específicos elegibles</summary>
        {groups.map(group => <fieldset key={group.code}>
          <legend>{group.label}</legend>
          {group.specifics.map(option => <label key={option.code} className="pcm-consultation-choice">
            <input type="checkbox" checked={selected.includes(option.code)} onChange={event => {
              const checked = event.currentTarget.checked;
              setSelected(current => checked ? [...current, option.code] : current.filter(code => code !== option.code));
            }} /> {option.label}
          </label>)}
        </fieldset>)}
      </details>
      {selected.length > 0 && <details>
        <summary>Vista previa del cuestionario</summary>
        <ConsultationQuestionnaire key={selected.join("/")} ballot={consultationBallot(module, selected)} />
      </details>}
      <button className="accion accion--edicion" type="submit" disabled={!selected.length}>Guardar consulta y descargar CSV para REDCap</button>
    </fieldset>
  </form>;
}

function CountRulesForm({consultation, busy, onUpdate, onMessage}: {
  consultation: PlanConsultation;
  busy: boolean;
  onUpdate: (next: PlanConsultation) => Promise<void>;
  onMessage: (message: string) => void;
}) {
  return <form onSubmit={async event => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const maxObjectives = form.get("maxObjectives");
    try {
      const updated = setPlanConsultationRules(consultation, {
        minResponses: Number(form.get("minResponses")),
        minVotes: Number(form.get("minVotes")),
        ...(maxObjectives ? {maxObjectives: Number(maxObjectives)} : {}),
      });
      await onUpdate(updated);
      onMessage("Reglas de recuento guardadas.");
    } catch (error) {
      onMessage(error instanceof Error ? error.message : "No se pudieron guardar las reglas.");
    }
  }}>
    <fieldset disabled={busy}>
      <legend>Reglas de recuento pendientes</legend>
      <p>El CSV del cuestionario ya está disponible. Fija las reglas antes de recoger las respuestas.</p>
      {(["minResponses", "minVotes", "maxObjectives"] as const).map(rule =>
        <label key={rule} className="pcm-consultation-rule">{ruleLabels[rule]}
          <input name={rule} type="number" min={1} max={rule === "maxObjectives" ? consultation.options.length : undefined}
            required={rule !== "maxObjectives"} />
        </label>)}
      <p>Si se fija un máximo de específicos para la propuesta y hay empate en el último puesto, el Grupo Motor resuelve el empate.</p>
      <button type="submit">Fijar reglas del recuento</button>
    </fieldset>
  </form>;
}

function ConsultationReturn({consultation, current, busy, onUpdate, onApply, onOpenPlan}: {
  consultation: PlanConsultation;
  current: boolean;
  busy: boolean;
  onUpdate?: (next: PlanConsultation) => Promise<void>;
  onApply?: (consultation: PlanConsultation, result: ConsultationResult) => Promise<void>;
  onOpenPlan: () => void;
}) {
  const [reading, setReading] = useState(false);
  const [preview, setPreview] = useState<ConsultationResult>();
  const [ties, setTies] = useState<string[]>([]);
  const [reason, setReason] = useState("");
  const [closePending, setClosePending] = useState(false);
  const [message, setMessage] = useState("");
  const result = consultation.applied?.result ?? preview;
  const rules = consultation.rules;
  const tieSlots = result && rules?.maxObjectives !== undefined
    ? rules.maxObjectives - result.proposed.length : 0;
  function resultLabel(code: string) {
    if (result?.proposed.includes(code) || result?.proposedGenerals?.includes(code)) {
      return consultation.applied ? "Incorporado" : "Propuesto";
    }
    return result?.pending.includes(code) ? "Empate en el último puesto" : "Sin propuesta";
  }
  return <div>
    <p>{consultation.moduleTitle} · catálogo {consultation.moduleVersion} · {consultation.createdAt.slice(0, 10)}</p>
    {consultation.groups && <p>Cada persona puede marcar tantos objetivos como quiera.</p>}
    {rules && <ul>{(Object.keys(ruleLabels) as Array<keyof ConsultationRules>)
      .filter(rule => rules[rule] !== undefined).map(rule =>
        <li key={rule}>{rule === "maxObjectives" && !consultation.groups ? "Máximo de objetivos de la propuesta" : ruleLabels[rule]} · {rules[rule]}</li>)}</ul>}
    {!current && <p role="status">La priorización o el catálogo han cambiado. El historial sigue disponible. Prepara una nueva consulta para incorporar objetivos.</p>}
    <button className="accion accion--consulta" type="button" onClick={() => downloadDictionary(consultation)}>Descargar diccionario REDCap</button>
    {consultation.groups && <details>
      <summary>Vista previa del cuestionario</summary>
      <ConsultationQuestionnaire ballot={consultation} />
    </details>}
    {current && !rules && onUpdate && <CountRulesForm consultation={consultation} busy={busy} onUpdate={onUpdate} onMessage={setMessage} />}
    {consultation.url && <p><a href={consultation.url} target="_blank" rel="noopener noreferrer">Abrir formulario de REDCap</a></p>}
    {current && !consultation.applied && onUpdate && <form onSubmit={async event => {
      event.preventDefault();
      try {
        const value = new FormData(event.currentTarget).get("redcap-url");
        const url = new URL(String(value));
        if (url.protocol !== "https:" || url.username || url.password) throw new Error("Introduce el enlace público HTTPS de la encuesta.");
        await onUpdate({...consultation, url: url.href});
        setMessage("Enlace guardado.");
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "No se pudo guardar el enlace.");
      }
    }}>
      <label>Enlace público de la encuesta REDCap <input name="redcap-url" type="url" required defaultValue={consultation.url} disabled={busy}/></label>
      <button className="accion accion--edicion" type="submit" disabled={busy}>Guardar enlace</button>
    </form>}
    {rules && !consultation.applied && <label className="pcm-consultation-rule">
      Revisar la exportación CSV de REDCap (nombres y valores brutos)
      <input type="file" accept=".csv,text/csv" disabled={busy || reading} onChange={async event => {
        const input = event.currentTarget;
        const file = input.files?.[0];
        input.value = "";
        if (!file) return;
        setPreview(undefined);
        setTies([]);
        setReason("");
        setClosePending(false);
        setMessage("");
        setReading(true);
        try {
          const content = await file.arrayBuffer();
          const result = readPlanConsultation(consultation, new TextDecoder().decode(content), file.name);
          setPreview({...result, sourceSha256: await sha256Hex(content)});
        } catch (error) {
          setMessage(error instanceof Error ? error.message : "No se pudo leer el CSV.");
        } finally {
          setReading(false);
        }
      }}/>
    </label>}
    {result && <>
      <p>{result.sourceFile} · {result.completed} respuestas completas · {result.ignored} registros sin respuesta completa.</p>
      {consultation.applied && result.sourceSha256 && <details>
        <summary>Huella del CSV importado</summary>
        <code>{result.sourceSha256}</code>
      </details>}
      {!result.hasQuorum && <p role="status">Faltan respuestas completas para alcanzar el mínimo acordado.</p>}
      <table>
        <thead><tr><th scope="col">Objetivo</th><th scope="col">Votos</th><th scope="col">Resultado</th></tr></thead>
        {consultation.groups ? consultation.groups.map((group, i) => <tbody key={group.code}>
          <tr><th scope="row">{group.label}</th><td>{result.generalVotes?.[i]}</td><td>{resultLabel(group.code)}</td></tr>
          {group.specificCodes.map(code => {
            const index = consultation.options.findIndex(option => option.code === code);
            return <tr key={code}><td>↳ {consultation.options[index].label}</td><td>{result.votes[index]}</td><td>{resultLabel(code)}</td></tr>;
          })}
        </tbody>) : <tbody>{consultation.options.map((option, i) => <tr key={option.code}>
          <td>{option.label}</td><td>{result.votes[i]}</td><td>{resultLabel(option.code)}</td>
        </tr>)}</tbody>}
      </table>
      {consultation.groups?.some(group => result.proposedGenerals?.includes(group.code) &&
        !group.specificCodes.some(code => result.proposed.includes(code) || result.pending.includes(code))) &&
        <p>Los objetivos generales propuestos sin específicos seleccionados quedan pendientes de concretar en el borrador.</p>}
      {!!result.observations.length && <details>
        <summary>Observaciones de las respuestas completas</summary>
        <ul>{result.observations.map((observation, i) => <li key={i}>{observation}</li>)}</ul>
        <p>Comprueba que ninguna observación contiene datos personales antes de incorporarla al expediente.</p>
      </details>}
      {consultation.applied ? <>
        <p>Resultado incorporado al borrador el {consultation.applied.at.slice(0, 10)}.{result.closePending && " Se dejaron fuera los demás objetivos pendientes, salvo los de generales que quedaron por concretar."}</p>
        {result.tieResolution && <p>Resolución del empate · {result.tieResolution}</p>}
        <button className="accion accion--consulta" type="button" onClick={onOpenPlan}>Abrir líneas e indicadores del Plan</button>
      </> : current && result.hasQuorum && onApply && <>
        {!!result.pending.length && <fieldset disabled={busy}>
          <legend>Resolución documentada del empate</legend>
          <p>Selecciona los {tieSlots} objetivos que decidió incorporar el Grupo Motor y registra su decisión.</p>
          {consultation.options.filter(option => result.pending.includes(option.code)).map(option =>
            <label key={option.code} className="pcm-consultation-choice"><input type="checkbox" checked={ties.includes(option.code)}
              onChange={event => {
                const checked = event.currentTarget.checked;
                setTies(current => checked ? [...current, option.code] : current.filter(code => code !== option.code));
              }}/> {option.label}</label>)}
          <label>Decisión del Grupo Motor <textarea value={reason} onChange={event => setReason(event.target.value)} /></label>
        </fieldset>}
        <label className="pcm-consultation-choice"><input type="checkbox" checked={closePending} disabled={busy}
          onChange={event => setClosePending(event.target.checked)} /> Dejar fuera los demás objetivos pendientes de esta línea. Las decisiones ya guardadas se conservan.</label>
        <button type="button" disabled={busy || (!result.proposed.length && !result.pending.length && !result.proposedGenerals?.length) ||
          (!!result.pending.length && (ties.length !== tieSlots || !reason.trim()))} onClick={async () => {
          try {
            await onApply(consultation, result.pending.length
              ? {...result, proposed: [...result.proposed, ...ties], pending: [], tieResolution: reason.trim(), closePending}
              : {...result, closePending});
            setMessage("Resultado guardado en el borrador.");
          } catch (error) {
            setMessage(error instanceof Error ? error.message : "No se pudo guardar el resultado.");
          }
        }}>Incorporar objetivos al borrador</button>
      </>}
    </>}
    {message && <p role="status">{message}</p>}
  </div>;
}

export function PlanConsultationPanel({municipalityId, priorityId, modules, consultations, initialTarget, onSave, onApply, onOpenPlan}: {
  municipalityId: string;
  priorityId?: string;
  modules: ActionPlanCatalogModule[];
  consultations: PlanConsultation[];
  initialTarget?: PlanConsultationTarget;
  onSave?: (consultation: PlanConsultation) => Promise<void>;
  onApply?: (consultation: PlanConsultation, result: ConsultationResult) => Promise<void>;
  onOpenPlan: () => void;
}) {
  const [moduleId, setModuleId] = useState(initialTarget?.consultationId ? "" : initialTarget?.moduleId ?? "");
  const [newConsultationId, setNewConsultationId] = useState(initialTarget?.consultationId);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const module = modules.find(item => item.id === moduleId);
  async function save(action: () => Promise<void>) {
    setBusy(true);
    try { await action(); } finally { setBusy(false); }
  }
  return <section className="workspace-panel" aria-label="Consultas del Plan de Acción">
    <h3>Consultas del Plan de Acción</h3>
    {priorityId && modules.length && onSave ? <>
      <label>Línea adoptada por el Grupo Motor <select value={moduleId} onChange={event => setModuleId(event.target.value)}>
        <option value="">Elige una línea</option>
        {modules.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
      </select></label>
      {module && <SetupConsultation key={`${priorityId}/${module.id}/${module.version}`} module={module} disabled={busy}
        onCreate={async objectives => {
          try {
            const consultation = createPlanConsultation(municipalityId, priorityId, module, objectives);
            await save(() => onSave(consultation));
            setModuleId("");
            setNewConsultationId(consultation.id);
            setMessage("Consulta guardada. Puedes descargar de nuevo su CSV cuando lo necesites.");
            downloadDictionary(consultation);
          } catch (error) {
            setMessage(error instanceof Error ? error.message : "No se pudo guardar la consulta.");
          }
        }} />}
    </> : <p>{onSave ? "Las consultas por línea se preparan sobre las líneas que adopta una priorización vigente del Grupo Motor, y este expediente no la tiene. Sin priorización, la consulta «elige» del Plan de Acción ofrece todo el catálogo una vez que el Grupo Motor aprueba el Perfil vigente."
      : "La preparación de consultas requiere permiso de edición sobre el expediente."}</p>}
    {message && <p role="status">{message}</p>}
    {[...consultations].reverse().map(consultation => <details key={consultation.id} open={consultation.id === newConsultationId || undefined}>
      <summary>{consultation.moduleTitle} · {consultation.createdAt.slice(0, 10)} · {consultation.applied ? "Incorporada al borrador" : consultation.rules ? "Preparada" : "CSV disponible · reglas pendientes"}</summary>
      <ConsultationReturn consultation={consultation}
        current={consultationIsCurrent(consultation, municipalityId, priorityId, modules.find(item => item.id === consultation.moduleId))}
        busy={busy} onUpdate={onSave && (next => save(() => onSave(next)))}
        onApply={onApply && ((saved, result) => save(() => onApply(saved, result)))} onOpenPlan={onOpenPlan} />
    </details>)}
  </section>;
}
