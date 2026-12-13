import type { MunicipalChoiceLine } from "./municipalChoice";
import { createCorrespondence, type CorrespondenceRow, type RecommendationLineCorrespondence } from "./recommendationLineCorrespondence";
import { assetsByLine, EQUITY_PATTERN, type ProposalAsset } from "./lineProposalSources";
import { GENERAL_CORRESPONDENCE_VERSION, generalCorrespondenceStatus, generalEntry, type GeneralCorrespondenceEntry, type GeneralCorrespondenceValidation } from "./generalCorrespondence";

/**
 * Propuesta de COMPÁS para la tabla de correspondencias (decisión del
 * responsable, 12/12/2026): cada paso presenta una propuesta para seleccionar.
 *
 * La línea sale del tema que nombra la recomendación en su encabezado
 * («Bienestar emocional y relaciones», «Tabaco, alcohol…»), no de su
 * argumento. Las recomendaciones de método (participación, activos,
 * actualización de datos) no nombran ninguna línea y quedan sin fila. Dentro
 * de la línea, los objetivos salen de la tabla general de correspondencias
 * (§20): temas de la recomendación, activos por temática y equidad declarada.
 */
const LINE_THEMES: readonly { line: RegExp; theme: RegExp }[] = [
  { line: /bienestar emocional/i, theme: /bienestar emocional|salud mental|soledad/i },
  { line: /h[aá]bitos saludables/i, theme: /actividad f[ií]sica|alimentaci[oó]n|descanso|sue[ñn]o|sedentari|h[aá]bitos|cardiometab|obesidad|sobrepeso/i },
  { line: /envejecimiento/i, theme: /cuidad|personas mayores|envejecimiento/i },
  { line: /adicciones/i, theme: /tabaco|alcohol|drogas|adicci|pantallas|juego/i },
  { line: /equidad|desigualdades/i, theme: /equidad|desigualdad/i },
];

/** Encabezado temático de una recomendación, sin el verbo de tipo («Contrastar.», «Conocer.»…). */
export function recommendationTheme(text: string): string {
  const clean = text.trim().replace(/^(R\d+\.\s*)?(Conocer|Contrastar|Abordar)\.\s*/i, "");
  return /^([^.]{3,100})\./.exec(clean)?.[1] ?? "";
}

export interface CorrespondenceProposal {
  rows: CorrespondenceRow[];
  /** Por qué se preselecciona cada objetivo: clave «recomendación|código». */
  reasons: Record<string, string[]>;
  /** Líneas con activos validados que ninguna recomendación del Perfil nombra: se sugieren sin preseleccionar. */
  assetOnlyLines: { moduleId: string; title: string; assets: string[] }[];
  /** Líneas propuestas cuyo catálogo no tiene ningún objetivo de equidad: lo cubre la línea de Equidad. */
  equityGaps: string[];
}

/**
 * Preselección de líneas y objetivos en función del Perfil y de los activos,
 * con perspectiva de reducción de las desigualdades (§19, 12/12/2026):
 *
 * - línea: la que nombra el encabezado de la recomendación;
 * - objetivos, hasta tres: los que la tabla general relaciona con los temas
 *   de la recomendación o con las temáticas de los activos validados;
 * - equidad: si ninguno de los elegidos la tiene, se añade el objetivo de la
 *   línea que nombra la desigualdad, la vulnerabilidad, el género, la brecha o
 *   la accesibilidad mejor apoyado por la recomendación y los activos.
 */
