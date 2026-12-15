import type { ActuationTemplate } from "../../domain/agenda/ActuationTemplate";
import { STRATEGIC_ACTIONS, STRATEGIC_INSTRUMENTS } from "../../domain/agenda/strategicActions";
import { ACTION_TYPE_IDS } from "../../domain/agenda/actionTypeSelection";
import { ACTION_TYPE_SETTINGS } from "../../domain/agenda/actionTypeSettings";

/**
 * Acciones-tipo literales de los instrumentos estratégicos distintos de la EPVSA (13/12/2026;
 * CONTRACT-ACTUATION-TEMPLATES §3). Se cargan aparte, al abrir su vista, para no pesar en el resto.
 */
const norm = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

function label(text: string): string {
  const first = text.split(/\n/)[0].split(/(?<=[a-záéíóúñ)])\. (?=[A-ZÁÉÍÓÚ])/)[0];
  if (first.length <= 160) return first.replace(/\.$/, "");
  const cut = first.slice(0, 157);
  return `${cut.slice(0, cut.lastIndexOf(" "))}…`;
}

/** Línea del marco: línea o palanca, eje, o programa; el ámbito de Soledades se añade a la línea. */
function lineOf(context: Readonly<Record<string, string>>): string | undefined {
  const line = context.linea ?? context.eje ?? context.programa;
  return [line, context.ambito].filter(Boolean).join(" · ") || undefined;
}

export interface StrategicTemplateGroup { id: string; title: string; scope: string; templates: ActuationTemplate[] }

/** Solo las acciones-tipo de la selección (§3 bis); con «all», todas las entradas literales. */
export function strategicTemplates(all = false): ActuationTemplate[] {
  return STRATEGIC_ACTIONS.map((a, index) => {
    const instrument = STRATEGIC_INSTRUMENTS.find((i) => i.id === a.instrument)!;
    const where = Object.values(a.context).join(" · ");
    return {
      id: `estrategico:${a.instrument}:${a.code ?? "n"}:${index}`,
      origin: "estrategico" as const,
      name: label(a.text),
      ...(a.code ? { code: a.code } : {}),
      program: instrument.title,
      sourceLabel: `${instrument.title}${a.code ? `, ${a.code}` : ""}, p. ${a.page}. Texto literal.${where ? ` ${where}` : ""}`,
      description: a.text,
      // Marco, línea y objetivo de la fuente, para la ficha de la actuación (13/12/2026).
      framework: instrument.title,
      ...(lineOf(a.context) ? { epvsaLine: lineOf(a.context) } : {}),
      ...(a.context.objetivo ? { epvsaObjective: a.context.objetivo } : {}),
    };
  }).map((t): ActuationTemplate => ACTION_TYPE_SETTINGS[t.id] ? { ...t, suggestedSetting: ACTION_TYPE_SETTINGS[t.id] } : t)
    .filter((t) => all || ACTION_TYPE_IDS.has(t.id));
}

export function strategicTemplateGroups(filter: { query?: string; instrument?: string } = {}): StrategicTemplateGroup[] {
  const q = norm(filter.query?.trim() ?? "");
  const all = strategicTemplates();
  return STRATEGIC_INSTRUMENTS.filter((i) => !filter.instrument || i.id === filter.instrument).map((i) => ({
    id: i.id, title: i.title, scope: i.scope,
    templates: all.filter((t) => t.program === i.title && (!q || norm(`${t.description} ${t.sourceLabel} ${t.code ?? ""}`).includes(q))),
  })).filter((g) => g.templates.length > 0);
}

export const strategicInstrumentOptions = () => STRATEGIC_INSTRUMENTS.map((i) => ({ id: i.id, title: i.title }));
