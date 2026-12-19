/**
 * «<Municipio> elige»: presentación del Perfil vigente y consulta ciudadana
 * sobre las líneas, los objetivos generales y los específicos del Plan de
 * Acción (CONTRACT-ACTION-PLAN-CATALOG §15).
 *
 * - Si el Grupo Motor ha registrado una priorización vigente, se ofrecen solo
 *   las líneas que adoptó; si no, todas las del catálogo.
 * - Elegir un objetivo específico implica elegir su objetivo general y su
 *   línea; elegir un general implica su línea.
 * - La recogida se hace en REDCap: COMPÁS prepara el diccionario y lee la
 *   exportación. El resultado informa al Grupo Motor; no modifica el Plan.
 * - Los textos del Perfil se reproducen literalmente; los de la consulta son
 *   los del catálogo.
 */
import type { ActionPlanCatalogModule } from "../../domain/action-plan-catalog/ActionPlanCatalog";
import type { ExternalHealthProfile } from "../../domain/health-profile/ExternalHealthProfile";
import { exportRedcapDictionaryToCsv, type RedcapDictionaryDefinition, type RedcapFieldDefinition } from "../questionnaire/redcap";
import { readCsv } from "./planConsultation";
import { municipalChoiceInfographicHtml, surveyClosingHtml, surveyIntroHtml, surveyLineCardHtml, surveyQuestionHtml } from "./municipalChoiceInfographic";
import { discardedPresentation, omitProposals, profileProposals } from "../health-profile/profileChoices";
import { parseProfileStructure, type ProfileKeyFigure, type ProfileRecommendationType } from "../health-profile/profileStructure";

export interface MunicipalChoiceItem {
  code: string;
  label: string;
  source?: string;
  indicatorSource?: string;
  /** Indicador del catálogo asociado (solo objetivos específicos). Informa; no se pregunta. */
  indicator?: string;
  /** Alcance y ficha de la propuesta local; no son preguntas de la encuesta. */
  localScope?: string;
  comparison?: string;
  caution?: string;
}

export interface MunicipalChoiceGeneral extends MunicipalChoiceItem {
  /** Nombre del bloque temático de la propuesta; no reemplaza el objetivo literal. */
  blockTitle?: string;
  specifics: MunicipalChoiceItem[];
}

export interface MunicipalChoiceLine {
  moduleId: string;
  moduleVersion: string;
  title: string;
  strategicObjective: string;
  strategicSource?: string;
  generals: MunicipalChoiceGeneral[];
}

/** «grupo-motor»: líneas adoptadas en la priorización vigente; «catalogo»: todas. */
export type MunicipalChoiceBasis = "grupo-motor" | "catalogo";

export interface MunicipalChoiceOffer {
  basis: MunicipalChoiceBasis;
  /** Formato fijado al guardar. Los cuestionarios anteriores conservan sus columnas. */
  format?: "literal";
  priorityId?: string;
  /** Identificador de la propuesta única de trabajo (no equivale a aprobación del Plan). */
  proposalVersion?: string;
  /** Consulta de elección abierta: ofrece toda la jerarquía, sin recortes por preselección. */
  catalogScope?: "catalogo-completo";
  /** Modalidad de elección popular: aprobación del Perfil por el Grupo Motor en que se apoya. */
  profileApproval?: { id: string; profileId: string; sessionDate: string };
  lines: MunicipalChoiceLine[];
}

/**
 * Aprobación del Perfil vigente por el Grupo Motor (CONTRACT-ACTION-PLAN-CATALOG
 * §15). Habilita la modalidad de elección popular cuando no hay priorización.
 * Se conserva el historial; retirar una aprobación la marca, no la borra.
 */
export interface GroupMotorProfileApproval {
  id: string;
  profileId: string;
  profileTitle: string;
  /** Fecha de la sesión del Grupo Motor (AAAA-MM-DD). */
  sessionDate: string;
  /** Acta o referencia de la sesión. */
  reference?: string;
  recordedBy: string;
  recordedAt: string;
  withdrawnAt?: string;
  withdrawnBy?: string;
}

