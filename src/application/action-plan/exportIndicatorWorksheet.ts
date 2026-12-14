import { Packer } from "docx";
import type { PSLCDocumentModel, PSLCDocumentSection } from "../psl-c-export/pslcDocumentModel";
import { buildEditorialDocx } from "../documents/editorialDocx";
import { loadEditorialFonts, type EditorialFonts } from "../documents/editorialFonts";
import {
  actionFields, consolidationFields, indicatorFields, indicatorReturnFields,
  type IndicatorWorksheet, type MeasuredValue, type WorksheetValues,
} from "../../domain/action-plan-catalog/IndicatorWorksheet";
import { legacyActionHasContent } from "../../domain/action-plan-catalog/ActionPlanTraceability";
import { ACTUATION_STATUS_LABEL, type AgendaActuation } from "../../domain/agenda/AgendaActuation";

const statusLabels = { pending: "Sin datos / pendiente", provisional: "Provisional", reviewed: "Revisado por la persona responsable", "not-calculable": "No calculable" };
const num = (n: number) => String(n).replace(".", ",");
/** Valores por serie, en el mismo orden que la ficha en pantalla. */
function measuredText(title: string, values: readonly MeasuredValue[] | undefined, periodLabel = "periodo"): string[] {
  if (!values?.length) return [`${title}: sin valores anotados.`];
  return [`${title}:`, ...values.map(v => [
    `${v.series}: ${num(v.value)}`, v.period ? `${periodLabel} ${v.period}` : "", v.source,
    v.n !== undefined ? `n = ${v.n}` : "", v.interval ? `intervalo ${num(v.interval.low)}–${num(v.interval.high)}` : "",
  ].filter(Boolean).join(" · ")).map((t) => `• ${t}`)];
}
function fields(title: string, definitions: readonly (readonly [string, string])[], values: WorksheetValues): PSLCDocumentSection {
  return { title, level: 2, kind: "table", paragraphs: [], table: {
    headers: ["Campo", "Información que se cumplimenta"],
    rows: definitions.map(([key, label]) => [label, values[key]?.trim() || "[Pendiente de cumplimentar]"]),
  } };
}

/**
 * Ficha del indicador (solo medición, 28/11/2026). Los mismos valores y campos alimentan el editor y
 * el Word. Las actuaciones se listan desde la Agenda. Desde el 14/12/2026 la maqueta el motor
 * editorial común.
 */
export function buildIndicatorWorksheetModel(sheet: IndicatorWorksheet, reviewNotice: string, stale: boolean, agendaActuations: readonly AgendaActuation[] = []): PSLCDocumentModel {
  const context = sheet.context;
  const code = context.indicatorDisplayCode ?? context.indicatorCode;
  const sections: PSLCDocumentSection[] = [];
  sections.push({ title: "Indicador", level: 1, paragraphs: [
    `Línea: ${context.line}`, `Objetivo general: ${context.generalObjective}`, `Objetivo específico: ${context.objective}`,
    `Indicador: ${code} · ${context.indicator}`, `Unidad: ${context.unit}`, `Fuente: ${context.source}`, `Versión: ${context.moduleVersion}`,
    reviewNotice, "Preparar esta ficha no constituye aprobación institucional ni evidencia diagnóstica.",
    ...(stale ? ["ATENCIÓN: la referencia actual ha cambiado. Esta ficha conserva la anterior y requiere revisión."] : []),
  ] });
  sections.push({ ...fields("Definición de la medición y responsable del indicador", indicatorFields, sheet.values), level: 1 });
  sections.push({ title: "Valores para la evaluación", level: 1, paragraphs: [...measuredText("Línea base", sheet.baselineValues), ...measuredText("Meta", sheet.targetValues, "horizonte")] });
  sections.push({ title: "Actuaciones de la agenda que contribuyen a este indicador", level: 1, paragraphs: agendaActuations.length
    ? agendaActuations.map(a => `• ${a.name || "Actuación sin nombre"} · ${ACTUATION_STATUS_LABEL[a.tracking.status]}${a.responsibles?.responsible ? ` · ${a.responsibles.responsible}` : ""}`)
    : ["Ninguna actuación de la agenda declara contribuir a este indicador."] });
  for (const action of sheet.actions.filter(legacyActionHasContent)) sections.push(fields("Ficha de actuación anterior (solo lectura)", actionFields, action.values));
  // Se deja una entrega en blanco para entregar la ficha a quien aporta los datos.
  const returns = sheet.returns?.length ? sheet.returns : [{ id: "", values: {} }];
  sections.push({ title: "Entregas de datos del periodo", level: 1, paragraphs: [] });
  returns.forEach((delivery, i) => sections.push(fields(`Entrega de datos ${i + 1}`, indicatorReturnFields, delivery.values)));
  sections.push({ title: "Consolidación del indicador", level: 1, paragraphs: ["No sumar recuentos solapados ni promediar porcentajes. Comprobar definiciones y periodos compatibles. Las actividades no sustituyen la medición del objetivo."] });
  const records = sheet.consolidations.length ? sheet.consolidations : [{ status: "pending" as const, values: {} }];
  records.forEach((record, i) => {
    const f = fields(`Consolidación ${i + 1} · ${statusLabels[record.status]}${"closedAt" in record && record.closedAt ? ` · cerrada el ${record.closedAt.split("-").reverse().join("/")}` : ""}`, consolidationFields, record.values);
    sections.push({ ...f, paragraphs: measuredText("Valores del periodo", "measuredValues" in record ? record.measuredValues : undefined) });
  });
  sections.push({ title: "Criterios de registro", level: 1, paragraphs: ["Sin dato no equivale a cero. Un porcentaje con denominador cero no es calculable. Registrar agregados y referencias; conservar los datos personales en la fuente custodiada."] });
  return {
    title: `Ficha del indicador ${code}`,
    subtitle: context.indicator,
    producto: "Ficha del indicador",
    ambito: context.municipalityId,
    portada: ["Estado: borrador de trabajo para cumplimentar", `Línea: ${context.line}`, `Indicador: ${code} · ${context.indicator}`],
    sections,
    fileName: `Ficha-${context.municipalityId}-${code}.docx`,
  };
}

export function buildIndicatorWorksheetDocument(sheet: IndicatorWorksheet, reviewNotice: string, stale: boolean, agendaActuations: readonly AgendaActuation[] = [], fonts?: EditorialFonts) {
  return buildEditorialDocx(buildIndicatorWorksheetModel(sheet, reviewNotice, stale, agendaActuations), fonts);
}

export async function downloadIndicatorWorksheet(sheet: IndicatorWorksheet, reviewNotice: string, stale: boolean, agendaActuations: readonly AgendaActuation[] = []) {
  const blob = await Packer.toBlob(buildIndicatorWorksheetDocument(sheet, reviewNotice, stale, agendaActuations, await loadEditorialFonts()));
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `Ficha-${sheet.context.municipalityId}-${sheet.context.indicatorDisplayCode ?? sheet.context.indicatorCode}.docx`;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
