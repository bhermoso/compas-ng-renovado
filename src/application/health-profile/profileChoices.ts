/**
 * Menú de elección del Perfil cargado (Art. 16 ter;
 * CONTRACT-PROFILE-PRODUCTION-AND-CUSTODY §7).
 *
 * COMPÁS presenta como menú las conclusiones (C1…) y recomendaciones (R1…) de
 * una revisión, con una preselección propuesta por COMPÁS (decisión del
 * responsable, 11/12/2026): ninguna nace registrada como elegida, pero el menú
 * llega marcado y la persona confirma, desmarca o marca. El equipo técnico elige o descarta cada
 * una, con autoría y fecha; el descarte admite un motivo. La revisión no puede
 * validarse mientras quede alguna sin resolver. Elegir no suprime texto del
 * original ni es priorizar. Toda elección es reversible (Art. 16 ter.4 bis): en
 * borrador se cambia o se deja sin resolver, con historial; validada, en una
 * revisión nueva, que muestra la decisión anterior.
 */
import type { ExternalHealthProfile, ProfileChoice, ProfileChoiceEvent } from "../../domain/health-profile/ExternalHealthProfile";
import { parseProfileStructure, type ProfileStructure } from "./profileStructure";

export interface ProfileProposal {
  id: string;
  kind: "conclusion" | "recommendation";
  /** Enunciado tal como figura en el Perfil. */
  text: string;
  /** Tipo de la recomendación (Conocer, Contrastar, Abordar), si lo declara. */
  type?: string;
  /** Cuerpo de la recomendación (su fundamento), cuando el texto lo separa del encabezado. */
  body?: string;
}

type ProposalSource = Pick<ExternalHealthProfile, "text" | "findings" | "areas">;

const CONCLUSION_ID = /^(C\d+)\.\s*(.*)$/s;
const RECOMMENDATION_ID = /^R\d+$/;

/** Conclusiones y recomendaciones de la revisión, en su orden. */
export function profileProposals(profile: ProposalSource): ProfileProposal[] {
  const structure = profile.text ? parseProfileStructure(profile.text) : undefined;
  const out: ProfileProposal[] = [];
  const seen = new Set<string>();
  const push = (p: ProfileProposal) => { if (!seen.has(p.id)) { seen.add(p.id); out.push(p); } };
  if (structure?.conclusions.length) {
    for (const c of structure.conclusions) push({ id: c.id, kind: "conclusion", text: c.title });
  } else {
    for (const f of profile.findings) {
      const m = CONCLUSION_ID.exec(f.trim());
      if (m) push({ id: m[1], kind: "conclusion", text: m[2].trim() });
    }
  }
  if (structure?.recommendations.length) {
    // El título derivado del texto (§8 del actualizador) conserva la puntuación del encabezado.
    const titled = new Map(profile.areas.filter(a => RECOMMENDATION_ID.test(a.id)).map(a => [a.id, a.title.replace(/^R\d+\.\s*/, "")]));
    // Un título vacío no sustituye al texto (13/12/2026): la recomendación se reconocía solo por su número.
    const rationale = new Map(profile.areas.map(a => [a.id, a.rationale ?? ""]));
    for (const r of structure.recommendations) {
      const body = r.text || rationale.get(r.id) || "";
      push({ id: r.id, kind: "recommendation", text: titled.get(r.id) || r.title?.replace(/^R\d+\.\s*/, "") || r.text, type: r.type, ...(body ? { body } : {}) });
    }
  } else {
    for (const a of profile.areas) {
      if (RECOMMENDATION_ID.test(a.id)) push({ id: a.id, kind: "recommendation", text: a.title.replace(/^R\d+\.\s*/, ""), ...(a.rationale ? { body: a.rationale } : {}) });
    }
  }
  return out;
}

/** Elección vigente para cada propuesta de la revisión; se ignoran las de propuestas que ya no figuran. */
export function choicesByTarget(profile: ProposalSource & Pick<ExternalHealthProfile, "choices">): Map<string, ProfileChoice> {
  const ids = new Set(profileProposals(profile).map(p => p.id));
  const map = new Map<string, ProfileChoice>();
  for (const c of profile.choices ?? []) if (ids.has(c.target)) map.set(c.target, c);
  return map;
}

/**
 * Propuestas pendientes de decisión: ninguna. Desde el 18/12/2026 (contrato metodológico v3.5.0,
 * Art. 16 ter) las conclusiones y recomendaciones del Perfil se aceptan tal como llegan; el Grupo
 * Motor las conoce y decide su efecto en el Plan de Acción. Se conserva la firma para quien la usa.
 */
