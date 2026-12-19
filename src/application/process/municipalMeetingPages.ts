import { auditConclusionTrace, traceReviewFor } from "../health-profile/conclusionTraceAudit";
import { localMeetingProposals } from "./localMeetingProposals";
import { ACTION_PLAN_CATALOG } from "../../domain/action-plan-catalog/ActionPlanCatalog";
import { municipalActionPlanModule } from "../../domain/action-plan-catalog/MunicipalActionPlanModule";
import { plainProposalText } from "../../domain/action-plan-catalog/PlanPreparationDraft";
import type { MeasuredValue } from "../../domain/action-plan-catalog/IndicatorWorksheet";
import type { ExternalHealthProfile } from "../../domain/health-profile/ExternalHealthProfile";
import type { ProcessPresentationPage, StoredProcessPresentation } from "../../domain/process/ProcessPresentationPackage";
import type { MunicipalityWorkspace } from "../../domain/workspace";
import { latestCorrespondence } from "../action-plan/recommendationLineCorrespondence";
import { effectiveCorrespondences } from "../action-plan/compasCorrespondence";
import { choicesByTarget, profileProposals } from "../health-profile/profileChoices";

const meetingMunicipalities = new Set(["alfacar", "atarfe", "churriana", "loja", "padul", "zagra"]);
const themes: Record<string, RegExp> = {
  "env-2027-2030": /envejec|mayores|soledad|fragilidad|dependencia|autonomía/i,
  "adi-2027-2030": /adicci|alcohol|tabaco|vape|drogas|juego de azar|pantallas/i,
  "bem-2027-2030": /emocional|salud mental|ansiedad|depresi|malestar|suicid/i,
  "hab-2027-2030": /actividad física|vida activa|sedentar|alimentaci|nutrici|obesidad|camina/i,
  "equidad-2027-2030": /equidad|desigualdad|vulnerab|brecha|acceso a|exclusión/i,
};

