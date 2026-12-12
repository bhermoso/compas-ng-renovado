import type { MunicipalChoiceLine } from "./municipalChoice";
import type { CorrespondenceRow } from "./recommendationLineCorrespondence";
import { assetsByLine, EQUITY_PATTERN, type ProposalAsset } from "./lineProposalSources";

/**
 * Propuesta de COMPÁS para la tabla de correspondencias (decisión del
 * responsable, 12/12/2026): cada paso presenta una propuesta para seleccionar.
 *
 * La línea sale del tema que nombra la recomendación en su encabezado
 * («Bienestar emocional y relaciones», «Tabaco, alcohol…»), no de su
 * argumento. Las recomendaciones de método (participación, activos,
 * actualización de datos) no nombran ninguna línea y quedan sin fila. Dentro
 * de la línea se proponen los objetivos específicos que comparten vocabulario
 * propio con el texto de la recomendación (sin contar el nombre de la línea ni
 * del tema), hasta tres. Es una propuesta: una persona
 * la cambia y la valida.
 */
const LINE_THEMES: readonly { line: RegExp; theme: RegExp }[] = [
  { line: /bienestar emocional/i, theme: /bienestar emocional|salud mental|soledad/i },
  { line: /h[aá]bitos saludables/i, theme: /actividad f[ií]sica|alimentaci[oó]n|descanso|sedentari|h[aá]bitos/i },
  { line: /envejecimiento/i, theme: /cuidad|personas mayores|envejecimiento/i },
  { line: /adicciones/i, theme: /tabaco|alcohol|drogas|adicci|pantallas|juego/i },
  { line: /equidad|desigualdades/i, theme: /equidad|desigualdad/i },
];

const STOP = new Set(("para como entre sobre desde hasta donde cuando quienes cuales tiene tienen esta este estos estas todas todos " +
  "personas poblacion andaluza andalucia municipio municipal comprobar contrastar conocer abordar permite grupo motor decidir " +
  "priorizacion porcentaje numero aumentar mejorar reducir fomentar favorecer potenciar impulsar generar desarrollo existen " +
  "vecinas vecinos residentes senaladas partiendo propuestas").split(" "));

const stems = (text: string, exclude: ReadonlySet<string> = new Set()) => new Set(text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
  .split(/[^a-zñ]+/).filter(w => w.length > 4 && !STOP.has(w)).map(w => w.slice(0, 5)).filter(w => !exclude.has(w)));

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
 * - objetivos, hasta tres: los que comparten vocabulario propio con la
 *   recomendación o con los activos validados que aportan a esa línea según la
 *   tabla declarada de temáticas de Localiza Salud;
 * - equidad: si ninguno de los elegidos la tiene, se añade el objetivo de la
 *   línea que nombra la desigualdad, la vulnerabilidad, el género, la brecha o
 *   la accesibilidad mejor apoyado por la recomendación y los activos.
 */
export function proposeCorrespondence(
  recommendations: readonly { id: string; text: string }[],
  lines: readonly MunicipalChoiceLine[],
  assets: readonly ProposalAsset[] = [],
): CorrespondenceProposal {
  const rows: CorrespondenceRow[] = [];
  const reasons: Record<string, string[]> = {};
  const support = assetsByLine(assets, lines);
  for (const recommendation of recommendations) {
    const theme = recommendationTheme(recommendation.text);
    if (!theme) continue;
    const words = stems(recommendation.text);
    for (const { line: linePattern, theme: themePattern } of LINE_THEMES) {
      if (!themePattern.test(theme)) continue;
      const line = lines.find(l => linePattern.test(l.title));
      if (!line || rows.some(r => r.recommendationId === recommendation.id && r.moduleId === line.moduleId)) continue;
      const specifics = line.generals.flatMap(g => g.specifics);
      const frequency = new Map<string, number>();
      for (const sp of specifics) for (const w of stems(`${sp.label} ${sp.indicator ?? ""}`)) frequency.set(w, (frequency.get(w) ?? 0) + 1);
      // No cuentan las palabras del nombre de la línea, del tema ni las que comparten la mayoría de sus objetivos.
      const lineWords = new Set([...stems(`${line.title} ${theme}`),
        ...[...frequency].filter(([, n]) => specifics.length > 2 && n > specifics.length / 2).map(([w]) => w)]);
      const lineAssets = support.get(line.moduleId) ?? [];
      const scored = specifics.map(sp => {
        const own = stems(`${sp.label} ${sp.indicator ?? ""}`, lineWords);
        const fromRecommendation = [...own].filter(w => words.has(w)).length;
        const byAssets = lineAssets.filter(a => [...own].some(w => stems(`${a.descripcion} ${a.tematicas.join(" ")} ${a.poblacionDestinataria.join(" ")}`).has(w)));
        return { code: sp.code, fromRecommendation, assets: byAssets.map(a => a.nombre), equity: EQUITY_PATTERN.test(`${sp.label} ${sp.indicator ?? ""}`) };
      });
      const total = (x: typeof scored[number]) => x.fromRecommendation + Math.min(x.assets.length, 2);
      const chosen = scored.filter(x => total(x) >= 1).sort((a, b) => total(b) - total(a)).slice(0, 3);
      if (!chosen.some(x => x.equity)) {
        const equity = scored.filter(x => x.equity).sort((a, b) => total(b) - total(a))[0];
        if (equity) chosen.push(equity);
      }
      rows.push({ recommendationId: recommendation.id, moduleId: line.moduleId, specificCodes: chosen.map(x => x.code) });
      for (const x of chosen) reasons[`${recommendation.id}|${x.code}`] = [
        ...(x.fromRecommendation ? [`recomendación ${recommendation.id}`] : []),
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
      const axis = recommendation.text.match(EQUITY_PATTERN)?.[0];
      if (!axis || !recommendationTheme(recommendation.text)) continue;
      if (rows.some(r => r.recommendationId === recommendation.id && r.moduleId === equityLine.moduleId)) continue;
      const codes = equitySpecifics.map(sp => sp.code);
      rows.push({ recommendationId: recommendation.id, moduleId: equityLine.moduleId, specificCodes: codes });
      for (const code of codes) reasons[`${recommendation.id}|${code}`] = [`perspectiva de equidad: la recomendación nombra «${axis.toLowerCase()}»`];
    }
  }
  const equityGaps = [...new Set(rows.map(r => r.moduleId))].filter(id => id !== equityLine?.moduleId && !lines.find(l => l.moduleId === id)!
    .generals.some(g => g.specifics.some(sp => EQUITY_PATTERN.test(`${sp.label} ${sp.indicator ?? ""}`))))
    .map(id => lines.find(l => l.moduleId === id)!.title);
  const named = new Set(rows.map(r => r.moduleId));
  const assetOnlyLines = [...support].filter(([id]) => !named.has(id))
    .map(([moduleId, list]) => ({ moduleId, title: lines.find(l => l.moduleId === moduleId)?.title ?? moduleId, assets: list.map(a => a.nombre) }));
  return { rows, reasons, assetOnlyLines, equityGaps };
}

export function proposeCorrespondenceRows(
  recommendations: readonly { id: string; text: string }[],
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