export function pendingProposals(_profile: ProposalSource & Pick<ExternalHealthProfile, "choices">): string[] {
  return [];
}

/** Identificadores descartados por el equipo técnico en esta revisión. */
export function discardedProposals(profile: ProposalSource & Pick<ExternalHealthProfile, "choices">): Set<string> {
  return new Set([...choicesByTarget(profile).values()].filter(c => c.decision === "discarded").map(c => c.target));
}

/** Conclusiones y recomendaciones asumidas: todas, salvo los descartes registrados antes del
 * 18/12/2026, que se conservan como constan (Art. 16 ter, v3.5.0). */
export function chosenProposals(profile: ProposalSource & Pick<ExternalHealthProfile, "choices">): Set<string> {
  const discarded = discardedProposals(profile);
  return new Set(profileProposals(profile).map(p => p.id).filter(id => !discarded.has(id)));
}

/**
 * Lo descartado según el estado de la revisión: en borrador se rotula; validada,
 * la versión institucional lo omite (CONTRACT-PROFILE-PRODUCTION-AND-CUSTODY §7.3).
 */
export function discardedPresentation(profile: ProposalSource & Pick<ExternalHealthProfile, "choices" | "status">): { labelled: Set<string>; omitted: Set<string> } {
  const discarded = discardedProposals(profile);
  return profile.status === "validated" ? { labelled: new Set(), omitted: discarded } : { labelled: discarded, omitted: new Set() };
}

/** Remisión («R1, R3 y R5») sin las propuestas omitidas; undefined si no queda ninguna. */
export function withoutOmitted(reference: string | undefined, omitted: ReadonlySet<string>): string | undefined {
  if (!reference || !omitted.size) return reference;
  const ids = reference.match(/[CR]\d+/g) ?? [];
  const kept = ids.filter(id => !omitted.has(id));
  if (kept.length === ids.length) return reference;
  if (!kept.length) return undefined;
  return kept.length === 1 ? kept[0] : `${kept.slice(0, -1).join(", ")} y ${kept[kept.length - 1]}`;
}

/**
 * Estructura de la versión institucional: sin las conclusiones y recomendaciones
 * omitidas ni las remisiones a ellas. El texto guardado no cambia.
 */
export function omitProposals(structure: ProfileStructure, omitted: ReadonlySet<string>): ProfileStructure {
  if (!omitted.size) return structure;
  return {
    ...structure,
    conclusions: structure.conclusions.filter(c => !omitted.has(c.id)).map(c => ({ ...c, leadsTo: withoutOmitted(c.leadsTo, omitted) })),
    recommendations: structure.recommendations.filter(r => !omitted.has(r.id)).map(r => ({ ...r, derivesFrom: withoutOmitted(r.derivesFrom, omitted) })),
  };
}

/**
 * Párrafos sin los de las propuestas omitidas: desde el que empieza por su
 * identificador hasta el siguiente que empieza por otro o hasta el siguiente
 * encabezado numerado («7. Frontera de decisión»).
 */
export function omitProposalParagraphs(paragraphs: string[], omitted: ReadonlySet<string>): string[] {
  if (!omitted.size) return paragraphs;
  let skipping = false;
  return paragraphs.filter(p => {
    const text = p.trim();
    const id = /^([CR]\d+)[.\s]/.exec(text)?.[1];
    if (id) skipping = omitted.has(id);
    else if (text.length < 120 && /^\d+(?:\.\d+)*\.?\s+\p{Lu}/u.test(text)) skipping = false;
    return !skipping;
  });
}

/** Decisiones sobre una propuesta, en orden. */
export function choiceHistoryOf(profile: Pick<ExternalHealthProfile, "choiceHistory">, target: string): ProfileChoiceEvent[] {
  return (profile.choiceHistory ?? []).filter(e => e.target === target);
}

export interface ChoiceInput {
  target: string;
  /** «pending» deshace la decisión vigente y deja la propuesta sin resolver. */
  decision: ProfileChoice["decision"] | "pending";
  reason?: string;
}

/**
 * Registra decisiones sobre una revisión en revisión. Cada decisión sustituye a la
 * anterior sobre la misma propuesta. No toca el texto ni los demás campos.
 */
