/**
 * Documento de la priorización (Word y PDF), 14/12/2026.
 *
 * Reúne lo que el expediente registra en «Priorización», sin añadir juicio: las recomendaciones del
 * Perfil vigente, la tabla de correspondencias que declaró y validó el responsable, la decisión del
 * Grupo Motor (o la priorización COMPÁS aceptada) y, si no hay decisión, la preselección de COMPÁS.
 * Las prioridades son del Grupo Motor (Art. 16 bis); este documento las reproduce como constan.
 */
import {
  OWN_PRIORITY_ORIGIN_LABELS, PRIORITISATION_MODALITY_LABELS, type DeliberativePrioritySelection,
} from "../../domain/deliberative-prioritisation";
import type { PSLCDocumentModel, PSLCDocumentSection } from "../psl-c-export/pslcDocumentModel";
import type { CompasPrioritisation } from "./compasPrioritisation";
import type { GroupMotorProfileApproval, MunicipalChoiceLine, MunicipalChoiceProfile } from "./municipalChoice";
import type { RecommendationLineCorrespondence } from "./recommendationLineCorrespondence";

export interface PrioritisationDocumentInput {
  municipality: { id: string; name: string };
  profile?: MunicipalChoiceProfile;
  lines: readonly MunicipalChoiceLine[];
  correspondence?: RecommendationLineCorrespondence;
  selection?: DeliberativePrioritySelection;
  /** La decisión se tomó sobre otra revisión del Perfil u otras elecciones: se señala. */
  selectionIsStale?: boolean;
  compas?: CompasPrioritisation;
  approval?: GroupMotorProfileApproval;
  generatedAt: string;
}

const day = (iso?: string) => (iso ? iso.slice(0, 10) : "");

