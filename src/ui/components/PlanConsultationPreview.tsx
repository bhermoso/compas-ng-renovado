import {useState} from "react";
import type {ActionPlanCatalogModule} from "../../domain/action-plan-catalog/ActionPlanCatalog";
import {
  consultationBallot, consultationIsCurrent, planConsultationQuestions, type PlanConsultation,
} from "../../application/action-plan/planConsultation";
import "./PlanConsultationPanel.css";

export interface PlanConsultationTarget {
  moduleId: string;
  consultationId?: string;
}

export function ConsultationQuestionnaire({ballot}: {ballot: Pick<PlanConsultation, "groups" | "options">}) {
  const {general, specifics, observations} = planConsultationQuestions(ballot);
  const [marked, setMarked] = useState<string[]>([]);
  return <section className="pcm-questionnaire" aria-label="Vista previa del cuestionario">
    <p className="panel-note">Vista previa · Las marcas son de prueba.</p>
    <fieldset>
      <legend>{general.label}</legend>
      <p className="panel-note">{general.note}</p>
      {general.options.map(option => <label key={option.code} className="pcm-consultation-choice">
        <input type="checkbox" checked={marked.includes(option.code)} onChange={event => {
          const checked = event.currentTarget.checked;
          setMarked(current => checked ? [...current, option.code] : current.filter(code => code !== option.code));
        }} /> {option.label}
      </label>)}
    </fieldset>
    {specifics.filter(question => marked.includes(question.generalCode)).map(question =>
      <fieldset key={question.generalCode}>
        <legend>{question.label}</legend>
        <p className="panel-note">{question.note}</p>
        {question.options.map(option => <label key={option.code} className="pcm-consultation-choice">
          <input type="checkbox" /> {option.label}
        </label>)}
      </fieldset>)}
    <label className="pcm-questionnaire__observations">{observations}<textarea rows={2} /></label>
  </section>;
}

export function PlanConsultationPreview({municipalityId, priorityId, modules, consultations, onOpenManager}: {
  municipalityId: string;
  priorityId?: string;
  modules: ActionPlanCatalogModule[];
  consultations: PlanConsultation[];
  onOpenManager: (target: PlanConsultationTarget) => void;
}) {
  const [moduleId, setModuleId] = useState("");
  const module = modules.find(item => item.id === moduleId) ?? modules[0];
  const saved = [...consultations].reverse().find(item => item.groups && !item.applied &&
    consultationIsCurrent(item, municipalityId, priorityId, module));

  return <details className="workspace-panel pcm-consultation-entry">
    <summary>Consulta en línea</summary>
    {priorityId && module ? <>
      {modules.length > 1 ? <label>Línea para la consulta <select value={module.id} onChange={event => setModuleId(event.target.value)}>
        {modules.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
      </select></label> : <h3>{module.title}</h3>}
      <ConsultationQuestionnaire key={saved?.id ?? `${priorityId}/${module.id}/${module.version}`} ballot={saved ?? consultationBallot(module)} />
      <p>Prepara el CSV para REDCap en el Gestor. El enlace, el QR o la recogida en papel se organizan después.</p>
      <button className="accion accion--consulta" type="button" onClick={() => onOpenManager({moduleId: module.id, consultationId: saved?.id})}>
        {saved ? "Abrir consulta guardada en el Gestor" : "Preparar este cuestionario en el Gestor"}
      </button>
    </> : <p>Registra en Priorización una línea adoptada por el Grupo Motor para ver su cuestionario.</p>}
  </details>;
}
