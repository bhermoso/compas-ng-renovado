import { selectedPlanDecision } from "../../domain/action-plan-catalog/DefinitiveActionPlanProjection";
import type { DeliberativePrioritySelection } from "../../domain/deliberative-prioritisation";
import type { ActionPlanCatalogModule } from "../../domain/action-plan-catalog/ActionPlanCatalog";
import { cleanActionPlanProposalText, planDecisionWithStatus, type PlanPreparationDraft } from "../../domain/action-plan-catalog/PlanPreparationDraft";
import { exportRedcapDictionaryToCsv, type RedcapDictionaryDefinition } from "../questionnaire/redcap";

interface ConsultationOption {
  code: string;
  label: string;
  indicator: string;
  measurement: string;
}

export interface ConsultationRules {
  maxChoices: number;
  maxObjectives: number;
  minResponses: number;
  minVotes: number;
}

export interface ConsultationResult {
  sourceFile: string;
  sourceSha256?: string;
  completed: number;
  ignored: number;
  votes: number[];
  proposed: string[];
  pending: string[];
  hasQuorum: boolean;
  observations: string[];
  tieResolution?: string;
  closePending?: boolean;
}

export interface PlanConsultation {
  id: string;
  municipalityId: string;
  priorityId: string;
  moduleId: string;
  moduleTitle: string;
  moduleVersion: string;
  createdAt: string;
  options: ConsultationOption[];
  rules: ConsultationRules;
  url?: string;
  applied?: { at: string; by: string; result: ConsultationResult };
}

export function planConsultationPriorityKey(selection: DeliberativePrioritySelection): string {
  return JSON.stringify([selection.id, selection.sourcePSLId, selection.sourcePSLVersion,
    selection.selectedScenarioIds, selection.catalogModuleLinks ?? [],
    selection.ownPriorities?.map(({id, catalogModuleIds, origin, citizenTopicIds}) =>
      [id, catalogModuleIds, origin, citizenTopicIds]) ?? []]);
}

export function consultationOptions(module: ActionPlanCatalogModule): ConsultationOption[] {
  return module.generalObjectives.flatMap(general => general.specificObjectives.map(objective => ({
    code: objective.code,
    label: `${objective.displayCode ?? objective.code} · ${objective.title}`,
    indicator: objective.indicator.title,
    measurement: objective.indicator.measureReference
      ? [objective.indicator.measureReference.instrument, objective.indicator.measureReference.limitation].join(" ")
      : objective.indicator.suggestedSource,
  })));
}

export function createPlanConsultation(
  municipalityId: string, priorityId: string, module: ActionPlanCatalogModule,
  selected: readonly string[], rules: ConsultationRules,
): PlanConsultation {
  const options = consultationOptions(module).filter(option => selected.includes(option.code));
  if (!options.length || options.length !== selected.length) throw new Error("Revisa los objetivos elegibles.");
  if (!Object.values(rules).every(n => Number.isSafeInteger(n) && n > 0) ||
      rules.maxChoices > options.length || rules.maxObjectives > options.length) {
    throw new Error("Indica los cuatro límites como enteros positivos. Los máximos de objetivos no pueden superar los elegibles.");
  }
  return {
    id: `pc_${crypto.randomUUID().replaceAll("-", "").slice(0, 12)}`,
    municipalityId, priorityId, moduleId: module.id, moduleTitle: module.title,
    moduleVersion: module.version, createdAt: new Date().toISOString(), options, rules: {...rules},
  };
}

export function consultationIsCurrent(
  consultation: PlanConsultation, municipalityId: string, priorityId: string | undefined,
  module: ActionPlanCatalogModule | undefined,
): boolean {
  if (consultation.municipalityId !== municipalityId || consultation.priorityId !== priorityId ||
      !module || module.id !== consultation.moduleId || module.version !== consultation.moduleVersion) return false;
  const current = consultationOptions(module).filter(option => consultation.options.some(saved => saved.code === option.code));
  return JSON.stringify(current) === JSON.stringify(consultation.options);
}

export function planConsultationDictionary(consultation: PlanConsultation): string {
  const formName = consultation.id;
  const dictionary: RedcapDictionaryDefinition = {
    instrumentName: formName,
    fields: [
      {fieldName: "record_id", formName, fieldType: "text", fieldLabel: "Identificador de registro", required: true},
      {
        fieldName: `${formName}_obj`, formName, fieldType: "checkbox",
        sectionHeader: consultation.moduleTitle,
        fieldLabel: "¿Qué objetivos propones incorporar al Plan de Acción?",
        fieldNote: `Puedes elegir hasta ${consultation.rules.maxChoices} objetivos. Si dejas todas las opciones sin marcar, se contará como abstención.`,
        fieldAnnotation: `@MAXCHECKED=${consultation.rules.maxChoices}`,
        choicesOrCalculations: consultation.options.map((option, i) =>
          `${i + 1}, ${[option.label, option.indicator, option.measurement].filter(Boolean).join(" · ").replaceAll("|", " / ")}`).join(" | "),
      },
      {fieldName: `${formName}_obs`, formName, fieldType: "notes", fieldLabel: "Observaciones (sin nombres ni datos personales)"},
    ],
  };
  return exportRedcapDictionaryToCsv(dictionary);
}