export function proposeCorrespondence(
  recommendations: readonly { id: string; text: string; body?: string }[],
  lines: readonly MunicipalChoiceLine[],
  assets: readonly ProposalAsset[] = [],
): CorrespondenceProposal {
  const rows: CorrespondenceRow[] = [];
  const reasons: Record<string, string[]> = {};
  const support = assetsByLine(assets, lines);
  const assetsOf = (entry: GeneralCorrespondenceEntry) => assets.filter(a => a.tematicas.some(t => entry.localiza.some(l => l.toLowerCase() === t.trim().toLowerCase())));
  const byContent = new Set<string>();
  for (const recommendation of recommendations) {
    const full = `${recommendation.text} ${recommendation.body ?? ""}`;
    const theme = recommendationTheme(recommendation.text) || recommendationTheme(full);
    // Línea por el tema del encabezado; si el encabezado no nombra ninguna, por el contenido de la
    // recomendación según la tabla general (13/12/2026): la línea con más objetivos que la reconocen.
    let candidates = LINE_THEMES.filter(t => theme && t.theme.test(theme))
      .map(t => lines.find(l => t.line.test(l.title))).filter((l): l is MunicipalChoiceLine => Boolean(l));
    // Las recomendaciones de método (participación, datos, activos, seguimiento) no se relacionan por contenido.
    // Solo el encabezado decide si es de método: el fundamento de una recomendación temática puede hablar de seguimiento o información.
    // Sin encabezado reconocible, cuenta el título solo si es breve; un texto largo es el fundamento (Padul, 13/12/2026).
    const heading = theme || (recommendation.text.trim().length <= 100 ? recommendation.text : "");
    const method = /participaci|consulta|datos|activos|actualiz|seguimiento|evaluaci|m[eé]todo|colaboraci|continuidad|fuentes|informaci[oó]n/i.test(heading);
    if (!candidates.length && !method) {
      // Las líneas con más objetivos que reconocen el contenido (al menos uno; también la que se queda a uno), hasta dos.
      const counted = lines.map(l => ({ l, n: l.generals.flatMap(g => g.specifics).filter(sp => generalEntry(sp.code)?.temas.test(full)).length }))
        .filter(x => x.n >= 1).sort((a, b) => b.n - a.n);
      candidates = counted.filter(x => x.n >= (counted[0]?.n ?? 0) - 1).slice(0, 2).map(x => x.l);
      if (candidates.length) byContent.add(recommendation.id);
    }
    for (const line of candidates) {
      if (rows.some(r => r.recommendationId === recommendation.id && r.moduleId === line.moduleId)) continue;
      // Objetivos según la tabla general (§20): temas de la recomendación, activos por temática, equidad declarada.
      const scored = line.generals.flatMap(g => g.specifics).flatMap(sp => {
        const entry = generalEntry(sp.code);
        if (!entry) return [];
        const fromRecommendation = entry.temas.test(full);
        const byAssets = support.get(line.moduleId) ? assetsOf(entry) : [];
        return [{ code: sp.code, fromRecommendation, assets: byAssets.map(a => a.nombre), equity: entry.equidad }];
      });
      const total = (x: typeof scored[number]) => (x.fromRecommendation ? 2 : 0) + Math.min(x.assets.length, 1);
      const chosen = scored.filter(x => total(x) >= 1).sort((a, b) => total(b) - total(a)).slice(0, 3);
      if (!chosen.some(x => x.equity)) {
        const equity = scored.filter(x => x.equity).sort((a, b) => total(b) - total(a))[0];
        if (equity) chosen.push(equity);
      }
      rows.push({ recommendationId: recommendation.id, moduleId: line.moduleId, specificCodes: chosen.map(x => x.code) });
      for (const x of chosen) reasons[`${recommendation.id}|${x.code}`] = [
        ...(x.fromRecommendation ? [`recomendación ${recommendation.id}${byContent.has(recommendation.id) ? " (por su contenido)" : ""}`] : []),
        ...(x.assets.length ? [`activos: ${x.assets.join(", ")}`] : []),
        ...(x.equity ? ["perspectiva de equidad"] : []),
      ];
    }
  }
  // Perspectiva de reducción de las desigualdades: la recomendación que nombra un eje de desigualdad
  // se relaciona también con la línea de Equidad, con sus objetivos de equidad.
  const equityLine = lines.find(l => /equidad|desigualdades/i.test(l.title));
  if (equityLine) {
    const equitySpecifics = equityLine.generals.flatMap(g => g.specifics);
    for (const recommendation of recommendations) {
      const axis = `${recommendation.text} ${recommendation.body ?? ""}`.match(EQUITY_PATTERN)?.[0];
      if (!axis || (!recommendationTheme(recommendation.text) && !rows.some(r => r.recommendationId === recommendation.id))) continue;
      if (rows.some(r => r.recommendationId === recommendation.id && r.moduleId === equityLine.moduleId)) continue;
      const codes = equitySpecifics.map(sp => sp.code);
      rows.push({ recommendationId: recommendation.id, moduleId: equityLine.moduleId, specificCodes: codes });
      for (const code of codes) reasons[`${recommendation.id}|${code}`] = [`perspectiva de equidad: la recomendación nombra «${axis.toLowerCase()}»`];
    }
  }
  const equityGaps = [...new Set(rows.map(r => r.moduleId))].filter(id => id !== equityLine?.moduleId && !lines.find(l => l.moduleId === id)!
    .generals.some(g => g.specifics.some(sp => generalEntry(sp.code)?.equidad)))
    .map(id => lines.find(l => l.moduleId === id)!.title);
  const named = new Set(rows.map(r => r.moduleId));
  const assetOnlyLines = [...support].filter(([id]) => !named.has(id))
    .map(([moduleId, list]) => ({ moduleId, title: lines.find(l => l.moduleId === moduleId)?.title ?? moduleId, assets: list.map(a => a.nombre) }));
  return { rows, reasons, assetOnlyLines, equityGaps };
}

