/**
 * Fuentes declaradas de la preselección de líneas y objetivos (decisión del
 * responsable, 12/12/2026; CONTRACT-ACTION-PLAN-CATALOG §19).
 *
 * COMPÁS preselecciona en función del Perfil y de los activos, siempre con la
 * perspectiva de reducción de las desigualdades en salud. El Grupo Motor, o el
 * responsable, acepta o no la preselección.
 *
 * Esta tabla relaciona cada temática de Localiza Salud con las líneas del
 * catálogo a las que puede aportar capacidad. Es declarada y versionada: no se
 * deduce del texto de cada activo. Una temática sin línea no aporta.
 */
import type { MunicipalChoiceLine } from "./municipalChoice";

export const LOCALIZA_LINE_CORRESPONDENCE_VERSION = "1.0.0";

type LineKey = "bienestar" | "habitos" | "envejecimiento" | "adicciones" | "equidad";

const LINE_PATTERN: Record<LineKey, RegExp> = {
  bienestar: /bienestar emocional/i,
  habitos: /h[aá]bitos saludables/i,
  envejecimiento: /envejecimiento/i,
  adicciones: /adicciones/i,
  equidad: /equidad|desigualdades/i,
};

/** Temática de Localiza Salud → líneas del catálogo (declaración del responsable, 12/12/2026). */
export const LOCALIZA_LINE_CORRESPONDENCE: readonly { tematica: RegExp; lines: readonly LineKey[] }[] = [
  { tematica: /^alimentaci[oó]n/i, lines: ["habitos"] },
  { tematica: /^actividad f[ií]sica/i, lines: ["habitos"] },
  { tematica: /^bienestar emocional/i, lines: ["bienestar"] },
  { tematica: /^prevenci[oó]n del suicidio/i, lines: ["bienestar"] },
  { tematica: /^participaci[oó]n y acci[oó]n comunitaria/i, lines: ["bienestar"] },
  { tematica: /^g[eé]nero/i, lines: ["bienestar", "equidad"] },
  { tematica: /^envejecimiento/i, lines: ["envejecimiento"] },
  { tematica: /^personas cuidadoras/i, lines: ["envejecimiento"] },
  { tematica: /^personas en riesgo de exclusi[oó]n/i, lines: ["equidad"] },
  { tematica: /adicci|tabaco|alcohol|drogas/i, lines: ["adicciones"] },
];

/**
 * Perspectiva de reducción de las desigualdades: un objetivo la tiene si
 * nombra la desigualdad, la vulnerabilidad, la exclusión, el género, la
 * brecha, la accesibilidad o los grupos que el Perfil usa como ejes.
 */
export const EQUITY_PATTERN = /desigual|equidad|vulnerab|exclusi|g[eé]nero|brecha|accesib|renta|nivel (educativo|de estudios)|mujeres|ni[ñn]as|origen|migra|discapacidad|pobreza/i;

export interface ProposalAsset {
  nombre: string;
  tematicas: readonly string[];
  descripcion: string;
  poblacionDestinataria: readonly string[];
}

/** Activos validados que aportan a cada línea, según la tabla declarada. */
export function assetsByLine(assets: readonly ProposalAsset[], lines: readonly MunicipalChoiceLine[]): Map<string, ProposalAsset[]> {
  const out = new Map<string, ProposalAsset[]>();
  for (const asset of assets) {
    const keys = new Set(asset.tematicas.flatMap(t => LOCALIZA_LINE_CORRESPONDENCE.filter(c => c.tematica.test(t.trim())).flatMap(c => c.lines)));
    for (const key of keys) {
      const line = lines.find(l => LINE_PATTERN[key].test(l.title));
      if (!line) continue;
      out.set(line.moduleId, [...(out.get(line.moduleId) ?? []), asset]);
    }
  }
  return out;
}
