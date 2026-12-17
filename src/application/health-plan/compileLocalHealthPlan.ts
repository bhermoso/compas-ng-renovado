/**
 * Plan Local de Salud: documento oficial del municipio (CONTRACT-LOCAL-HEALTH-PLAN-DOCUMENT v3.0).
 *
 * Compila, en este orden: el Plan de un vistazo, la síntesis del Perfil vigente,
 * sus conclusiones y recomendaciones elegidas, la priorización del Grupo Motor, el
 * Plan de Acción validado con su cuadro de mando integral, gobernanza,
 * participación, seguimiento y evaluación; y en anexos, las agendas anuales a fecha de corte, la
 * trazabilidad, las versiones utilizadas y las fuentes. COMPÁS selecciona y ordena
 * lo decidido y lo validado: no redacta afirmaciones nuevas (Alcance, Art. 16). Lo
 * que solo pueden escribir personas queda señalado como pendiente.
 *
 * Un único modelo para pantalla, Word y PDF (Art. 17 bis).
 */
import type { MunicipalityWorkspace } from "../../domain/workspace";
import { latestValidatedPlan, type PlanDocument } from "../../domain/action-plan-catalog/PlanDocument";
import { ACTION_PLAN_CATALOG } from "../../domain/action-plan-catalog";
import { THEMATIC_TOPICS } from "../../domain/thematic-prioritisation";
import { AGENDA_SETTING_LABEL, ACTUATION_STATUS_LABEL, type AgendaActuation } from "../../domain/agenda/AgendaActuation";
import { PRIORITISATION_MODALITY_LABELS } from "../../domain/deliberative-prioritisation";
import type { ExternalHealthProfile } from "../../domain/health-profile/ExternalHealthProfile";
import type { IndicatorWorksheet } from "../../domain/action-plan-catalog/IndicatorWorksheet";
import { assessProfileValidation, type ProfileValidationCriterion } from "../../domain/quality/ProfileValidationCriterion";
import type { PSLCDocumentModel, PSLCDocumentSection } from "../psl-c-export";
import { activeExternalProfile } from "../health-profile/selectExternalProfile";
import { parseProfileStructure, recommendationParts, type ProfileRecommendation } from "../health-profile/profileStructure";
import { discardedPresentation, omitProposals, pendingProposals } from "../health-profile/profileChoices";
import { profileAssetCapacity } from "../localiza-assets/profileAssetCapacity";
import { STRATEGIC_REFERENCES } from "../strategic-reference-library";
import { groupMotorDecisionParagraphs, recommendationTitle, type GroupMotorDecisionContext } from "./compileInitialLocalHealthPlan";
import { readPlanStructure, type PlanLine } from "./planStructure";
import { RELAS_GOVERNANCE_TITLE, RELAS_GOVERNANCE_SECTIONS, RELAS_MANUAL } from "../../domain/health-plan/relasGovernance";
import { currentProfileApproval } from "../action-plan/municipalChoice";

export const PLAN_PERIOD = "2027-2030";

export type LocalHealthPlanCompilation =
  | { ok: true; document: PSLCDocumentModel; profileValidation: ProfileValidationCriterion; pending: string[] }
  | { ok: false; issues: string[] };

const esDate = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : `${String(d.getUTCDate()).padStart(2, "0")}/${String(d.getUTCMonth() + 1).padStart(2, "0")}/${d.getUTCFullYear()}`;
};
const nf = (n: number) => n.toLocaleString("es-ES", { maximumFractionDigits: 2 });
/** Une un encabezado y su texto con un solo signo de cierre («C1. Título. Texto»). */
const join = (head: string, body?: string) => {
  const h = head.trim().replace(/[.:]+$/, "");
  return body?.trim() ? `${h}. ${body.trim()}` : `${h}.`;
};
const text = (title: string, paragraphs: string[], level: 1 | 2 = 1): PSLCDocumentSection => ({ title, level, paragraphs });
const table = (title: string, headers: string[], rows: string[][], nota?: string, level: 1 | 2 = 2, paragraphs: string[] = []): PSLCDocumentSection =>
  ({ title, level, paragraphs, kind: "table", table: { headers, rows, ...(nota ? { nota } : {}) } });
const cards = (title: string, items: Array<{ texto: string; destacado?: boolean }>, paragraphs: string[] = [], level: 1 | 2 = 2): PSLCDocumentSection =>
  ({ title, level, paragraphs, kind: "summaryCards", cards: items.map(c => ({ destacado: !!c.destacado, texto: c.texto })) });

