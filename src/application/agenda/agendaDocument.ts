/**
 * Documento de la agenda anual de actuaciones (Word y PDF), 14/12/2026.
 *
 * Reproduce la agenda registrada, por entornos y en su orden: una tabla de conjunto por entorno y la
 * ficha de cada actuación con los campos que el equipo ha cumplimentado. Lo no registrado no se
 * rellena ni se presenta como dato: la ficha muestra solo lo que consta.
 */
import type { IndicatorWorksheet } from "../../domain/action-plan-catalog/IndicatorWorksheet";
import {
  ACTIVITY_TYPE_LABEL, ACTUATION_STATUS_LABEL, AGENDA_SETTINGS, AGENDA_SETTING_LABEL, NEXT_CYCLE_DECISION_LABEL,
  type AgendaActuation, type AgendaSetting,
} from "../../domain/agenda/AgendaActuation";
import type { PSLCDocumentModel, PSLCDocumentSection } from "../psl-c-export/pslcDocumentModel";
import { readActuation } from "./agendaActuations";

const when = (a: AgendaActuation) => [a.identification.quarter === "anual" ? "Todo el año" : a.identification.quarter, a.identification.year].filter(Boolean).join(" ") || "Sin fecha";
const line = (a: AgendaActuation) => a.strategic.line ? a.strategic.line.split(" · ")[0] : "";

function fichaParagraphs(a: AgendaActuation, worksheets: readonly IndicatorWorksheet[]): string[] {
  const r = readActuation(a, worksheets);
  const pairs: [string, string | number | undefined][] = [
    ["Código", a.identification.code], ["Programa", a.identification.program],
    ["Tipo de actividad", a.identification.activityType ? ACTIVITY_TYPE_LABEL[a.identification.activityType] : undefined],
    ["Tema principal", a.identification.mainTopic], ["Ámbito territorial", a.identification.territorialScope],
    ["Calendario", when(a) === "Sin fecha" ? undefined : when(a)], ["Estado", ACTUATION_STATUS_LABEL[a.tracking.status]],
    ["Prioridad", a.tracking.priority], ["Marco estratégico", a.strategic.framework], ["Línea", a.strategic.line],
    ["Objetivo", a.strategic.objective], ["Indicador", a.strategic.mainIndicator], ["Meta", a.strategic.target],
    ["Población", r.population], ["Colectivo", a.population.collective], ["Etapa vital", a.population.lifeStage],
    ["Participantes previstos", a.population.plannedParticipants], ["Participantes alcanzados", a.population.reachedParticipants],
    ["Sesiones", a.population.sessions], ["Responsable", r.responsible], ["Entidad responsable", a.responsibles.responsibleEntity ?? a.responsibles.organisation],
    ["Profesionales", a.responsibles.professionals], ["Entidades colaboradoras", a.responsibles.collaboratingEntities],
    ["Activos comunitarios", a.responsibles.communityAssets], ["Fecha prevista", a.tracking.plannedDate], ["Fecha real", a.tracking.actualDate],
    ["Recursos", r.resources], ["Evidencias", a.tracking.evidence], ["Resultado", a.result.deliveredOutput],
    ["Resultado observado", a.result.observedResult], ["Fuente de verificación", a.result.verificationSource],
    ["Dificultades", a.result.barriers], ["Facilitadores", a.result.facilitators], ["Aprendizajes", a.result.learnings],
    ["Decisión para el ciclo siguiente", a.result.nextCycleDecision && a.result.nextCycleDecision !== "no-decidido" ? NEXT_CYCLE_DECISION_LABEL[a.result.nextCycleDecision] : undefined],
    ["Notas", a.tracking.notes],
  ];
  const data = pairs.filter(([, v]) => v !== undefined && String(v).trim() !== "").map(([k, v]) => `${k}: ${String(v).trim()}`);
  return [...(r.description ? [r.description] : []), ...data];
}

export function agendaDocumentModel(
  actuations: readonly AgendaActuation[],
  worksheets: readonly IndicatorWorksheet[],
  municipality: { id: string; name: string },
  generatedAt: string,
): PSLCDocumentModel {
  const groups: { setting: AgendaSetting | null; label: string; items: AgendaActuation[] }[] = [
    ...AGENDA_SETTINGS.map((s) => ({ setting: s as AgendaSetting | null, label: AGENDA_SETTING_LABEL[s], items: [] as AgendaActuation[] })),
    { setting: null, label: "Sin entorno asignado", items: [] },
  ];
  for (const a of [...actuations].sort((x, y) => x.order - y.order)) groups.find((g) => g.setting === a.setting)!.items.push(a);
  const present = groups.filter((g) => g.items.length);
  const counts = Object.fromEntries(Object.keys(ACTUATION_STATUS_LABEL).map((k) => [k, actuations.filter((a) => a.tracking.status === k).length]));

  const sections: PSLCDocumentSection[] = [{
    title: "Resumen de la agenda", level: 1, kind: "table",
    table: {
      headers: ["Entorno", "Actuaciones", "Planificadas", "En ejecución", "Finalizadas", "Suspendidas"],
      rows: present.map((g) => [g.label, String(g.items.length),
        ...(["planificada", "en-ejecucion", "finalizada", "suspendida"] as const).map((s) => String(g.items.filter((a) => a.tracking.status === s).length))]),
      nota: `Total: ${actuations.length} actuaciones · ${counts["planificada"] ?? 0} planificadas, ${counts["en-ejecucion"] ?? 0} en ejecución, ${counts["finalizada"] ?? 0} finalizadas y ${counts["suspendida"] ?? 0} suspendidas.`,
    },
    paragraphs: [
      "La agenda es el registro de trabajo del equipo técnico: cada actuación pertenece al entorno que ha decidido una persona. Las actuaciones son el instrumento de ejecución del Plan de Acción; su resultado no se atribuye a indicadores concretos.",
    ],
  }];
  for (const g of present) {
    sections.push({
      title: g.label, level: 1, kind: "table",
      table: {
        headers: ["Actuación", "Programa", "Línea", "Calendario", "Estado"],
        rows: g.items.map((a) => [readActuation(a, worksheets).name, a.identification.program ?? "", line(a), when(a), ACTUATION_STATUS_LABEL[a.tracking.status]]),
      },
      paragraphs: [],
    });
    for (const a of g.items) sections.push({ title: readActuation(a, worksheets).name, level: 2, paragraphs: fichaParagraphs(a, worksheets) });
  }
  const date = generatedAt.slice(0, 10);
  return {
    title: `Agenda anual de actuaciones · ${municipality.name}`,
    subtitle: "Actuaciones por entornos, con su ficha",
    producto: "Agenda anual",
    ambito: municipality.name,
    portada: [`Actuaciones registradas: ${actuations.length}`, `Entornos con actuaciones: ${present.map((g) => g.label.replace(/^Entorno /, "")).join(", ") || "ninguno"}`, `Fecha del documento: ${date}`],
    sections,
    fileName: `agenda-${municipality.id.replace(/[^a-z0-9-]/gi, "-")}-${date}.docx`,
  };
}
