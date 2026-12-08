import { selectedPlanDecision } from "../../domain/action-plan-catalog/DefinitiveActionPlanProjection";
import type { DeliberativePrioritySelection } from "../../domain/deliberative-prioritisation";
import type { ActionPlanCatalogModule } from "../../domain/action-plan-catalog/ActionPlanCatalog";
import { cleanActionPlanProposalText, planDecisionWithStatus, type PlanPreparationDraft } from "../../domain/action-plan-catalog/PlanPreparationDraft";
import { exportRedcapDictionaryToCsv, type RedcapDictionaryDefinition } from "../questionnaire/redcap";

interface ConsultationOption {
  code: string;
  label: string;
  indicator?: string;
  measurement?: string;
}

interface ConsultationGroup {
  code: string;
  label: string;
  specificCodes: string[];
}

export interface ConsultationRules {
  /** Límite por persona en el formato anterior, conservado para leer sus retornos. */
  maxChoices?: number;
  /** Límite opcional del resultado agregado de objetivos específicos. */
  maxObjectives?: number;
  minResponses: number;
  minVotes: number;
}

export interface ConsultationResult {
  sourceFile: string;
  sourceSha256?: string;
  completed: number;
  ignored: number;
  votes: number[];
  generalVotes?: number[];
  proposedGenerals?: string[];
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
  groups?: ConsultationGroup[];
  rules?: ConsultationRules;
  url?: string;
  applied?: { at: string; by: string; result: ConsultationResult };
}

export function planConsultationPriorityKey(selection: DeliberativePrioritySelection): string {
  return JSON.stringify([selection.id, selection.sourcePSLId, selection.sourcePSLVersion,
    selection.selectedScenarioIds, selection.catalogModuleLinks ?? [],
    ...(selection.adoptedModuleIds ? [selection.adoptedModuleIds] : []),
    selection.ownPriorities?.map(({id, catalogModuleIds, origin, citizenTopicIds}) =>
      [id, catalogModuleIds, origin, citizenTopicIds]) ?? []]);
}

function legacyConsultationOptions(module: ActionPlanCatalogModule): ConsultationOption[] {
  return module.generalObjectives.flatMap(general => general.specificObjectives.map(objective => ({
    code: objective.code,
    label: `${objective.displayCode ?? objective.code} · ${objective.title}`,
    indicator: objective.indicator.title,
    measurement: objective.indicator.measureReference
      ? [objective.indicator.measureReference.instrument, objective.indicator.measureReference.limitation].join(" ")
      : objective.indicator.suggestedSource,
  })));
}

export function consultationGroups(module: ActionPlanCatalogModule) {
  return module.generalObjectives.map(general => ({
    code: general.code,
    label: `${general.displayCode ?? general.code} · ${general.title}`,
    specifics: general.specificObjectives.map(objective => ({
      code: objective.code,
      label: `${objective.displayCode ?? objective.code} · ${objective.title}`,
    })),
  }));
}

export function consultationBallot(module: ActionPlanCatalogModule, selected?: readonly string[]) {
  const groups = consultationGroups(module).map(({code, label, specifics}) => ({
    code, label, specifics: specifics.filter(option => selected?.includes(option.code) ?? true),
  })).filter(group => group.specifics.length > 0);
  return {
    options: groups.flatMap(group => group.specifics),
    groups: groups.map(({code, label, specifics}): ConsultationGroup => ({
      code, label, specificCodes: specifics.map(option => option.code),
    })),
  };
}

export function createPlanConsultation(
  municipalityId: string, priorityId: string, module: ActionPlanCatalogModule,
  selected: readonly string[], rules?: Omit<ConsultationRules, "maxChoices">,
): PlanConsultation {
  const ballot = consultationBallot(module, selected);
  if (!ballot.options.length || ballot.options.length !== selected.length) throw new Error("Revisa los objetivos elegibles.");
  const consultation: PlanConsultation = {
    id: `pc_${crypto.randomUUID().replaceAll("-", "").slice(0, 12)}`,
    municipalityId, priorityId, moduleId: module.id, moduleTitle: module.title,
    moduleVersion: module.version, createdAt: new Date().toISOString(), ...ballot,
  };
  return rules ? setPlanConsultationRules(consultation, rules) : consultation;
}

export function setPlanConsultationRules(
  consultation: PlanConsultation, {minResponses, minVotes, maxObjectives}: Omit<ConsultationRules, "maxChoices">,
): PlanConsultation {
  if (consultation.rules) throw new Error("Las reglas de esta consulta ya están fijadas.");
  const limits = maxObjectives === undefined ? [minResponses, minVotes] : [minResponses, minVotes, maxObjectives];
  if (!limits.every(n => Number.isSafeInteger(n) && n > 0) || (maxObjectives ?? 0) > consultation.options.length) {
    throw new Error("Usa números enteros positivos. El máximo de específicos no puede superar los elegibles.");
  }
  return {...consultation, rules: {minResponses, minVotes, ...(maxObjectives === undefined ? {} : {maxObjectives})}};
}

