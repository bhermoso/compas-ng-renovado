import type { MunicipalChoiceLine } from "./municipalChoice";
import type { CorrespondenceRow } from "./recommendationLineCorrespondence";
import { recommendationParts } from "../health-profile/profileStructure";

/**
 * Propuestas que COMPÁS deriva de la tabla de correspondencias. La tabla la
 * declara y valida el responsable en Priorización (decisión del responsable,
 * 13/12/2026): COMPÁS no deduce del texto de las recomendaciones a qué línea
 * u objetivo corresponden.
 */

/**
 * Propuesta de COMPÁS de necesidades no priorizadas (G-PLS-7; 12/12/2026):
 * una por cada recomendación del Perfil vigente, no descartada, que la tabla
 * de correspondencias validada no relaciona con ninguna línea adoptada. La
 * justificación recoge solo lo que consta: la recomendación y la decisión con
 * su fecha. Las razones del Grupo Motor, si constan, las añade una persona.
 */
export function proposeUnaddressedNeeds(input: {
  recommendations: readonly { id: string; text: string }[];
  rows: readonly CorrespondenceRow[];
  lines: readonly MunicipalChoiceLine[];
  adoptedModuleIds: readonly string[];
  decision: { decidedAt: string; compas: boolean };
}): { id: string; title: string; justification: string; sourceAreaId: string }[] {
  const title = (id: string) => input.lines.find(l => l.moduleId === id)?.title ?? id;
  const adopted = input.adoptedModuleIds.map(title);
  const date = new Date(input.decision.decidedAt).toLocaleDateString("es-ES");
  const who = input.decision.compas ? `La propuesta de Plan de Acción de COMPÁS aceptada el ${date}` : `El Grupo Motor, en su decisión del ${date},`;
  return input.recommendations.flatMap(recommendation => {
    const mapped = input.rows.filter(r => r.recommendationId === recommendation.id).map(r => r.moduleId);
    if (mapped.some(id => input.adoptedModuleIds.includes(id))) return [];
    // Título de la recomendación sin su tipo (Conocer, Contrastar, Abordar; Art. 8 quater).
    const untyped = recommendation.text.trim().replace(/^(Conocer|Contrastar|Abordar)\.\s*/i, "");
    const theme = recommendationParts({ text: untyped }).title || untyped.slice(0, 80);
    const reason = mapped.length
      ? `${who} adoptó ${adopted.join(" y ")}; la línea con la que la tabla de correspondencias la relaciona, ${mapped.map(title).join(" y ")}, no está entre ellas.`
      : `${who} adoptó ${adopted.join(" y ")}; la tabla de correspondencias no la relaciona con ninguna línea del catálogo.`;
    return [{
      id: `necesidad-${recommendation.id.toLowerCase()}`,
      sourceAreaId: recommendation.id,
      title: `${theme} (${recommendation.id})`,
      justification: `El Perfil vigente formula la recomendación ${recommendation.id}. ${reason}`,
    }];
  });
}
