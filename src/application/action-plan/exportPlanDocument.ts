import { Packer } from "docx";
import type { PSLCDocumentModel, PSLCDocumentSection } from "../psl-c-export/pslcDocumentModel";
import { buildEditorialDocx } from "../documents/editorialDocx";
import { buildEditorialPdf } from "../documents/editorialPdf";
import { loadEditorialFonts, type EditorialFonts } from "../documents/editorialFonts";
import type { PlanDocument } from "../../domain/action-plan-catalog/PlanDocument";
import { profilePlanBaselineText } from "./profilePlanLinks";
type PlanParagraph = { text: string; heading?: boolean };

const fichaStatusText = (status: string) =>
 status === "missing" ? "pendiente" : "abierta";

/** Plan de Acción: líneas, objetivos, indicadores y su medición. No incluye actuaciones. */
export function planActionParagraphs(plan: PlanDocument): PlanParagraph[] {
 const paragraphs: PlanParagraph[] = [
  {text:"Plan de Acción",heading:true},
  {text:"Ámbito: "+plan.municipalityId},
  {text:plan.status==="validated"?"Versión validada técnicamente":"BORRADOR — sin validar"},
  {text:"Fecha de versión: "+plan.generatedAt},
  ...(plan.validatedBy?[{text:"Validación técnica: "+plan.validatedBy}]:[]),
  {text:"La validación técnica no constituye aprobación institucional del Plan."},
  ...plan.paragraphs
 ];
 if (plan.unaddressedNeeds?.length) {
  paragraphs.push(
   { text: "Necesidades diagnosticadas no priorizadas", heading: true },
   ...plan.unaddressedNeeds.map((need) => ({
    text: `${need.title}: ${need.justification}`,
   }))
  );
 }
 if (plan.evaluationFramework) {
  paragraphs.push(
   { text: "Marco de evaluación", heading: true },
   { text: "Preguntas de evaluación: " + (plan.evaluationFramework.evaluationQuestions.join("; ") || "pendientes") },
   { text: "Momentos de medición: " + (plan.evaluationFramework.evaluationMoments.join("; ") || "pendientes") },
   { text: "Responsable de evaluación: " + (plan.evaluationFramework.evaluationResponsible || "pendiente") },
   { text: "Línea base: " + (plan.evaluationFramework.baselineNote || "pendiente") }
  );
 }
 if (plan.traceabilityLinks?.length) {
  paragraphs.push({ text: "Mapa de vínculos del Plan de Acción", heading: true });
  for (const link of plan.traceabilityLinks) {
   paragraphs.push({
    text: [
     `${link.moduleTitle} → ${link.thematicBlock} → ${link.objectiveCode} → ${link.indicatorDisplayCode ?? link.indicatorCode}`,
     `Indicador del Plan de Acción: ${link.indicatorTitle}`,
     `Ficha del indicador: ${fichaStatusText(link.indicatorFichaStatus)}.`,
    ].join("\n"),
   });
  }
 }
 if (plan.profilePlanLinks?.length) {
  paragraphs.push({ text: "Del Perfil al indicador", heading: true });
  for (const link of plan.profilePlanLinks) {
   paragraphs.push({ text: [
    `${link.recommendationId} · ${link.recommendation}`,
    `${link.profileTitle} · ${link.priority} → ${link.line} → ${link.objective} → ${link.indicator}`,
    `Línea de base · ${profilePlanBaselineText(link.baseline)}`,
   ].join("\n") });
  }
 }
 return paragraphs;
}

/**
 * Actuaciones y agenda de implementación: instrumento de ejecución, separado del Plan
 * de Acción (CONTRACT-LOCAL-HEALTH-PLAN-DOCUMENT §3.1 bis). Las fichas de actuación se
 * conservan aquí como fuente de datos de cada indicador. Devuelve vacío si no hay vínculos.
 */