export function municipalMeetingPages(workspace: MunicipalityWorkspace, profile?: ExternalHealthProfile,
  presentation?: StoredProcessPresentation): ProcessPresentationPage[] {
  const { id } = workspace.municipality.identity;
  if (!meetingMunicipalities.has(id) || !profile) return [];
  const decisions = choicesByTarget(profile);
  const proposals = profileProposals(profile).filter(item => decisions.get(item.id)?.decision !== "discarded");
  const source = `Perfil vigente · ${profile.title}`;
  const traceReview = traceReviewFor(profile, workspace.externalProfileLibrary?.profiles ?? []);
  const trace = auditConclusionTrace(traceReview ?? profile);
  const pages: ProcessPresentationPage[] = [{
    kind: "notes", title: "Orden de trabajo de la próxima reunión", source,
    introduction: profile.status === "validated" ? "El Perfil vigente tiene validación técnica." : "El Perfil vigente está en revisión técnica.",
    entries: [
      { heading: "1. Perfil de Salud Local", text: "Presentar hallazgos, conclusiones y recomendaciones y contrastar las propuestas pendientes." },
      { heading: "2. Líneas estratégicas", text: "Debatir qué líneas adopta el Grupo Motor y con qué justificación." },
      { heading: "3. Plan de Acción", text: "Acordar qué objetivos e indicadores pasan al Plan, cómo se medirán y quién aportará los datos." },
      ...(traceReview ? [{ heading: "Trazabilidad para la reunión", text: "Indicadores vinculados según la revisión de cotejo guardada. Las decisiones se muestran según el Perfil vigente." }] : []),
    ],
  }];
  for (const [kind, title] of [["conclusion", "Conclusiones del Perfil"], ["recommendation", "Recomendaciones del Perfil"]] as const) {
    const items = proposals.filter(item => item.kind === kind);
    for (let offset = 0; offset < items.length; offset += 3) {
      pages.push({ kind: "notes", title, source, entries: items.slice(offset, offset + 3).map(item => ({
        heading: `${item.id} · ${decisions.has(item.id) ? "Elegida" : "Para revisión"}`,
        text: item.text,
      })) });
    }
  }

  if (traceReview) {
    for (const item of proposals.filter(item => item.kind === "conclusion")) {
      const results = trace.links.get(item.id) ?? [];
      pages.push({
        kind: "notes", title: `Evidencia vinculada · ${item.id}`,
        source: traceReview.title,
        introduction: results.length ? `${results.length} indicadores vinculados en la revisión de cotejo.` : "La revisión de cotejo no tiene indicadores vinculados a esta conclusión.",
        entries: results.slice(0, 3).map(result => ({
          heading: result.title,
          text: `${result.value} ${result.unit} · ${result.period} · ${result.source}${result.page ? ` · ${result.page}` : ""}`,
        })),
      });
    }
  }

  const localPages = localMeetingProposals(id, proposals, source);
  const decision = workspace.deliberativePrioritySelection;
  const adopted = decision?.municipalityId === id && decision.sourcePSLId === profile.id ? decision.adoptedModuleIds ?? [] : [];
  const correspondence = latestCorrespondence(effectiveCorrespondences(workspace.recommendationLineCorrespondences, id, profile), id, profile.id);
  const lines = ACTION_PLAN_CATALOG.flatMap(template => {
    const module = municipalActionPlanModule(id, template);
    const rows = correspondence?.rows.filter(row => row.moduleId === module.id && proposals.some(item => item.id === row.recommendationId)) ?? [];
    const stored = presentation?.actionPlanProposal?.filter(entry => entry.moduleId === module.id && entry.moduleVersion === module.version) ?? [];
    const matches = proposals.filter(item => themes[module.id]?.test(item.text));
    const isAdopted = adopted.includes(module.id);
    if (!isAdopted && !rows.length && !stored.length && (!matches.length || localPages.length > 0)) return [];
    return [{ module, rows, stored, matches, isAdopted }];
  });
  const priorityEntries = lines.map(({ module, rows, stored, matches, isAdopted }) => ({
    heading: module.title,
    text: `${isAdopted ? "Adoptada por el Grupo Motor" : "Propuesta para deliberar"}. ${rows.length
      ? `Correspondencia ${correspondence?.status === "validated" ? "validada" : "en borrador"} con ${rows.map(row => row.recommendationId).join(", ")}.`
      : stored.length ? stored[0].reason
      : matches.length ? `Afinidad temática con ${matches.map(item => item.id).join(", ")}. Contrastar el vínculo en la reunión.`
      : "Adopción registrada en el expediente."}`,
  }));
  for (const page of localPages.filter(item => item.title.startsWith("Propuesta local"))) {
    priorityEntries.push({ heading: page.title.replace("Propuesta local · ", ""), text: page.introduction! });
  }
  for (let offset = 0; offset < Math.max(1, priorityEntries.length); offset += 3) {
    pages.push({ kind: "notes", title: "Priorización de líneas estratégicas", source, entries: priorityEntries.length
      ? priorityEntries.slice(offset, offset + 3)
      : [{ heading: "Líneas para deliberar", text: "Revisar el catálogo con el Grupo Motor y documentar qué conclusiones o recomendaciones justifican cada línea." }] });
  }

  pages.push(...localPages);
  for (const { module, rows, stored } of lines) {
    const draft = workspace.planPreparationDrafts?.find(item =>
      item.municipalityId === id && item.moduleId === module.id && item.version === module.version);
    const marked = (code: string) => ["included", "modified"].includes(draft?.decisions[code]?.status ?? "");
    const excluded = (code: string) => draft?.decisions[code]?.status === "excluded";
    const codes = new Set([...stored.map(entry => entry.objectiveCode), ...rows.flatMap(row => row.specificCodes)]);
    const objectives = module.generalObjectives.flatMap(general => general.specificObjectives.map(specific => ({ general, specific })));
    const available = objectives.filter(({ general, specific }) => !excluded(general.code) && !excluded(specific.code));
    const nominated = available.filter(({ specific }) => marked(specific.code) || codes.has(specific.code));
    for (const { general, specific } of nominated.length ? nominated : available.slice(0, 1)) {
      const indicator = specific.indicator;
      const worksheet = workspace.indicatorWorksheets?.find(sheet => sheet.context.municipalityId === id &&
        sheet.context.moduleId === module.id && sheet.context.moduleVersion === module.version && sheet.context.indicatorCode === indicator.code);
      const values = worksheet?.values;
      const measurements = (items: MeasuredValue[] | undefined) => items?.map(item => `${item.series}: ${item.value} (${item.period}, ${item.source})`).join("; ");
      const storedObjective = stored.find(entry => entry.objectiveCode === specific.code);
      pages.push({
        kind: "notes", title: `Plan de Acción · ${module.title}`, source: module.sourceLabel,
        introduction: marked(specific.code) ? "Objetivo incluido en el borrador municipal." : storedObjective ? `${storedObjective.status === "condicionado" ? "Objetivo condicionado" : "Objetivo propuesto"}. ${storedObjective.reason}` : "Objetivo de partida para revisar en la sesión.",
        entries: [
          { heading: "Objetivo general", text: plainProposalText(draft?.decisions[general.code]?.text || general.title) },
          { heading: "Objetivo específico", text: plainProposalText(draft?.decisions[specific.code]?.text || specific.title) },
          { heading: indicator.displayCode ?? indicator.code, text: `${indicator.title} (${indicator.unit})` },
        ],
      }, {
        kind: "notes", title: `Ficha de medición · ${indicator.displayCode ?? indicator.code}`, source: module.sourceLabel,
        introduction: indicator.title,
        entries: [
          { heading: "Definición", text: values?.definition || indicator.operationalDefinition },
          { heading: "Herramienta y fuente", text: [values?.instrument || indicator.measureReference?.instrument, worksheet?.context.source || indicator.suggestedSource].filter(Boolean).join(" · ") },
          { heading: "Cálculo y frecuencia", text: `${values?.calculation || indicator.measureReference?.calculation || indicator.calculationMethod} · ${values?.frequency || indicator.measureReference?.timing || indicator.periodicity}` },
          { heading: "Responsable", text: values?.owner || `Por acordar. Propuesta: ${indicator.measureReference?.suggestedCustodian || indicator.dataOwner}` },
          { heading: "Línea base y meta", text: `Base: ${measurements(worksheet?.baselineValues) || values?.baseline || "por medir"}. Meta: ${measurements(worksheet?.targetValues) || values?.target || "por acordar"}.` },
        ],
      });
    }
  }
  return pages;
}