function readCsv(text: string): string[][] {
  const input = text.replace(/^\uFEFF/, "");
  const field = /(?:"((?:[^"]|"")*)"|([^",\r\n]*))([,\r\n]|$)/y;
  const rows: string[][] = [];
  let row: string[] = [];
  let offset = 0;
  while (offset < input.length) {
    field.lastIndex = offset;
    const match = field.exec(input);
    if (!match) throw new Error("CSV incorrecto. Exporta los datos brutos de REDCap en CSV separado por comas.");
    const [, quoted, unquoted, separator] = match;
    row.push(quoted === undefined ? unquoted : quoted.replaceAll('""', '"'));
    offset = field.lastIndex;
    if (separator === "," && offset < input.length) continue;
    if (separator === ",") row.push("");
    if (row.some(cell => cell.trim())) rows.push(row);
    row = [];
    if (separator === "\r" && input[offset] === "\n") offset++;
  }
  return rows;
}

export function readPlanConsultation(consultation: PlanConsultation, csv: string, sourceFile: string): ConsultationResult {
  const [header, ...rows] = readCsv(csv);
  const fields = ["record_id", `${consultation.id}_complete`, ...consultation.options.map((_, i) => `${consultation.id}_obj___${i + 1}`)];
  if (!header || !rows.length || new Set(header).size !== header.length || fields.some(name => !header.includes(name))) {
    throw new Error("El CSV no corresponde a esta consulta o no contiene respuestas. Exporta todas las columnas con nombres y valores brutos.");
  }
  const [recordIndex, completeIndex, ...choiceIndices] = fields.map(name => header.indexOf(name));
  const observationIndex = header.indexOf(`${consultation.id}_obs`);
  const votes = consultation.options.map(() => 0);
  const seen = new Set<string>();
  const observations: string[] = [];
  let completed = 0;
  for (const [index, row] of rows.entries()) {
    const id = row[recordIndex]?.trim();
    const status = row[completeIndex]?.trim();
    if (row.length !== header.length || !id || seen.has(id) || !["", "0", "1", "2"].includes(status)) {
      throw new Error(`Registro CSV ${index + 2} incorrecto o duplicado. Revisa el archivo antes del recuento.`);
    }
    seen.add(id);
    if (status !== "2") continue;
    const answers = choiceIndices.map(col => row[col].trim());
    if (answers.some(value => !["", "0", "1"].includes(value)) ||
        answers.filter(value => value === "1").length > consultation.rules.maxChoices) {
      throw new Error(`Registro CSV ${index + 2} con valores incompatibles o más elecciones de las permitidas.`);
    }
    answers.forEach((value, i) => { if (value === "1") votes[i]++; });
    const observation = row[observationIndex]?.trim();
    if (observation) observations.push(observation);
    completed++;
  }
  const hasQuorum = completed >= consultation.rules.minResponses;
  const ranked = consultation.options.map((option, i) => ({code: option.code, votes: votes[i]}))
    .filter(option => option.votes >= consultation.rules.minVotes)
    .sort((a, b) => b.votes - a.votes);
  const cutoff = ranked[consultation.rules.maxObjectives - 1]?.votes;
  const tie = cutoff !== undefined && ranked[consultation.rules.maxObjectives]?.votes === cutoff;
  const pending = tie ? ranked.filter(option => option.votes === cutoff).map(option => option.code) : [];
  const proposed = ranked.slice(0, consultation.rules.maxObjectives).filter(option => !pending.includes(option.code));
  return {sourceFile, completed, ignored: rows.length - completed, votes, hasQuorum,
    proposed: hasQuorum ? proposed.map(option => option.code) : [], pending, observations};
}

export function prepareConsultationDraft(
  consultation: PlanConsultation, module: ActionPlanCatalogModule, previous: PlanPreparationDraft | undefined,
  result: ConsultationResult, now: string,
): PlanPreparationDraft {
  const allowedCodes = new Set(consultation.options.map(option => option.code));
  if (!result.hasQuorum || result.pending.length || !result.proposed.length ||
      result.proposed.length > consultation.rules.maxObjectives ||
      new Set(result.proposed).size !== result.proposed.length ||
      result.proposed.some(code => !allowedCodes.has(code))) {
    throw new Error("La consulta necesita una revisión antes de incorporar objetivos.");
  }
  if (previous && (previous.municipalityId !== consultation.municipalityId ||
      previous.moduleId !== module.id || previous.version !== module.version)) {
    throw new Error("Revisa la compatibilidad del borrador de esta línea en el Plan de Acción.");
  }
  const decisions = {...previous?.decisions};
  function include(code: string, title: string) {
    if (decisions[code]?.status === "excluded") {
      throw new Error(`El borrador ya excluye ${code}. Revisa la decisión en el Plan de Acción antes de incorporar el resultado.`);
    }
    if (!decisions[code] || decisions[code].status === "pending") {
      decisions[code] = planDecisionWithStatus(decisions[code], cleanActionPlanProposalText(title), "included");
    }
  }
  include(module.id, module.strategicObjective);
  for (const general of module.generalObjectives) {
    for (const specific of general.specificObjectives) {
      if (result.proposed.includes(specific.code)) {
        include(general.code, general.title);
        include(specific.code, specific.title);
        include(specific.indicator.code, specific.indicator.title);
      } else if (result.closePending && (!decisions[specific.code] || decisions[specific.code].status === "pending") &&
          !selectedPlanDecision(decisions[specific.indicator.code])) {
        decisions[specific.code] = planDecisionWithStatus(decisions[specific.code], cleanActionPlanProposalText(specific.title), "excluded");
      }
    }
    if (result.closePending && (!decisions[general.code] || decisions[general.code].status === "pending") &&
        general.specificObjectives.every(specific => decisions[specific.code]?.status === "excluded")) {
      decisions[general.code] = planDecisionWithStatus(decisions[general.code], cleanActionPlanProposalText(general.title), "excluded");
    }
  }
  return {...previous, municipalityId: consultation.municipalityId, moduleId: module.id,
    version: module.version, updatedAt: now, decisions};
}
