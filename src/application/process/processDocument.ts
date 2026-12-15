/**
 * Memoria del proceso local de salud (Word y PDF), 14/12/2026: los hitos registrados en «Proceso»,
 * por orden de fecha, con su tipo, lugar y nota. Lo no registrado no se rellena.
 */
import { milestoneKindLabel, sortMilestones, type ProcessMilestone } from "../../domain/process/ProcessMilestone";
import type { PSLCDocumentModel, PSLCDocumentSection } from "../psl-c-export/pslcDocumentModel";

export function processDocumentModel(milestones: readonly ProcessMilestone[], municipality: { id: string; name: string }, generatedAt: string): PSLCDocumentModel {
  const sorted = sortMilestones(milestones);
  const sections: PSLCDocumentSection[] = [];
  sections.push(sorted.length ? {
    title: "Cronología del proceso", level: 1, kind: "table", paragraphs: [],
    table: { headers: ["Fecha", "Hito", "Tipo", "Lugar"], rows: sorted.map((m) => [m.date, m.title, milestoneKindLabel(m.kind), m.place ?? ""]) },
  } : { title: "Cronología del proceso", level: 1, paragraphs: ["No hay hitos registrados en el expediente."] });
  for (const year of [...new Set(sorted.map((m) => m.date.slice(0, 4)))]) {
    sections.push({ title: `Hitos de ${year}`, level: 1, paragraphs: [] });
    for (const m of sorted.filter((x) => x.date.startsWith(year))) sections.push({
      title: m.title, level: 2,
      paragraphs: [`Fecha: ${m.date}`, `Tipo: ${milestoneKindLabel(m.kind)}`, ...(m.place ? [`Lugar: ${m.place}`] : []), ...(m.note ? [m.note] : []),
        ...(m.createdBy ? [`Registrado por: ${m.createdBy}`] : [])],
    });
  }
  const date = generatedAt.slice(0, 10);
  const span = sorted.length ? `${sorted[0].date} – ${sorted[sorted.length - 1].date}` : "sin hitos";
  return {
    title: `Memoria del proceso local de salud · ${municipality.name}`,
    subtitle: "Talleres, sesiones y decisiones con fecha",
    producto: "Memoria del proceso",
    ambito: municipality.name,
    portada: [`Hitos registrados: ${sorted.length}`, `Periodo: ${span}`, `Fecha del documento: ${date}`],
    sections,
    fileName: `memoria-proceso-${municipality.id.replace(/[^a-z0-9-]/gi, "-")}-${date}.docx`,
  };
}