export function consultationIsCurrent(
  consultation: PlanConsultation, municipalityId: string, priorityId: string | undefined,
  module: ActionPlanCatalogModule | undefined,
): boolean {
  if (consultation.municipalityId !== municipalityId || consultation.priorityId !== priorityId ||
      !module || module.id !== consultation.moduleId || module.version !== consultation.moduleVersion) return false;
  const selected = consultation.options.map(option => option.code);
  if (consultation.groups) {
    const current = consultationBallot(module, selected);
    return JSON.stringify(current.groups) === JSON.stringify(consultation.groups) &&
      JSON.stringify(current.options) === JSON.stringify(consultation.options);
  }
  const current = legacyConsultationOptions(module).filter(option => selected.includes(option.code));
  return JSON.stringify(current) === JSON.stringify(consultation.options);
}

function checkboxColumns(consultation: PlanConsultation) {
  const {id, options, groups} = consultation;
  const generals = groups?.map((_, i) => `${id}_og___${i + 1}`) ?? [];
  const specifics = groups
    ? groups.flatMap((group, i) => group.specificCodes.map((_, j) => ({column: `${id}_oe_${i + 1}___${j + 1}`, parent: i})))
    : options.map((_, i) => ({column: `${id}_obj___${i + 1}`, parent: undefined}));
  return {generals, specifics};
}

export function planConsultationQuestions({groups, options}: Pick<PlanConsultation, "groups" | "options">) {
  return {
    general: {
      label: "¿Qué objetivos generales propones incorporar al Plan de Acción?",
      note: "Puedes elegir todos los que consideres oportunos. Si dejas todas las opciones sin marcar, se contará como abstención.",
      options: groups ?? [],
    },
    specifics: groups?.map(group => ({
      generalCode: group.code,
      label: `¿Qué objetivos específicos propones dentro de ${group.label}?`,
      note: "Puedes marcar tantos como quieras o dejar este objetivo general pendiente de concretar.",
      options: group.specificCodes.map(code => options.find(option => option.code === code)!),
    })) ?? [],
    observations: "Observaciones (sin nombres ni datos personales)",
  };
}

export function planConsultationDictionary(consultation: PlanConsultation): string {
  const {id: formName, groups, options} = consultation;
  const legacyLimit = consultation.rules?.maxChoices;
  const questions = planConsultationQuestions(consultation);
  const choices = (items: ReadonlyArray<{label: string}>) => items.map(({label}, i) =>
    `${i + 1}, ${label.replaceAll("|", " / ")}`).join(" | ");
  const dictionary: RedcapDictionaryDefinition = {
    instrumentName: formName,
    fields: [
      {fieldName: "record_id", formName, fieldType: "text", fieldLabel: "Identificador de registro", required: true},
      ...(groups ? [
        {
          fieldName: `${formName}_og`, formName, fieldType: "checkbox",
          sectionHeader: consultation.moduleTitle,
          fieldLabel: questions.general.label,
          fieldNote: questions.general.note,
          choicesOrCalculations: choices(questions.general.options),
        },
        ...questions.specifics.map((question, i) => ({
          fieldName: `${formName}_oe_${i + 1}`, formName, fieldType: "checkbox",
          fieldLabel: question.label,
          fieldNote: question.note,
          branchingLogic: `[${formName}_og(${i + 1})] = '1'`,
          choicesOrCalculations: choices(question.options),
        })),
      ] : [{
        fieldName: `${formName}_obj`, formName, fieldType: "checkbox",
        sectionHeader: consultation.moduleTitle,
        fieldLabel: "¿Qué objetivos propones incorporar al Plan de Acción?",
        fieldNote: `Puedes elegir hasta ${legacyLimit} objetivos. Si dejas todas las opciones sin marcar, se contará como abstención.`,
        fieldAnnotation: `@MAXCHECKED=${legacyLimit}`,
        choicesOrCalculations: choices(options.map(option => ({
          label: [option.label, option.indicator, option.measurement].filter(Boolean).join(" · "),
        }))),
      }]),
      {fieldName: `${formName}_obs`, formName, fieldType: "notes", fieldLabel: questions.observations},
    ],
  };
  return exportRedcapDictionaryToCsv(dictionary);
}