export function planActuationParagraphs(plan: PlanDocument, options: { heading?: boolean } = {}): PlanParagraph[] {
 const links = plan.traceabilityLinks ?? [];
 if (!links.length) return [];
 const paragraphs: PlanParagraph[] = [];
 if (options.heading !== false) paragraphs.push({ text: "Actuaciones y agenda de implementación", heading: true });
 paragraphs.push({ text: "Las actuaciones son el instrumento de ejecución y no forman parte del Plan de Acción. Alimentan el resultado de cada indicador, que se consolida por indicador y no se atribuye a actuaciones concretas." });
 for (const link of links) {
  paragraphs.push({
   text: [
    `${link.objectiveCode} → ${link.indicatorDisplayCode ?? link.indicatorCode}: ${link.indicatorTitle}`,
    `Ficha del indicador: ${fichaStatusText(link.indicatorFichaStatus)}. Actuaciones: ${link.actionCards.length}. Actividades: ${link.actionCards.reduce((total, action) => total + action.activities.length, 0)}. Entregas: ${link.actionCards.reduce((total, action) => total + action.deliveryCount, 0)}. Consolidaciones: ${link.consolidationCount}.`,
    link.pendingSummary.length ? `Pendiente: ${link.pendingSummary.join("; ")}` : "Sin campos obligatorios pendientes en las fichas registradas.",
   ].join("\n"),
  });
  for (const action of link.actionCards) {
   paragraphs.push({
    text: [
     `Ficha de actuación: ${action.name}`,
     `Responsable: ${action.owner}. Calendario: ${action.schedule}. Recursos: ${action.resources}.`,
     `Contribución: ${action.contribution}`,
     `Datos/fuentes: ${action.requestedData} · ${action.source}`,
     `Actividades: ${action.activities.length ? action.activities.map((activity) => `${activity.name} (${activity.status})`).join("; ") : "pendientes"}`,
    ].join("\n"),
   });
  }
 }
 return paragraphs;
}

/** Documento completo para Word y PDF: primero el Plan de Acción, después las actuaciones como parte separada. */
export function planDocumentParagraphs(plan: PlanDocument): PlanParagraph[] {
 return [...planActionParagraphs(plan), ...planActuationParagraphs(plan)];
}
/**
 * Modelo documental del Plan de Acción para el motor editorial común (14/12/2026): la cabecera de la
 * versión pasa a la portada; las líneas del Plan son apartados de «Líneas, objetivos e indicadores» y
 * el resto de bloques, capítulos. El texto es el mismo que el de planDocumentParagraphs.
 */
