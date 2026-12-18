/**
 * Estructura del Plan de Acción validado: líneas, objetivos generales,
 * objetivos específicos e indicadores. Se lee de la versión guardada
 * (PlanDocument.paragraphs), que la escribe buildPlanDocument con encabezados y
 * prefijos fijos; así sirve también para las versiones validadas antes de que
 * el Plan Local de Salud la necesitara. No interpreta ni completa.
 */
import { PLAN_STRATEGIC_HEADING, type PlanDocument } from "../../domain/action-plan-catalog/PlanDocument";

export interface PlanIndicator { code: string; title: string }
export interface PlanSpecificObjective { code: string; title: string; indicator?: PlanIndicator; references?: string; measurement?: string }
export interface PlanGeneralObjective { code: string; title: string; block?: string; references?: string; pending?: boolean; specifics: PlanSpecificObjective[] }
export interface PlanLine {
  title: string; strategicObjective: string; references?: string; generals: PlanGeneralObjective[];
  /** Texto de la versión guardada que no sigue el formato de buildPlanDocument: se conserva tal cual. */
  other?: string[];
}

const GENERAL = /^Objetivo general · ([^ ]+) · (.+)$/;
const SPECIFIC = /^Objetivo específico · ([^ ]+) · (.+)$/;
const INDICATOR = /^Indicador · ([^ ]+) · (.+)$/;
const BLOCK = /^Bloque temático · (.+)$/;
const STRATEGIC = /^Objetivo estratégico: (.+)$/;

export function readPlanStructure(plan: Pick<PlanDocument, "paragraphs">): PlanLine[] {
  const lines: PlanLine[] = [];
  let line: PlanLine | undefined;
  let general: PlanGeneralObjective | undefined;
  let specific: PlanSpecificObjective | undefined;
  let block: string | undefined;
  let last: "line" | "general" | "specific" | undefined;
  let planStrategic = false;
  for (const { text, heading } of plan.paragraphs) {
    let m: RegExpMatchArray | null;
    // El objetivo estratégico del Plan encabeza todas las líneas: no es una línea.
    if (heading && text === PLAN_STRATEGIC_HEADING) { planStrategic = true; continue; }
    if (planStrategic && !heading) continue;
    planStrategic = false;
    if (heading && (m = text.match(BLOCK))) { block = m[1]; continue; }
    if ((m = text.match(GENERAL))) {
      if (!line) continue;
      general = { code: m[1], title: m[2], ...(block ? { block } : {}), specifics: [] };
      line.generals.push(general); specific = undefined; last = "general"; continue;
    }
    if (heading) {
      line = { title: text, strategicObjective: "", generals: [] };
      lines.push(line); general = undefined; specific = undefined; block = undefined; last = "line"; continue;
    }
    if (!line) { line = { title: "Plan de Acción", strategicObjective: "", generals: [] }; lines.push(line); }
    if ((m = text.match(STRATEGIC))) { line.strategicObjective = m[1]; continue; }
    if ((m = text.match(SPECIFIC))) {
      if (!general) continue;
      specific = { code: m[1], title: m[2] };
      general.specifics.push(specific); last = "specific"; continue;
    }
    if ((m = text.match(INDICATOR))) { if (specific) specific.indicator = { code: m[1], title: m[2] }; continue; }
    if (text === "Indicador no incorporado.") continue;
    if (specific && text.startsWith("Medición en el municipio · ")) { specific.measurement = text.slice("Medición en el municipio · ".length); continue; }
    if (text === "Bloque pendiente de revisión.") { if (general) general.pending = true; continue; }
    // Línea de procedencia (repertorio): se asigna al último elemento leído.
    if (last === "specific" && specific) specific.references = text;
    else if (last === "general" && general) general.references = text;
    else if (last === "line" && line.generals.length === 0 && !line.references && /^(EPVSA|ESCA|ESA|Fuente|Procedencia)/i.test(text)) line.references = text;
    else (line.other ??= []).push(text);
  }
  return lines;
}

/** Objetivo estratégico que cubre todo el Plan, si el documento lo declara. */
export function readPlanStrategicObjective(plan: Pick<PlanDocument, "paragraphs">): string | undefined {
  const i = plan.paragraphs.findIndex(p => p.heading && p.text === PLAN_STRATEGIC_HEADING);
  const next = i >= 0 ? plan.paragraphs[i + 1] : undefined;
  return next && !next.heading ? next.text : undefined;
}