export function readCsv(text: string): string[][] {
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
  const rules = consultation.rules;
  if (!rules) throw new Error("Fija las reglas para poder leer el retorno de REDCap.");
  const [header, ...rows] = readCsv(csv);
  const {generals, specifics} = checkboxColumns(consultation);
  const fields = ["record_id", `${consultation.id}_complete`, ...specifics.map(({column}) => column), ...generals];
  if (!header || !rows.length || new Set(header).size !== header.length || fields.some(name => !header.includes(name))) {
    throw new Error("El CSV no corresponde a esta consulta o no contiene respuestas. Exporta todas las columnas con nombres y valores brutos.");
  }
  const [recordIndex, completeIndex, ...choiceIndices] = fields.map(name => header.indexOf(name));
  const specificIndices = choiceIndices.slice(0, specifics.length);
  const generalIndices = choiceIndices.slice(specifics.length);
  const observationIndex = header.indexOf(`${consultation.id}_obs`);
  const votes = consultation.options.map(() => 0);
  const generalVotes = generals.map(() => 0);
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
    const answers = specificIndices.map(col => row[col].trim());
    const generalAnswers = generalIndices.map(col => row[col].trim());
    if ([...answers, ...generalAnswers].some(value => !["", "0", "1"].includes(value)) ||
        (!consultation.groups && answers.filter(value => value === "1").length > (rules.maxChoices ?? 0))) {
      throw new Error(`Registro CSV ${index + 2} con valores incompatibles o más elecciones de las permitidas.`);
    }
    if (specifics.some(({parent}, i) => parent !== undefined && answers[i] === "1" && generalAnswers[parent] !== "1")) {
      throw new Error(`Registro CSV ${index + 2} con un objetivo específico marcado sin su objetivo general.`);
    }
    answers.forEach((value, i) => { if (value === "1") votes[i]++; });
    generalAnswers.forEach((value, i) => { if (value === "1") generalVotes[i]++; });
    const observation = row[observationIndex]?.trim();
    if (observation) observations.push(observation);
    completed++;
  }
  const hasQuorum = completed >= rules.minResponses;
  const ranked = consultation.options.map((option, i) => ({code: option.code, votes: votes[i]}))
    .filter(option => option.votes >= rules.minVotes)
    .sort((a, b) => b.votes - a.votes);
  const maxObjectives = rules.maxObjectives ?? ranked.length;
  const cutoff = ranked[maxObjectives - 1]?.votes;
  const tie = cutoff !== undefined && ranked[maxObjectives]?.votes === cutoff;
  const pending = tie ? ranked.filter(option => option.votes === cutoff).map(option => option.code) : [];
  const proposed = ranked.slice(0, maxObjectives).filter(option => !pending.includes(option.code));
  const groups = consultation.groups;
  const proposedGenerals = groups?.filter((_, i) => hasQuorum && generalVotes[i] >= rules.minVotes).map(group => group.code);
  return {sourceFile, completed, ignored: rows.length - completed, votes, hasQuorum,
    proposed: hasQuorum ? proposed.map(option => option.code) : [], pending, observations,
    ...(groups ? {generalVotes, proposedGenerals} : {})};
}

export function prepareConsultationDraft(
  consultation: PlanConsultation, module: ActionPlanCatalogModule, previous: PlanPreparationDraft | undefined,
  result: ConsultationResult, now: string,
): PlanPreparationDraft {
  const allowedCodes = new Set(consultation.options.map(option => option.code));
  const proposedGenerals = new Set(result.proposedGenerals ?? []);
  const allowedGenerals = new Set(consultation.groups?.map(group => group.code));
  if (!consultation.rules || !result.hasQuorum || result.pending.length || (!result.proposed.length && !proposedGenerals.size) ||
      result.proposed.length > (consultation.rules.maxObjectives ?? allowedCodes.size) ||
      new Set(result.proposed).size !== result.proposed.length ||
      result.proposed.some(code => !allowedCodes.has(code)) ||
      [...proposedGenerals].some(code => !allowedGenerals.has(code)) ||
      consultation.groups?.some(group => group.specificCodes.some(code => result.proposed.includes(code)) && !proposedGenerals.has(group.code))) {
    throw new Error("La consulta necesita una revisión antes de incorporar objetivos.");
  }
  if (previous && (previous.municipalityId !== consultation.municipalityId ||
      previous.moduleId !== module.id || previous.version !== module.version)) {
    throw new Error("Revisa la compatibilidad del borrador de esta línea en el Plan de Acción.");
  }
  const decisions = {...previous?.decisions};
  const literal = module.strategicObjectiveProvenance?.kind === "literal";
  function include(code: string, title: string) {
    if (decisions[code]?.status === "excluded") {
      throw new Error(`El borrador ya excluye ${code}. Revisa la decisión en el Plan de Acción antes de incorporar el resultado.`);
    }
    if (literal && decisions[code]?.status === "modified") {
      throw new Error(`Revisa la redacción anterior de ${code} en el Plan de Acción antes de incorporar el resultado.`);
    }
    if (!decisions[code] || decisions[code].status === "pending") {
      decisions[code] = literal ? { status: "included", sourceText: title } :
        planDecisionWithStatus(decisions[code], cleanActionPlanProposalText(title), "included");
    }
  }
  include(module.id, module.strategicObjective);
  for (const general of module.generalObjectives) {
    const generalChosen = proposedGenerals.has(general.code);
    const needsSpecificDecision = generalChosen && !general.specificObjectives.some(specific => result.proposed.includes(specific.code));
    if (generalChosen) include(general.code, general.title);
    for (const specific of general.specificObjectives) {
      if (result.proposed.includes(specific.code)) {
        include(general.code, general.title);
        include(specific.code, specific.title);
        include(specific.indicator.code, specific.indicator.title);
      } else if (result.closePending && !needsSpecificDecision && (!decisions[specific.code] || decisions[specific.code].status === "pending") &&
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