export function prioritisationDocumentModel(input: PrioritisationDocumentInput): PSLCDocumentModel {
  const { municipality, profile, lines, correspondence, selection, compas, approval } = input;
  const title = (id: string) => lines.find((l) => l.moduleId === id)?.title ?? id;
  const objective = (code: string) => {
    for (const l of lines) for (const g of l.generals) {
      if (g.code === code) return `${code} · ${g.label}`;
      const s = g.specifics.find((x) => x.code === code);
      if (s) return `${code} · ${s.label}`;
    }
    return code;
  };
  const sections: PSLCDocumentSection[] = [];

  sections.push({
    title: "Perfil de Salud Local vigente", level: 1,
    paragraphs: profile ? [
      `Revisión: ${profile.title}`, `Periodo: ${profile.period || "No declarado"}`,
      `Validación técnica: ${profile.validated ? "validado por el equipo técnico" : "sin validar"}`,
      ...(approval ? [`Aprobación del Grupo Motor: sesión del ${approval.sessionDate}${approval.reference ? ` · ${approval.reference}` : ""}`] : []),
      "Las recomendaciones del Perfil son un resumen informativo previo a la decisión del Grupo Motor; citarlas como apoyo de una línea es opcional.",
    ] : ["El expediente no tiene Perfil de Salud Local vigente."],
  });
  if (profile?.recommendations.length) sections.push({
    title: "Recomendaciones del Perfil", level: 2, kind: "table", paragraphs: [],
    table: { headers: ["Id.", "Tipo", "Recomendación"], rows: profile.recommendations.map((r) => [r.id, r.type ?? "", r.text]) },
  });

  sections.push(correspondence ? {
    title: "Tabla de correspondencias", level: 1, kind: "table",
    table: {
      headers: ["Recomendación", "Línea del Plan de Acción", "Objetivos que justifica"],
      rows: correspondence.rows.map((r) => [r.recommendationId, title(r.moduleId), r.specificCodes.length ? r.specificCodes.map(objective).join("\n") : "Toda la línea"]),
      nota: correspondence.status === "validated"
        ? `Validada por ${correspondence.validatedBy ?? correspondence.recordedBy} el ${day(correspondence.validatedAt ?? correspondence.recordedAt)}.`
        : `Borrador registrado por ${correspondence.recordedBy} el ${day(correspondence.recordedAt)}; sin validar.`,
    },
    paragraphs: ["La tabla la declara y valida el responsable; COMPÁS no deduce correspondencias del texto."],
  } : { title: "Tabla de correspondencias", level: 1, paragraphs: ["No hay tabla de correspondencias para el Perfil vigente."] });

  if (selection) {
    const compasAccepted = selection.modality === "compas";
    sections.push({
      title: compasAccepted ? "Priorización COMPÁS aceptada" : "Decisión del Grupo Motor", level: 1,
      paragraphs: [
        `Fecha: ${day(selection.decidedAt)}`,
        `${compasAccepted ? "Aceptada por" : "Registrada por"}: ${selection.decidedBy}`,
        ...(selection.modality ? [`Modalidad: ${PRIORITISATION_MODALITY_LABELS[selection.modality]}`] : []),
        ...(input.selectionIsStale ? ["Esta decisión se tomó sobre otra revisión del Perfil, otras recomendaciones elegidas u otra priorización ciudadana: el Grupo Motor debe confirmarla o cambiarla."] : []),
        ...(selection.deliberationRationale ? [`Fundamentación: ${selection.deliberationRationale}`] : []),
        ...(selection.citizenInfluenceStatement ? [`Influencia de la participación ciudadana: ${selection.citizenInfluenceStatement}`] : []),
      ],
    });
    sections.push({
      title: "Líneas adoptadas", level: 2, kind: "table", paragraphs: [],
      table: {
        headers: ["Línea del Plan de Acción", "Recomendaciones citadas como apoyo"],
        rows: (selection.adoptedModuleIds ?? []).map((id) => [title(id),
          (selection.catalogModuleLinks ?? []).filter((l) => l.moduleId === id)
            .map((l) => l.scenarioId.replace(`escenario-${selection.sourcePSLId}-`, "")).join(", ") || "—"]),
      },
    });
    if (selection.ownPriorities?.length) sections.push({
      title: "Prioridades propias del Grupo Motor", level: 2, paragraphs: selection.ownPriorities.flatMap((p) => [
        `• ${p.title} (${OWN_PRIORITY_ORIGIN_LABELS[p.origin]})`, ...(p.rationale ? [p.rationale] : []),
      ]),
    });
  } else {
    sections.push({ title: "Decisión del Grupo Motor", level: 1, paragraphs: ["No consta una decisión vigente del Grupo Motor."] });
  }

  if (compas && !selection) {
    sections.push({
      title: "Preselección COMPÁS", level: 1, kind: "table",
      table: {
        headers: ["Línea", "Objetivo general", "Objetivo específico", "Indicador", "Recomendaciones"],
        rows: compas.lines.flatMap((l) => l.wholeLine || !l.generals.length
          ? [[l.title, "Toda la línea", "", "", l.recommendationIds.join(", ")]]
          : l.generals.flatMap((g) => g.specifics.length
            ? g.specifics.map((s) => [l.title, `${g.code} · ${g.label}`, `${s.code} · ${s.label}`, s.indicator ?? "", s.recommendationIds.join(", ")])
            : [[l.title, `${g.code} · ${g.label}`, "", "", g.recommendationIds.join(", ")]])),
        nota: "Preselección derivada de la tabla de correspondencias validada. No sustituye una decisión del Grupo Motor: se acepta, se cambia o se descarta en «Priorización».",
      },
      paragraphs: [],
    });
  }

  const date = day(input.generatedAt);
  return {
    title: `Priorización · ${municipality.name}`,
    subtitle: selection ? (selection.modality === "compas" ? "Priorización COMPÁS aceptada" : "Decisión del Grupo Motor y su fundamento") : "Recomendaciones, correspondencias y preselección",
    producto: "Priorización",
    ambito: municipality.name,
    portada: [
      `Perfil vigente: ${profile?.title ?? "ninguno"}`,
      `Tabla de correspondencias: ${correspondence ? (correspondence.status === "validated" ? "validada" : "en borrador") : "sin declarar"}`,
      `Decisión: ${selection ? `${selection.modality ? PRIORITISATION_MODALITY_LABELS[selection.modality] : "registrada"} · ${day(selection.decidedAt)}` : "sin decisión vigente"}`,
      `Fecha del documento: ${date}`,
    ],
    sections,
    fileName: `priorizacion-${municipality.id.replace(/[^a-z0-9-]/gi, "-")}-${date}.docx`,
  };
}