export function proposeCorrespondenceRows(
  recommendations: readonly { id: string; text: string; body?: string }[],
  lines: readonly MunicipalChoiceLine[],
  assets: readonly ProposalAsset[] = [],
): CorrespondenceRow[] {
  return proposeCorrespondence(recommendations, lines, assets).rows;
}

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
  const who = input.decision.compas ? `La priorización COMPÁS aceptada el ${date}` : `El Grupo Motor, en su decisión del ${date},`;
  return input.recommendations.flatMap(recommendation => {
    const mapped = input.rows.filter(r => r.recommendationId === recommendation.id).map(r => r.moduleId);
    if (mapped.some(id => input.adoptedModuleIds.includes(id))) return [];
    const theme = recommendationTheme(recommendation.text) || recommendation.text.slice(0, 80);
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

/**
 * Tabla del expediente derivada de la tabla general validada (§20). Vale como
 * tabla validada mientras el expediente no registre una propia y el catálogo
 * no haya cambiado desde la validación.
 */
export function correspondenceFromGeneral(input: {
  municipalityId: string;
  profileId: string | undefined;
  recommendations: readonly { id: string; text: string; body?: string }[];
  lines: readonly MunicipalChoiceLine[];
  assets?: readonly ProposalAsset[];
  validation?: GeneralCorrespondenceValidation;
}): RecommendationLineCorrespondence | undefined {
  const status = input.validation === undefined ? generalCorrespondenceStatus(input.lines) : generalCorrespondenceStatus(input.lines, input.validation);
  if (status.state !== "validada" || !input.profileId) return undefined;
  const rows = proposeCorrespondenceRows(input.recommendations, input.lines, input.assets ?? []);
  if (!rows.length) return undefined;
  const table = createCorrespondence({
    municipalityId: input.municipalityId, profileId: input.profileId, rows, lines: input.lines,
    recordedBy: `${status.validatedBy} (tabla general ${GENERAL_CORRESPONDENCE_VERSION})`, validate: true, now: `${status.validatedAt}T00:00:00.000Z`,
  });
  return { ...table, id: `general-${GENERAL_CORRESPONDENCE_VERSION}-${input.municipalityId}-${input.profileId}` };
}
