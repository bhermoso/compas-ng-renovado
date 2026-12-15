/**
 * Documento de la consulta «<Municipio> elige» (Word y PDF), 14/12/2026: lo que se ofreció a la
 * ciudadanía y, si se ha leído el resultado de REDCap, los votos tal como constan. La consulta informa
 * al Grupo Motor; no modifica el Plan (CONTRACT-ACTION-PLAN-CATALOG §15).
 */
import type { PSLCDocumentModel, PSLCDocumentSection } from "../psl-c-export/pslcDocumentModel";
import type { MunicipalChoiceConsultation } from "./municipalChoice";

const pct = (n: number, total: number) => (total ? `${((100 * n) / total).toLocaleString("es-ES", { maximumFractionDigits: 1 })} %` : "—");

export function municipalChoiceDocumentModel(c: MunicipalChoiceConsultation, municipality: { id: string; name: string }, generatedAt: string): PSLCDocumentModel {
  const sections: PSLCDocumentSection[] = [{
    title: "La consulta", level: 1, paragraphs: [
      `Preparada: ${c.createdAt.slice(0, 10)}`,
      `Qué se pregunta: ${c.basis === "grupo-motor" ? "las líneas adoptadas por el Grupo Motor" : "todas las líneas del catálogo del Plan de Acción"}`,
      ...(c.profileApproval ? [`Aprobación del Perfil por el Grupo Motor: sesión del ${c.profileApproval.sessionDate}`] : []),
      ...(c.url ? [`Enlace de la encuesta: ${c.url}`] : []),
      "La consulta informa al Grupo Motor; no modifica el Plan de Acción.",
    ],
  }];
  const r = c.result;
  sections.push({
    title: "Líneas y objetivos ofrecidos", level: 1, kind: "table", paragraphs: [],
    table: {
      headers: r ? ["Línea u objetivo", "Votos", "% de respuestas"] : ["Línea", "Objetivo general", "Objetivo específico"],
      rows: r
        ? c.lines.flatMap((l, li) => [
          [l.title, String(r.lineVotes[li] ?? 0), pct(r.lineVotes[li] ?? 0, r.completed)],
          ...l.generals.flatMap((g, gi) => [
            [`   ${g.code} · ${g.label}`, String(r.generalVotes[li]?.[gi] ?? 0), pct(r.generalVotes[li]?.[gi] ?? 0, r.completed)],
            ...g.specifics.map((s, si) => [`      ${s.code} · ${s.label}`, String(r.specificVotes[li]?.[gi]?.[si] ?? 0), pct(r.specificVotes[li]?.[gi]?.[si] ?? 0, r.completed)]),
          ]),
        ])
        : c.lines.flatMap((l) => l.generals.flatMap((g) => g.specifics.length
          ? g.specifics.map((s) => [l.title, `${g.code} · ${g.label}`, `${s.code} · ${s.label}`])
          : [[l.title, `${g.code} · ${g.label}`, ""]])),
      ...(r ? { nota: `Respuestas completas: ${r.completed}. Incompletas, no contadas: ${r.ignored}. Completas sin ninguna marca: ${r.abstentions}. Lectura del ${r.readAt.slice(0, 10)} (${r.sourceFile}).` } : {}),
    },
  });
  if (r?.observations.length) sections.push({ title: "Observaciones de las personas participantes", level: 1, paragraphs: r.observations.map((o) => `• ${o}`) });
  if (!r) sections.push({ title: "Resultados", level: 1, paragraphs: ["Todavía no se han leído los resultados de REDCap."] });
  const date = generatedAt.slice(0, 10);
  return {
    title: `${municipality.name} elige`,
    subtitle: "Consulta ciudadana sobre las líneas y los objetivos del Plan de Acción",
    producto: "Consulta ciudadana",
    ambito: municipality.name,
    portada: [`Preparada: ${c.createdAt.slice(0, 10)}`, `Líneas ofrecidas: ${c.lines.length}`, `Resultados: ${r ? `${r.completed} respuestas completas` : "sin leer"}`, `Fecha del documento: ${date}`],
    sections,
    fileName: `consulta-${municipality.id.replace(/[^a-z0-9-]/gi, "-")}-${date}.docx`,
  };
}