export function createGroupMotorProfileApproval(
  profile: { id: string; title: string; status: string } | undefined,
  input: { sessionDate: string; reference?: string; recordedBy: string },
  now = new Date().toISOString(),
): GroupMotorProfileApproval {
  if (!profile) throw new Error("No hay un Perfil vigente que aprobar.");
  if (profile.status !== "validated") throw new Error("El equipo técnico debe validar la revisión del Perfil antes de que la apruebe el Grupo Motor.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.sessionDate) || input.sessionDate > now.slice(0, 10)) throw new Error("Indica la fecha de la sesión del Grupo Motor.");
  if (!input.recordedBy.trim()) throw new Error("Indica quién registra la aprobación.");
  const reference = input.reference?.trim();
  return {
    id: `gma_${crypto.randomUUID().replaceAll("-", "").slice(0, 12)}`,
    profileId: profile.id, profileTitle: profile.title, sessionDate: input.sessionDate,
    ...(reference ? { reference } : {}), recordedBy: input.recordedBy.trim(), recordedAt: now,
  };
}

/** Aprobación en vigor para la revisión vigente del Perfil, si la hay. */
/**
 * Una aprobación del historial se puede eliminar si no es la vigente y nada del
 * expediente la cita (decisión del responsable, 12/12/2026). `citing` es el
 * texto serializado de lo que podría citarla: las consultas «elige».
 */
export function canDeleteProfileApproval(
  approval: GroupMotorProfileApproval,
  current: GroupMotorProfileApproval | undefined,
  citing: string,
): boolean {
  return approval !== current && !citing.includes(approval.id);
}

export function currentProfileApproval(
  approvals: readonly GroupMotorProfileApproval[] | undefined,
  profileId: string | undefined,
): GroupMotorProfileApproval | undefined {
  if (!profileId) return undefined;
  return [...(approvals ?? [])].reverse().find(a => a.profileId === profileId && !a.withdrawnAt);
}

export interface MunicipalChoiceResult {
  sourceFile: string;
  sourceSha256?: string;
  readAt: string;
  /** Registros con el formulario completo. */
  completed: number;
  /** Registros incompletos, no contados. */
  ignored: number;
  /** Completos sin ninguna marca. */
  abstentions: number;
  /** Votos por línea, general y específico, con la implicación aplicada. */
  lineVotes: number[];
  generalVotes: number[][];
  specificVotes: number[][][];
  observations: string[];
}

export interface MunicipalChoiceConsultation extends MunicipalChoiceOffer {
  id: string;
  kind: "municipio-elige";
  municipalityId: string;
  createdAt: string;
  /** Enlace público de la encuesta en REDCap. */
  url?: string;
  /** Lo que la encuesta presenta antes de las preguntas, fijado al preparar la consulta. */
  presentation?: MunicipalChoicePresentation;
  result?: MunicipalChoiceResult;
}

export function municipalChoiceLine(module: ActionPlanCatalogModule): MunicipalChoiceLine {
  return {
    moduleId: module.id,
    moduleVersion: module.version,
    title: module.title,
    strategicObjective: module.strategicObjective,
    ...(module.strategicObjectiveProvenance?.repertoire ? { strategicSource: module.strategicObjectiveProvenance.source } : {}),
    generals: module.generalObjectives.map(general => ({
      code: general.code,
      label: general.title,
      ...(general.provenance?.repertoire ? { source: general.provenance.source } : {}),
      specifics: general.specificObjectives.map(specific => ({
        code: specific.code, label: specific.title, indicator: specific.indicator.title,
        ...(specific.provenance?.repertoire ? { source: specific.provenance.source } : {}),
        ...(specific.indicator.provenance?.repertoire ? { indicatorSource: specific.indicator.provenance.source } : {}),
      })),
    })),
  };
}

/**
 * Líneas que se ofrecen. Con una priorización vigente del Grupo Motor
 * (`priorityId`), solo las líneas que adoptó (`adopted`), aunque sean
 * ninguna; sin priorización, todo el catálogo.
 */
export function municipalChoiceOffer(
  catalog: readonly ActionPlanCatalogModule[],
  adopted: readonly ActionPlanCatalogModule[],
  priorityId: string | undefined,
  profileApproval?: GroupMotorProfileApproval,
): MunicipalChoiceOffer {
  if (priorityId) return { basis: "grupo-motor", format: "literal", priorityId, lines: adopted.map(municipalChoiceLine) };
  return {
    basis: "catalogo",
    format: "literal",
    ...(profileApproval ? { profileApproval: { id: profileApproval.id, profileId: profileApproval.profileId, sessionDate: profileApproval.sessionDate } } : {}),
    lines: catalog.map(municipalChoiceLine),
  };
}

/**
 * «<Municipio> elige» incluye siempre todo el catálogo, con todos sus objetivos
 * generales y específicos (decisión del responsable, 19/12/2026). Una
 * priorización vigente del Grupo Motor se cita; sin ella, la consulta exige
 * la aprobación del Perfil vigente por el Grupo Motor.
 */
export function municipalChoiceCompleteOffer(
  catalog: readonly ActionPlanCatalogModule[],
  priorityId: string | undefined,
  profileApproval?: GroupMotorProfileApproval,
): MunicipalChoiceOffer {
  const full = municipalChoiceOffer(catalog, [], undefined, profileApproval);
  return { ...full, ...(priorityId ? { basis: "grupo-motor" as const, priorityId } : {}), catalogScope: "catalogo-completo" };
}

/** Motivo por el que no se puede preparar la consulta con esta oferta, si lo hay. */
export function municipalChoiceBlockedReason(offer: MunicipalChoiceOffer): string | undefined {
  if (offer.proposalVersion && !offer.priorityId) return "Para generar el diccionario, confirma la priorización vigente de las dos líneas del Grupo Motor. La propuesta se puede revisar entretanto.";
  if (offer.basis === "grupo-motor" && !offer.lines.length) return "La priorización vigente del Grupo Motor no adopta líneas del catálogo del Plan de Acción.";
  if (offer.catalogScope === "catalogo-completo" && !offer.profileApproval && !offer.priorityId) return "Para publicar la consulta sobre todo el catálogo, registra primero la aprobación del Perfil vigente por el Grupo Motor en Priorización.";
  if (offer.basis === "catalogo" && !offer.profileApproval) {
    return "Sin priorización del Grupo Motor, la consulta es de elección popular: ofrece todas las líneas del Plan con sus objetivos generales y específicos, y requiere que el Grupo Motor haya aprobado antes el Perfil vigente. La aprobación se registra en «Priorización → Decisión del Grupo Motor».";
  }
  if (offer.format === "literal" && offer.lines.length === 1 && !offer.lines[0].generals.length) {
    return "Marca al menos un objetivo si el cuestionario ofrece una sola línea.";
  }
  return undefined;
}

/** Marcas con la implicación aplicada: específico → general → línea. */
export function impliedMarks(lines: readonly MunicipalChoiceLine[], marked: ReadonlySet<string>): Set<string> {
  const out = new Set<string>();
  for (const line of lines) {
    let lineChosen = marked.has(line.moduleId);
    for (const general of line.generals) {
      let generalChosen = marked.has(general.code);
      for (const specific of general.specifics) {
        if (marked.has(specific.code)) { out.add(specific.code); generalChosen = true; }
      }
      if (generalChosen) { out.add(general.code); lineChosen = true; }
    }
    if (lineChosen) out.add(line.moduleId);
  }
  return out;
}

/** Quitar una marca quita también lo que depende de ella. */
export function unmark(lines: readonly MunicipalChoiceLine[], marked: ReadonlySet<string>, code: string): Set<string> {
  const out = new Set(marked);
  out.delete(code);
  for (const line of lines) {
    if (line.moduleId === code) {
      for (const general of line.generals) { out.delete(general.code); general.specifics.forEach(s => out.delete(s.code)); }
    }
    for (const general of line.generals) if (general.code === code) general.specifics.forEach(s => out.delete(s.code));
  }
  return out;
}

export interface MunicipalChoicePresentation {
  municipalityName: string;
  profile?: MunicipalChoiceProfile;
}

export function createMunicipalChoiceConsultation(
  municipalityId: string,
  offer: MunicipalChoiceOffer,
  now = new Date().toISOString(),
  presentation?: MunicipalChoicePresentation,
): MunicipalChoiceConsultation {
  if (!offer.lines.length) throw new Error("No hay líneas que ofrecer.");
  const blocked = municipalChoiceBlockedReason(offer);
  if (blocked) throw new Error(blocked);
  return {
    id: `me_${crypto.randomUUID().replaceAll("-", "").slice(0, 12)}`,
    kind: "municipio-elige", municipalityId, createdAt: now, ...offer,
    ...(presentation ? { presentation } : {}),
  };
}

/** El Perfil presentado en la encuesta ya no es la revisión vigente. */
export function municipalChoicePresentationIsStale(consultation: MunicipalChoiceConsultation, profile: MunicipalChoiceProfile | undefined): boolean {
  const shown = consultation.presentation?.profile;
  return JSON.stringify(shown ?? null) !== JSON.stringify(profile ?? null);
}

/** Todos los códigos (líneas, generales, específicos) de unas líneas. */
export function municipalChoiceCodes(lines: readonly MunicipalChoiceLine[]): Set<string> {
  const codes = new Set<string>();
  for (const line of lines) {
    codes.add(line.moduleId);
    for (const general of line.generals) {
      codes.add(general.code);
      general.specifics.forEach(specific => codes.add(specific.code));
    }
  }
  return codes;
}

/**
 * Lo que el equipo técnico decide preguntar: la oferta reducida a los elementos
 * marcados, con la implicación aplicada (un específico arrastra su general y su
 * línea). Un general sin específicos marcados se pregunta solo como general.
 */
export function municipalChoiceSelection(offer: MunicipalChoiceOffer, marked: ReadonlySet<string>): MunicipalChoiceOffer {
  if (offer.catalogScope === "catalogo-completo") return offer;
  const chosen = impliedMarks(offer.lines, marked);
  return {
    ...offer,
    lines: offer.lines.filter(line => chosen.has(line.moduleId)).map(line => ({
      ...line,
      generals: line.generals.filter(general => chosen.has(general.code)).map(general => ({
        ...general,
        specifics: general.specifics.filter(specific => chosen.has(specific.code)),
      })),
    })).filter(line => offer.format !== "literal" || offer.basis !== "grupo-motor" || line.generals.length > 0),
  };
}

/**
 * La consulta guardada sigue correspondiendo a la oferta vigente: misma base,
 * priorización y aprobación, y sus elementos siguen en la oferta con el mismo
 * texto y versión.
 */
export function municipalChoiceIsCurrent(consultation: MunicipalChoiceConsultation, municipalityId: string, offer: MunicipalChoiceOffer): boolean {
  return consultation.municipalityId === municipalityId && consultation.basis === offer.basis && consultation.format === offer.format &&
    consultation.priorityId === offer.priorityId && consultation.profileApproval?.id === offer.profileApproval?.id &&
    consultation.proposalVersion === offer.proposalVersion && consultation.catalogScope === offer.catalogScope &&
    JSON.stringify(consultation.lines) === JSON.stringify(offer.proposalVersion || offer.catalogScope === "catalogo-completo" ? offer.lines : municipalChoiceSelection(offer, municipalChoiceCodes(consultation.lines)).lines);
}

/** La consulta vigente: la última guardada que corresponde a la oferta. */
export function currentMunicipalChoice(
  consultations: readonly MunicipalChoiceConsultation[],
  municipalityId: string,
  offer: MunicipalChoiceOffer | undefined,
): MunicipalChoiceConsultation | undefined {
  if (!offer) return undefined;
  return [...consultations].reverse().find(c => municipalChoiceIsCurrent(c, municipalityId, offer));
}

/** Un título citado dentro de una pregunta no lleva su punto final. */
const inQuote = (title: string) => title.trim().replace(/\.$/, "");

export const MUNICIPAL_CHOICE_QUESTIONS = {
  lines: "¿Qué líneas propones que trabaje el Plan de Acción?",
  linesNote: "Puedes marcar todas las que consideres oportunas.",
  generals: (line: string) => `Dentro de «${inQuote(line)}», ¿qué objetivos generales propones?`,
  generalsNote: "Marca los que quieras. Si eliges un objetivo general, eliges también su línea.",
  specifics: (general: string) => `Dentro de «${inQuote(general)}», ¿qué objetivos específicos propones?`,
  specificsNote: "Marca los que quieras. Si eliges un objetivo específico, eliges también su objetivo general y su línea.",
  observations: "Observaciones (sin nombres ni datos personales)",
} as const;

const choices = (labels: readonly string[]) => labels.map((label, i) => `${i + 1}, ${label.replaceAll("|", " / ")}`).join(" | ");

export function municipalChoiceAsksLines(consultation: Pick<MunicipalChoiceOffer, "lines" | "basis" | "format">): boolean {
  return consultation.lines.length > 1 && (consultation.format !== "literal" || consultation.basis === "catalogo");
}

function fieldNames(consultation: Pick<MunicipalChoiceConsultation, "id" | "lines" | "basis" | "format">) {
  const { id, lines } = consultation;
  return {
    lines: municipalChoiceAsksLines(consultation) ? `${id}_lin` : undefined,
    generals: lines.map((_, i) => `${id}_og${i + 1}`),
    specifics: lines.map((line, i) => line.generals.map((_, j) => `${id}_oe${i + 1}_${j + 1}`)),
    observations: `${id}_obs`,
  };
}

/** Diccionario de datos REDCap. Con una sola línea no se pregunta por la línea. */
export function municipalChoiceDictionary(consultation: MunicipalChoiceConsultation): string {
  const formName = consultation.id;
  const names = fieldNames(consultation);
  const q = MUNICIPAL_CHOICE_QUESTIONS;
  const literal = consultation.format === "literal";
  const municipalityName = consultation.presentation?.municipalityName;
  const total = consultation.lines.length;
  // Opciones en columna, alineadas a la izquierda bajo la pregunta.
  const checkbox = { fieldType: "checkbox", customAlignment: "LV" } as const;
  const fields: RedcapFieldDefinition[] = [
    { fieldName: "record_id", formName, fieldType: "text", fieldLabel: "Identificador de registro", required: true },
  ];
  if (consultation.presentation) {
    fields.push({
      fieldName: `${consultation.id}_perfil`, formName, fieldType: "descriptive",
      fieldLabel: municipalChoiceInfographicHtml(consultation.presentation.municipalityName, consultation.presentation.profile),
    });
  }
  if (municipalityName) {
    fields.push({
      fieldName: `${formName}_intro`, formName, fieldType: "descriptive", sectionHeader: "Tu propuesta",
      fieldLabel: surveyIntroHtml(municipalityName, Boolean(names.lines), total),
    });
  }
  if (names.lines) {
    fields.push({
      fieldName: names.lines, formName, ...checkbox, sectionHeader: "Líneas del Plan de Acción",
      fieldLabel: surveyQuestionHtml(q.lines), fieldNote: q.linesNote,
      choicesOrCalculations: choices(consultation.lines.map(l => consultation.catalogScope === "catalogo-completo" ? l.title : literal ? l.strategicObjective || l.title : l.title)),
    });
  }
  consultation.lines.forEach((line, i) => {
    const section = `Línea ${i + 1}${total > 1 ? ` de ${total}` : ""} · ${line.title}`;
    const shown = names.lines ? { branchingLogic: `[${names.lines}(${i + 1})] = '1'` } : {};
    if (literal) fields.push({
      fieldName: `${formName}_le${i + 1}`, formName, fieldType: "descriptive", sectionHeader: section,
      fieldLabel: surveyLineCardHtml(i + 1, total, line.title, line.strategicObjective, line.strategicSource), ...shown,
    });
    if (literal && !line.generals.length) return;
    fields.push({
      fieldName: names.generals[i], formName, ...checkbox,
      ...(literal ? {} : { sectionHeader: section }),
      fieldLabel: surveyQuestionHtml(q.generals(line.title)), fieldNote: q.generalsNote,
      choicesOrCalculations: choices(line.generals.map(g => g.label)), ...shown,
    });
    line.generals.forEach((general, j) => {
      if (!general.specifics.length) return;
      fields.push({
        fieldName: names.specifics[i][j], formName, ...checkbox,
        fieldLabel: surveyQuestionHtml(q.specifics(general.label)), fieldNote: q.specificsNote,
        choicesOrCalculations: choices(general.specifics.map(s => s.label)),
        branchingLogic: `[${names.generals[i]}(${j + 1})] = '1'`,
      });
    });
  });
  fields.push({
    fieldName: names.observations, formName, fieldType: "notes", sectionHeader: "Para terminar",
    fieldLabel: surveyQuestionHtml(q.observations, "Si quieres, explica tu elección o propón algo que no aparezca en la lista."),
  });
  if (municipalityName) {
    fields.push({ fieldName: `${formName}_fin`, formName, fieldType: "descriptive", fieldLabel: surveyClosingHtml(municipalityName) });
  }
  const dictionary: RedcapDictionaryDefinition = { instrumentName: formName, fields };
  return exportRedcapDictionaryToCsv(dictionary);
}

/**
 * Lee la exportación de REDCap (datos brutos, CSV) y cuenta los votos con la
 * implicación aplicada. Una marca en un específico cuenta para su general y su
 * línea, aunque la persona no los marcara.
 */
export function readMunicipalChoice(consultation: MunicipalChoiceConsultation, csv: string, sourceFile: string, readAt = new Date().toISOString()): MunicipalChoiceResult {
  const [header, ...rows] = readCsv(csv);
  const names = fieldNames(consultation);
  const col = (name: string) => header?.indexOf(name) ?? -1;
  const lineCols = names.lines ? consultation.lines.map((_, i) => col(`${names.lines}___${i + 1}`)) : [];
  const generalCols = consultation.lines.map((line, i) => line.generals.map((_, j) => col(`${names.generals[i]}___${j + 1}`)));
  const specificCols = consultation.lines.map((line, i) => line.generals.map((general, j) =>
    general.specifics.map((_, k) => col(`${names.specifics[i][j]}___${k + 1}`))));
  const required = [col("record_id"), col(`${consultation.id}_complete`), ...lineCols, ...generalCols.flat(), ...specificCols.flat(2)];
  if (!header || !rows.length || new Set(header).size !== header.length || required.some(index => index < 0)) {
    throw new Error("El CSV no corresponde a esta consulta o no contiene respuestas. Exporta todas las columnas con nombres y valores brutos.");
  }
  const [recordIndex, completeIndex] = required;
  const lineVotes = consultation.lines.map(() => 0);
  const generalVotes = consultation.lines.map(line => line.generals.map(() => 0));
  const specificVotes = consultation.lines.map(line => line.generals.map(general => general.specifics.map(() => 0)));
  const observations: string[] = [];
  const seen = new Set<string>();
  let completed = 0;
  let abstentions = 0;
  for (const [index, row] of rows.entries()) {
    const id = row[recordIndex]?.trim();
    const status = row[completeIndex]?.trim();
    if (row.length !== header.length || !id || seen.has(id) || !["", "0", "1", "2"].includes(status)) {
      throw new Error(`Registro CSV ${index + 2} incorrecto o duplicado. Revisa el archivo antes del recuento.`);
    }
    seen.add(id);
    if (status !== "2") continue;
    const value = (c: number) => {
      const v = row[c].trim();
      if (!["", "0", "1"].includes(v)) throw new Error(`Registro CSV ${index + 2} con valores incompatibles.`);
      return v === "1";
    };
    const marked = new Set<string>();
    consultation.lines.forEach((line, i) => {
      if (names.lines && value(lineCols[i])) marked.add(line.moduleId);
      line.generals.forEach((general, j) => {
        if (value(generalCols[i][j])) marked.add(general.code);
        general.specifics.forEach((specific, k) => { if (value(specificCols[i][j][k])) marked.add(specific.code); });
      });
    });
    const implied = impliedMarks(consultation.lines, marked);
    if (!implied.size) abstentions++;
    consultation.lines.forEach((line, i) => {
      if (implied.has(line.moduleId)) lineVotes[i]++;
      line.generals.forEach((general, j) => {
        if (implied.has(general.code)) generalVotes[i][j]++;
        general.specifics.forEach((specific, k) => { if (implied.has(specific.code)) specificVotes[i][j][k]++; });
      });
    });
    const observation = row[col(names.observations)]?.trim();
    if (observation) observations.push(observation);
    completed++;
  }
  return { sourceFile, readAt, completed, ignored: rows.length - completed, abstentions, lineVotes, generalVotes, specificVotes, observations };
}

export interface MunicipalChoiceProfile {
  /** Identificador de la revisión del Perfil. */
  id: string;
  title: string;
  period: string;
  validated: boolean;
  figures: ProfileKeyFigure[];
  overallReading: string[];
  conclusions: { id: string; text: string }[];
  recommendations: { id: string; text: string; type?: ProfileRecommendationType | string; body?: string }[];
}

/**
 * Lo que la herramienta muestra del Perfil vigente: cifras clave, lectura de
 * conjunto, conclusiones y recomendaciones, con su texto literal. En una
 * revisión validada se omiten las propuestas descartadas por el equipo técnico.
 */
export function municipalChoiceProfile(profile: ExternalHealthProfile | undefined): MunicipalChoiceProfile | undefined {
  if (!profile) return undefined;
  const { omitted } = discardedPresentation(profile);
  const parsed = profile.text ? parseProfileStructure(profile.text) : undefined;
  const structure = parsed ? omitProposals(parsed, omitted) : undefined;
  const proposals = profileProposals(profile).filter(p => !omitted.has(p.id));
  return {
    id: profile.id,
    title: profile.title,
    period: profile.period,
    validated: profile.status === "validated",
    figures: structure?.keyFigures ?? [],
    overallReading: structure?.overallReading ?? [],
    conclusions: proposals.filter(p => p.kind === "conclusion").map(p => ({ id: p.id, text: p.text })),
    recommendations: proposals.filter(p => p.kind === "recommendation").map(p => ({ id: p.id, text: p.text, type: p.type, ...(p.body ? { body: p.body } : {}) })),
  };
}