export function recordProfileChoices(profile: ExternalHealthProfile, decisions: ChoiceInput[], by: string, at: string): ExternalHealthProfile {
  if (profile.status === "validated") throw new Error("La revisión ya está validada: su elección no puede cambiarse. Retira la validación en «Gestión y versiones» o crea una revisión nueva.");
  if (profile.archivedAt) throw new Error("La revisión está archivada: su elección no puede cambiarse.");
  if (!by.trim()) throw new Error("Identifícate para registrar la elección.");
  const ids = new Set(profileProposals(profile).map(p => p.id));
  const unknown = decisions.filter(d => !ids.has(d.target)).map(d => d.target);
  if (unknown.length) throw new Error(`Estas propuestas no figuran en la revisión: ${unknown.join(", ")}.`);
  const next = new Map((profile.choices ?? []).map(c => [c.target, c]));
  const history = [...(profile.choiceHistory ?? [])];
  const author = by.trim();
  for (const d of decisions) {
    if (d.decision === "pending") {
      if (!next.has(d.target)) continue;
      next.delete(d.target);
      history.push({ target: d.target, decision: "undone", by: author, at });
      continue;
    }
    const reason = d.decision === "discarded" ? d.reason?.trim() : undefined;
    const choice: ProfileChoice = { target: d.target, decision: d.decision, by: author, at, ...(reason ? { reason } : {}) };
    next.set(d.target, choice);
    history.push(choice);
  }
  return { ...profile, choices: [...next.values()], choiceHistory: history };
}

/** Preselección que COMPÁS propone para una propuesta y su fundamento. */
export interface ProfilePreselection { decision: ProfileChoice["decision"]; basis: string }

/**
 * Preselección de las propuestas sin decisión registrada:
 * la decisión que se tomó en la revisión anterior, si consta; si no, elegida,
 * porque el Perfil la entrega como conclusión o recomendación sustentada (Art. 16 ter.1).
 * No registra nada: la elección sigue siendo un acto de una persona al guardar.
 */
export function preselectProfileChoices(profile: ExternalHealthProfile, previous?: Pick<ExternalHealthProfile, "choices">): Map<string, ProfilePreselection> {
  const recorded = new Map((profile.choices ?? []).map(c => [c.target, c]));
  const before = new Map((previous?.choices ?? []).map(c => [c.target, c]));
  const out = new Map<string, ProfilePreselection>();
  for (const p of profileProposals(profile)) {
    if (recorded.has(p.id)) continue;
    const b = before.get(p.id);
    out.set(p.id, b
      ? { decision: b.decision, basis: `como en la revisión anterior (${b.decision === "chosen" ? "elegida" : "descartada"})` }
      : { decision: "chosen", basis: "propuesta del Perfil" });
  }
  return out;
}

/** Forma válida del historial guardado. */
export function isProfileChoiceHistory(value: unknown): value is ProfileChoiceEvent[] {
  return Array.isArray(value) && value.every(e =>
    typeof e === "object" && e !== null &&
    typeof (e as ProfileChoiceEvent).target === "string" && /^[CR]\d+$/.test((e as ProfileChoiceEvent).target) &&
    ["chosen", "discarded", "undone"].includes((e as ProfileChoiceEvent).decision) &&
    typeof (e as ProfileChoiceEvent).by === "string" && !!(e as ProfileChoiceEvent).by.trim() &&
    typeof (e as ProfileChoiceEvent).at === "string" && Number.isFinite(Date.parse((e as ProfileChoiceEvent).at)) &&
    ((e as ProfileChoiceEvent).reason === undefined || typeof (e as ProfileChoiceEvent).reason === "string"));
}

/** Forma válida de las elecciones guardadas. */
export function isProfileChoices(value: unknown): value is ProfileChoice[] {
  return Array.isArray(value) && value.every(c =>
    typeof c === "object" && c !== null &&
    typeof (c as ProfileChoice).target === "string" && /^[CR]\d+$/.test((c as ProfileChoice).target) &&
    ((c as ProfileChoice).decision === "chosen" || (c as ProfileChoice).decision === "discarded") &&
    typeof (c as ProfileChoice).by === "string" && !!(c as ProfileChoice).by.trim() &&
    typeof (c as ProfileChoice).at === "string" && Number.isFinite(Date.parse((c as ProfileChoice).at)) &&
    ((c as ProfileChoice).reason === undefined || typeof (c as ProfileChoice).reason === "string")) &&
    new Set(value.map(c => (c as ProfileChoice).target)).size === value.length;
}