/** Referencias de base del Plan, además del marco estratégico común registrado en COMPÁS. */
export const BASE_BIBLIOGRAPHY: readonly string[] = [
  "Solar O, Irwin A. A conceptual framework for action on the social determinants of health. Social Determinants of Health Discussion Paper 2 (Policy and Practice). Ginebra: Organización Mundial de la Salud; 2010.",
  "Comisión para Reducir las Desigualdades Sociales en Salud en España. Propuesta de políticas e intervenciones para reducir las desigualdades sociales en salud en España. Gac Sanit. 2012;26(2):182-189.",
  "Dahlgren G, Whitehead M. Policies and strategies to promote social equity in health. Estocolmo: Institute for Futures Studies; 1991.",
  "Antonovsky A. Unraveling the mystery of health: how people manage stress and stay well. San Francisco: Jossey-Bass; 1987.",
  "Morgan A, Ziglio E. Revitalising the evidence base for public health: an assets model. Promot Educ. 2007;14(Suppl 2):17-22.",
  "Kretzmann JP, McKnight JL. Building communities from the inside out: a path toward finding and mobilizing a community's assets. Evanston: Center for Urban Affairs and Policy Research; 1993.",
];

function worksheetFor(workspace: MunicipalityWorkspace, plan: PlanDocument, indicatorCode: string): IndicatorWorksheet | undefined {
  const link = plan.traceabilityLinks?.find(l => (l.indicatorDisplayCode ?? l.indicatorCode) === indicatorCode || l.indicatorCode === indicatorCode);
  if (!link) return undefined;
  return (workspace.indicatorWorksheets ?? []).find(w =>
    `${w.context.municipalityId}/${w.context.moduleId}/${w.context.indicatorCode}` === link.indicatorWorksheetKey);
}

function baselineText(sheet: IndicatorWorksheet | undefined): string {
  const values = sheet?.baselineValues ?? [];
  if (values.length) return values.map(v => `${v.series === "Total" ? "" : v.series + ": "}${nf(v.value)} (${v.period}${v.source ? `, ${v.source}` : ""})`).join("; ");
  return sheet?.values.baseline?.trim() || "Por medir al inicio del Plan";
}

function lineConclusions(plan: PlanDocument, line: PlanLine): string[] {
  return [...new Set((plan.profilePlanLinks ?? []).filter(l => l.line === line.title).map(l => recommendationTitle(l.recommendation)))];
}

function actuationName(workspace: MunicipalityWorkspace, a: AgendaActuation): string {
  if (a.name?.trim()) return a.name.trim();
  if (a.linkedAction) {
    const sheet = (workspace.indicatorWorksheets ?? []).find(w => `${w.context.municipalityId}/${w.context.moduleId}/${w.context.indicatorCode}` === a.linkedAction!.worksheetKey);
    const action = sheet?.actions.find(x => x.id === a.linkedAction!.actionId);
    if (action?.values.name?.trim()) return action.values.name.trim();
  }
  return a.identification.program?.trim() || a.identification.description?.trim() || "Actuación sin nombre";
}

