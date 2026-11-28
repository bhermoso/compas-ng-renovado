/**
 * Periodo del Perfil sin repetir la revisión y la fecha que ya figuran en su título
 * («… · revisión 0.10.0 · 24/11/2026» y «Revisión 0.10.0 · 24/11/2026; población 2025…»).
 * Solo se quita ese prefijo cuando coincide con el título; el resto se conserva literal.
 */
export function profilePeriodLabel(title: string, period: string | undefined): string {
  const value = (period ?? "").trim();
  const match = /^revisión\s+([\d.]+)\s*·\s*(\d{2}\/\d{2}\/\d{4})\s*;?\s*/i.exec(value);
  if (!match) return value;
  const t = title.toLowerCase();
  return t.includes(`revisión ${match[1]}`) && t.includes(match[2]) ? value.slice(match[0].length) : value;
}