export function planDocumentModel(plan: PlanDocument, municipalityName?: string): PSLCDocumentModel {
 const all = planDocumentParagraphs(plan);
 // Cabecera de la versión: ámbito, estado, fecha, validación (si consta) y nota (planActionParagraphs).
 const header = all.slice(1, plan.validatedBy ? 6 : 5);
 const rest = all.slice(1 + header.length);
 const sections: PSLCDocumentSection[] = [];
 const linesIntro = plan.paragraphs.length ? { title: "Líneas, objetivos e indicadores", level: 1 as const, paragraphs: [] as string[] } : undefined;
 if (linesIntro) sections.push(linesIntro);
 let current: PSLCDocumentSection | undefined = linesIntro;
 const inPlan = new Set(plan.paragraphs);
 for (const p of rest) {
  if (p.heading) {
   current = { title: p.text, level: inPlan.has(p) ? 2 : 1, paragraphs: [] };
   sections.push(current);
  } else {
   if (!current) { current = { title: "Plan de Acción", level: 1, paragraphs: [] }; sections.push(current); }
   current.paragraphs.push(...p.text.split("\n").filter((t) => t.trim()));
  }
 }
 const links = plan.traceabilityLinks ?? [];
 const byLine = new Map<string, typeof links>();
 for (const link of links) {
  const group = byLine.get(link.moduleTitle) ?? [];
  group.push(link);
  byLine.set(link.moduleTitle, group);
 }
 const overview: PSLCDocumentSection[] = byLine.size ? [{
  title: "El Plan de Acción de un vistazo",
  level: 1,
  kind: "summaryCards",
  paragraphs: [],
  cards: [...byLine].map(([title, group]) => {
   const objectives = new Set(group.map(link => link.objectiveCode)).size;
   const indicators = new Set(group.map(link => link.indicatorCode)).size;
   return {
    texto: `${title} · ${objectives} ${objectives === 1 ? "objetivo con indicador" : "objetivos con indicador"} · ${indicators} ${indicators === 1 ? "indicador" : "indicadores"}`,
    destacado: true,
   };
  }),
 }, ...Array.from(byLine, ([title, group]): PSLCDocumentSection => ({
  title,
  level: 2,
  kind: "table",
  paragraphs: [],
  table: {
   headers: ["Objetivo específico", "Indicador"],
   rows: group.map(link => [
    `${link.objectiveCode} · ${link.objectiveTitle}`,
    `${link.indicatorDisplayCode ?? link.indicatorCode} · ${link.indicatorTitle}`,
   ]),
  },
 }))] : [];
 const monitoringRows = links.map(link => {
  const followup = link.monitoring;
  return [
   `${link.moduleTitle}\n${link.objectiveCode} · ${link.objectiveTitle}`,
   `${link.indicatorDisplayCode ?? link.indicatorCode} · ${link.indicatorTitle}`,
   [
    `Fuente: ${followup?.source || "Por acordar"}`,
    `Responsable: ${followup?.responsible || "Por acordar"}`,
    `Periodicidad: ${followup?.frequency || "Por acordar"}`,
    ...(followup?.target ? [`Meta: ${followup.target}`] : []),
    ...(followup?.latest ? [`Última medición revisada: ${followup.latest}`] : []),
   ].join("\n"),
  ];
 });
 const monitoring: PSLCDocumentSection = {
  title: "Cuadro de mando integral",
  level: 1,
  kind: "table",
  paragraphs: monitoringRows.length ? [] : ["El Plan todavía no incorpora indicadores para seguimiento."],
  ...(monitoringRows.length ? { table: {
   headers: ["Línea y objetivo", "Indicador", "Seguimiento"],
   rows: monitoringRows,
  } } : {}),
 };
 const technicalTitles = new Map([
  ["Mapa de vínculos del Plan de Acción", "Anexo · Trazabilidad de objetivos e indicadores"],
  ["Del Perfil al indicador", "Anexo · Del Perfil al indicador"],
 ]);
 for (const section of sections) section.title = technicalTitles.get(section.title) ?? section.title;
 const ambito = municipalityName ?? plan.municipalityId;
 return {
  title: `Plan de Acción · ${ambito}`,
  subtitle: plan.status === "validated" ? "Versión validada técnicamente" : "Borrador sin validar",
  producto: "Plan de Acción",
  ambito,
  portada: header.filter((p) => !/^Ámbito: /.test(p.text) && !/^(Versión validada técnicamente|BORRADOR — sin validar)$/.test(p.text)).map((p) => p.text),
  sections: [...overview, monitoring, ...sections],
  fileName: "Plan-Accion-" + plan.municipalityId.replace(/[^a-z0-9-]/gi, "-") + "-" + plan.status + "-" + plan.generatedAt.slice(0, 10) + ".docx",
 };
}
export function buildPlanWord(plan: PlanDocument, fonts?: EditorialFonts, municipalityName?: string) {
 return buildEditorialDocx(planDocumentModel(plan, municipalityName), fonts);
}
export function buildPlanPdf(plan: PlanDocument, fonts?: EditorialFonts, municipalityName?: string) {
 return buildEditorialPdf(planDocumentModel(plan, municipalityName), fonts);
}
export async function downloadPlanDocument(plan:PlanDocument,format:"docx"|"pdf",municipalityName?:string){
 const fonts=await loadEditorialFonts();
 const blob=format==="docx"?await Packer.toBlob(buildPlanWord(plan,fonts,municipalityName)):buildPlanPdf(plan,fonts,municipalityName).output("blob");
 const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;
 a.download="Plan-Accion-"+plan.municipalityId.replace(/[^a-z0-9-]/gi,"-")+"-"+plan.status+"-"+plan.generatedAt.slice(0,10)+"."+format;
 document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