/** Plan Local de Salud del expediente. No modifica el expediente. */
export function compileLocalHealthPlan(
  workspace: MunicipalityWorkspace,
  generatedAt = new Date().toISOString(),
  groupMotor: GroupMotorDecisionContext = { isStale: false },
): LocalHealthPlanCompilation {
  const municipalityId = workspace.municipality.identity.id;
  const name = workspace.municipality.identity.name;
  const profile = activeExternalProfile(workspace) as ExternalHealthProfile | undefined;
  const plan = latestValidatedPlan(workspace.validatedActionPlans ?? [], municipalityId);
  const issues: string[] = [];
  if (!profile) issues.push("Incorpora el Perfil de Salud Local: el Plan parte de él.");
  if (!plan?.paragraphs.length) issues.push("Valida y guarda una versión del Plan de Acción.");
  if (issues.length || !profile || !plan) return { ok: false, issues };

  const lines = readPlanStructure(plan);
  const pending: string[] = [];
  const profileValidation = assessProfileValidation(profile.status, false);
  const undecided = pendingProposals(profile);
  const { omitted, labelled } = discardedPresentation(profile);
  const structure = omitProposals(parseProfileStructure(profile.text), omitted);
  const selection = workspace.deliberativePrioritySelection?.municipalityId === municipalityId ? workspace.deliberativePrioritySelection : undefined;
  const indicators = lines.flatMap(l => l.generals.flatMap(g => g.specifics.filter(s => s.indicator)));
  const sections: PSLCDocumentSection[] = [];

  // ── Presentación institucional ────────────────────────────────────────────
  sections.push(text("Presentación", ["Presentación institucional del Plan, firmada por la alcaldía. Pendiente de redacción: COMPÁS no la redacta."]));
  pending.push("Presentación institucional");

  // ── 1. El Plan de un vistazo ──────────────────────────────────────────────
  const glance = lines.map(l => ({ texto: l.strategicObjective ? `${l.title}. ${l.strategicObjective}` : l.title, destacado: true }));
  sections.push(cards("1. El Plan de un vistazo", [
    ...glance,
    { texto: `${lines.length} ${lines.length === 1 ? "línea estratégica" : "líneas estratégicas"} · ${lines.reduce((n, l) => n + l.generals.length, 0)} objetivos generales · ${lines.reduce((n, l) => n + l.generals.reduce((m, g) => m + g.specifics.length, 0), 0)} objetivos específicos · ${indicators.length} indicadores` },
    { texto: `Periodo ${PLAN_PERIOD}.${selection ? ` ${selection.modality === "compas" ? `Líneas de la priorización COMPÁS aceptada el ${esDate(selection.decidedAt)}` : `Líneas adoptadas por el Grupo Motor el ${esDate(selection.decidedAt)}${selection.modality ? ` (${PRIORITISATION_MODALITY_LABELS[selection.modality].toLowerCase()})` : ""}`}.` : ""}` },
  ], [`Plan Local de Salud de ${name} para el periodo ${PLAN_PERIOD}. Parte del Perfil de Salud Local, que describe la salud del municipio y sus determinantes; recoge las líneas que el Grupo Motor decidió abordar, con sus objetivos e indicadores, y cómo se comprobará si mejoran.`], 1));

  // ── 2. De dónde partimos: síntesis del Perfil ─────────────────────────────
  sections.push(text("2. De dónde partimos", [
    `Síntesis del ${profile.title}${profile.status === "validated" ? ", validado por el equipo técnico" : ", pendiente de validación técnica"}. El Perfil completo se publica aparte y es el documento de referencia.`,
    ...structure.summary.slice(0, 2),
  ]));
  if (structure.keyFigures.length) {
    sections.push(cards("Cifras clave", structure.keyFigures.map(f => ({ texto: `${f.value}${f.unit ? " " + f.unit : ""} · ${f.sentence}${f.citation ? ` (${f.citation})` : ""}`, destacado: true }))));
  }
  const results = (profile.results ?? []).filter(r => r.value?.trim() && (!r.scale || /municipio/i.test(r.scale)));
  if (results.length) {
    const byTopic = new Map<string, typeof results>();
    for (const r of results) { const t = r.topic?.trim() || "Otros indicadores"; byTopic.set(t, [...(byTopic.get(t) ?? []), r]); }
    sections.push(table("Indicadores del Perfil", ["Ámbito", "Indicador", "Valor", "Periodo", "Fuente"],
      [...byTopic.entries()].flatMap(([topic, rs]) => rs.slice(0, 4).map((r, i) => [i === 0 ? topic : "", r.title, `${r.value}${r.unit ? " " + r.unit : ""}`, r.period, r.source])),
      "Selección del panel del Perfil vigente: hasta cuatro indicadores por ámbito, en la escala municipal. Valores tal como los publica cada fuente; el panel completo, con sus comparaciones, está en el Perfil."));
  }
  const assets = profileAssetCapacity(workspace);
  sections.push(text("Activos para la salud", [
    assets.localizaDocuments.length
      ? `Recursos de ${name} registrados en Localiza Salud: ${assets.records.length}. Conexiones validadas entre activos y determinantes: ${assets.validatedConnections.length}.${assets.pendingCandidates.length ? ` Candidatos pendientes de registrar y validar en Localiza Salud: ${assets.pendingCandidates.length}; no cuentan como activos.` : ""}`
      : `El expediente no tiene todavía el listado de Localiza Salud de ${name}: el mapa de activos se hará sobre las líneas del Plan.`,
  ], 2));
  const topics = workspace.thematicPrioritisation?.municipalityId === municipalityId ? workspace.thematicPrioritisation.selectedTopicIds : [];
  if (topics.length) {
    sections.push(text("Lo que prioriza la ciudadanía", [
      `Temáticas de salud más votadas en la priorización ciudadana: ${topics.map(t => THEMATIC_TOPICS.find(x => x.id === t)?.label ?? t).join(", ")}.`,
    ], 2));
  }

  // ── 3. Qué concluye y qué recomienda el Perfil ────────────────────────────
  if (undecided.length) pending.push(`Elección del equipo técnico: ${undecided.length} propuestas del Perfil sin resolver`);
  const mark = (id: string) => labelled.has(id) ? " [Descartada por el equipo técnico]" : "";
  sections.push(text("3. Qué concluye y qué recomienda el Perfil", [
    ...structure.overallReading.slice(0, 1),
    ...(undecided.length ? [`El equipo técnico aún no ha resuelto ${undecided.length} propuestas del Perfil: el documento las recoge todas hasta que lo haga.`] : []),
  ]));
  if (structure.conclusions.length) {
    sections.push(text("Conclusiones", structure.conclusions.map(c => {
      const head = /^[CR]\d+\b/.test(c.title) ? c.title : `${c.id}. ${c.title}`;
      return join(`${head}${mark(c.id)}`, c.body[0]);
    }), 2));
  }
  const byType = new Map<string, ProfileRecommendation[]>();
  for (const r of structure.recommendations) byType.set(r.type ?? "Recomendaciones", [...(byType.get(r.type ?? "Recomendaciones") ?? []), r]);
  for (const [type, recs] of byType) {
    sections.push(text(type === "Recomendaciones" ? "Recomendaciones" : `Recomendaciones · ${type}`, recs.map(r => {
      const parts = recommendationParts(r);
      const head = parts.title ? (/^[CR]\d+\b/.test(parts.title) ? parts.title : `${r.id}. ${parts.title}`) : r.id;
      return join(`${head}${mark(r.id)}`, parts.body);
    }), 2));
  }

  // ── 4. Qué hemos priorizado ───────────────────────────────────────────────
  sections.push(text("4. Qué hemos priorizado", groupMotorDecisionParagraphs(workspace, groupMotor)));
  if (!selection) pending.push("Decisión del Grupo Motor en «Priorización»");
  if (groupMotor.isStale) pending.push("Renovar la decisión del Grupo Motor: es anterior al Perfil vigente");
  const links = selection?.catalogModuleLinks ?? [];
  if (links.length) {
    const rec = (id: string) => recommendationTitle(groupMotor.lectura?.escenarios.find(e => e.id === id)?.tema ?? id);
    const title = (id: string) => ACTION_PLAN_CATALOG.find(m => m.id === id)?.title ?? id;
    sections.push(table("De la recomendación a la línea", ["Recomendación del Perfil", "Línea del Plan que la recoge"], links.map(l => [rec(l.scenarioId), title(l.moduleId)])));
  }
  const unaddressed = plan.unaddressedNeeds ?? [];
  sections.push(unaddressed.length
    ? table("Necesidades que no se abordan en este ciclo", ["Necesidad", "Por qué no se aborda ahora"], unaddressed.map(n => [n.title, n.justification]))
    : text("Necesidades que no se abordan en este ciclo", ["El Plan de Acción no registra necesidades identificadas que queden fuera de este ciclo."], 2));

  // ── 5. El Plan de Acción ──────────────────────────────────────────────────
  sections.push(text("5. Plan de Acción y cuadro de mando integral", [`Líneas estratégicas, objetivos e indicadores de la versión del Plan de Acción validada el ${esDate(plan.generatedAt)}${plan.validatedBy ? ` por ${plan.validatedBy}` : ""}. El cuadro de mando integral presenta, para cada objetivo específico, su indicador, procedencia, fuente de medición, punto de partida y periodicidad. Las actuaciones que los desarrollan se recogen cada año en las agendas anuales (anexo A).`]));
  for (const line of lines) {
    const supports = lineConclusions(plan, line);
    sections.push(text(line.title, [
      ...(line.strategicObjective ? [`Objetivo estratégico: ${line.strategicObjective}`] : []),
      ...(line.other ?? []),
      ...(supports.length ? [`Responde a: ${supports.join("; ")}.`] : []),
      ...(line.references ? [`Procedencia: ${line.references}`] : []),
    ], 2));
    for (const general of line.generals) {
      sections.push(table(`${general.block ? general.block + " · " : ""}Objetivo general ${general.code} · ${general.title}`,
        ["Objetivo específico", "Indicador", "Procedencia estratégica", "Fuente o instrumento", "Línea de base", "Periodicidad"],
        general.specifics.map(s => {
          const sheet = s.indicator ? worksheetFor(workspace, plan, s.indicator.code) : undefined;
          return [`${s.code} · ${s.title}`, s.indicator ? `${s.indicator.code} · ${s.indicator.title}` : "Sin indicador", s.references?.trim() || "No registrada en la versión validada", sheet?.values.instrument?.trim() || s.measurement || "Por acordar en la ficha", s.indicator ? baselineText(sheet) : "—", sheet?.values.frequency?.trim() || "Por acordar en la ficha"];
        }), undefined, 2));
    }
  }
  const unmeasured = indicators.filter(s => !worksheetFor(workspace, plan, s.indicator!.code)?.values.instrument?.trim()).length;
  if (unmeasured) pending.push(`Fichas de indicador sin instrumento acordado: ${unmeasured}`);

  // ── 6. Gobernanza, participación, seguimiento y evaluación ────────────────
  sections.push(text(`6. ${RELAS_GOVERNANCE_TITLE}`, [
    `Marco metodológico: ${RELAS_MANUAL.title} (Junta de Andalucía y EASP, ${RELAS_MANUAL.year}), capítulos 3–9. ${RELAS_MANUAL.url}`,
    "Las orientaciones siguientes son una estructura de trabajo RELAS. No acreditan la constitución de órganos, reuniones ni acuerdos locales que no consten en el expediente.",
  ]));
  for (const section of RELAS_GOVERNANCE_SECTIONS) {
    sections.push(text(section.title, [section.method, section.pending], 2));
  }
  const approval = currentProfileApproval(workspace.groupMotorProfileApprovals, profile.id);
  sections.push(text("Hitos registrados en el expediente", [
    approval ? `Perfil aprobado por el Grupo Motor en sesión del ${esDate(approval.sessionDate)}${approval.reference ? ` · referencia: ${approval.reference}` : ""}.`
      : "No consta una aprobación registrada por el Grupo Motor para la revisión vigente del Perfil.",
    selection ? `Decisión de priorización registrada por ${selection.decidedBy} el ${esDate(selection.decidedAt)}${groupMotor.isStale ? " (pendiente de renovación respecto al Perfil vigente)" : ""}.`
      : "No consta decisión registrada de priorización del Grupo Motor.",
    `Plan de Acción: versión validada el ${esDate(plan.generatedAt)}${plan.validatedBy ? ` por ${plan.validatedBy}` : ""}. Esta validación no acredita por sí sola una reunión del Grupo Motor ni la aprobación municipal.`,
  ], 2));
  pending.push("Gobernanza, participación y memoria del proceso: completar los acuerdos locales con el Grupo Motor");

  const fw = plan.evaluationFramework;
  sections.push(text("Evaluación de resultados mediante el cuadro de mando integral", [
    "El Plan no fija metas. Cada indicador se valora respecto a su punto de partida: mejora, se mantiene o empeora. La valoración se hace con los datos de la fuente que figura en su ficha, en los momentos de evaluación acordados; cuando no hay datos comparables, se declara no evaluable.",
    ...(fw?.evaluationMoments.length ? [`Momentos de evaluación acordados: ${fw.evaluationMoments.join("; ")}.`] : ["Momentos concretos de evaluación: por acordar."]),
    ...(fw?.evaluationResponsible ? [`Responsable de la evaluación: ${fw.evaluationResponsible}.`] : ["Responsable de la evaluación: por designar."]),
    ...(fw?.baselineNote ? [`Punto de partida: ${fw.baselineNote}`] : []),
  ], 2));
  if (fw?.evaluationQuestions.length) sections.push(text("Preguntas de evaluación", fw.evaluationQuestions, 2));
  if (!fw) pending.push("Marco de evaluación");

  // ── Anexos ────────────────────────────────────────────────────────────────
  const actuations = (workspace.agendaActuations ?? []).filter(a => a.municipalityId === municipalityId);
  const years = [...new Set(actuations.map(a => a.identification.year).filter((y): y is number => typeof y === "number"))].sort();
  const undated = actuations.filter(a => typeof a.identification.year !== "number");
  sections.push(text("Anexo A. Agendas anuales", [
    `Las agendas anuales recogen las actuaciones que desarrollan el Plan, con su responsable, su plazo y su recurso. Se añaden año a año. Lectura a fecha de corte: ${esDate(generatedAt)}.`,
    ...(actuations.length ? [] : ["Todavía no hay actuaciones registradas en la agenda."]),
  ]));
  const agendaRow = (a: AgendaActuation) => [
    a.setting ? AGENDA_SETTING_LABEL[a.setting] : "Sin entorno", actuationName(workspace, a),
    [a.responsibles.responsible, a.responsibles.organisation ?? a.responsibles.responsibleEntity].filter(Boolean).join(" · ") || "Por designar",
    a.tracking.plannedDate ? esDate(a.tracking.plannedDate) : "Por fijar", a.tracking.resources?.trim() || "Por concretar",
    a.strategic.mainIndicator ?? "—", ACTUATION_STATUS_LABEL[a.tracking.status],
  ];
  const headers = ["Entorno", "Actuación", "Responsable", "Plazo", "Recurso", "Indicador", "Estado"];
  for (const year of years) sections.push(table(`Agenda ${year}`, headers, actuations.filter(a => a.identification.year === year).sort((x, y) => x.order - y.order).map(agendaRow)));
  if (undated.length) sections.push(table("Actuaciones sin año asignado", headers, undated.map(agendaRow)));

  const trace = plan.traceabilityLinks ?? [];
  if (trace.length) {
    sections.push(table("Anexo B. Trazabilidad", ["Línea", "Objetivo general", "Objetivo específico", "Indicador", "Recomendación del Perfil"],
      trace.map(t => [t.moduleTitle, t.generalObjective, `${t.objectiveCode} · ${t.objectiveTitle}`, `${t.indicatorDisplayCode ?? t.indicatorCode} · ${t.indicatorTitle}`,
        [...new Set((plan.profilePlanLinks ?? []).filter(l => l.worksheetKey === t.indicatorWorksheetKey).map(l => recommendationTitle(l.recommendation)))].join("; ") || "—"]),
      "Del Perfil a cada indicador. Las actuaciones de las agendas declaran a qué indicador contribuyen; el resultado se valora por indicador y no se atribuye a actuaciones concretas.", 1));
  }

  sections.push(text("Anexo C. Versiones utilizadas", [
    `Perfil de Salud Local: ${profile.title} · ${profileValidation.label}${profile.validatedAt ? ` (${esDate(profile.validatedAt)})` : ""}.`,
    selection ? `Decisión del Grupo Motor: registrada por ${selection.decidedBy} el ${esDate(selection.decidedAt)}.` : "Decisión del Grupo Motor: no registrada.",
    `Plan de Acción: versión validada el ${esDate(plan.generatedAt)}${plan.validatedBy ? ` por ${plan.validatedBy}` : ""}.`,
    `Agenda: lectura a fecha de corte ${esDate(generatedAt)}.`,
    `Documento compilado por COMPÁS el ${esDate(generatedAt)}.`,
  ]));

  sections.push(text("Anexo D. Fuentes y bibliografía básica", [
    "Marco estratégico y metodológico",
    `Junta de Andalucía y Escuela Andaluza de Salud Pública. ${RELAS_MANUAL.title} (${RELAS_MANUAL.year}). ${RELAS_MANUAL.url}`,
    ...STRATEGIC_REFERENCES.map(r => `${r.issuer}. ${r.title}${r.period ? ` (${r.period})` : ""}.${r.url ? ` ${r.url}` : ""}`),
    "Determinantes sociales, desigualdades, salutogénesis y activos",
    ...BASE_BIBLIOGRAPHY,
  ]));

  return {
    ok: true, profileValidation, pending,
    document: {
      title: `Plan Local de Salud de ${name} ${PLAN_PERIOD}`,
      subtitle: pending.length ? "Borrador para revisión del Grupo Motor" : "Documento para aprobación",
      portada: [
        `${name} · Periodo ${PLAN_PERIOD}`,
        `Compilado por COMPÁS el ${esDate(generatedAt)}.`,
        "Aprobación: pendiente de acuerdo del órgano municipal.",
      ],
      producto: "Plan Local de Salud",
      ambito: `${name} · Periodo ${PLAN_PERIOD}`,
      sections,
      fileName: `plan-local-salud-${municipalityId.replace(/[^a-z0-9-]/gi, "-")}-${PLAN_PERIOD}-${generatedAt.slice(0, 10)}.docx`,
    },
  };
}
