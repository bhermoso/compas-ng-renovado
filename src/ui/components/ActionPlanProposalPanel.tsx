import { ACTION_PLAN_CATALOG } from "../../domain/action-plan-catalog/ActionPlanCatalog";
import type { ExternalHealthProfile } from "../../domain/health-profile/ExternalHealthProfile";
import { isStoredProcessPresentation, type StoredProcessPresentation } from "../../domain/process/ProcessPresentationPackage";

interface Props {
  presentation?: StoredProcessPresentation;
  profile?: ExternalHealthProfile;
  onOpenProcess: () => void;
}

export function ActionPlanProposalPanel({ presentation, profile, onOpenProcess }: Props) {
  if (!isStoredProcessPresentation(presentation)) return null;
  const proposal = presentation.actionPlanProposal;
  if (!proposal?.length) return null;
  const profileChanged = presentation.profileId !== profile?.id;

  return (
    <details className="process-deck" open>
      <summary>Propuesta de objetivos para el Grupo Motor</summary>
      <p className="panel-note">Propuesta de trabajo basada en «{presentation.profileTitle}». El Grupo Motor decide qué líneas adopta y cómo elige los objetivos.</p>
      {profileChanged ? (
        <p role="status">Revisión necesaria: la propuesta está vinculada a otro Perfil. Consúltala en Proceso y carga una propuesta cotejada con el Perfil vigente.</p>
      ) : (
        <ul>
          {proposal.map(entry => {
            const module = ACTION_PLAN_CATALOG.find(item => item.id === entry.moduleId);
            const general = module?.generalObjectives.find(item =>
              item.specificObjectives.some(objective => objective.code === entry.objectiveCode));
            const objective = general?.specificObjectives.find(item => item.code === entry.objectiveCode);
            const catalogChanged = module?.version !== entry.moduleVersion || !objective;

            return (
              <li key={JSON.stringify([entry.moduleId, entry.objectiveCode])}>
                <p><strong>{module?.title ?? entry.moduleId}</strong> · {entry.status === "propuesto" ? "Propuesto" : "Condicionado"}</p>
                {catalogChanged ? (
                  <p role="status">Revisar {entry.objectiveCode}: la versión del catálogo o el objetivo ya no coincide con la propuesta.</p>
                ) : (
                  <>
                    <p>General · {general?.title}</p>
                    <p>Específico · {objective.title}</p>
                    <p>{entry.reason}</p>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <button type="button" className="secondary-button accion accion--consulta" onClick={onOpenProcess}>Ver la presentación en Proceso</button>
    </details>
  );
}
