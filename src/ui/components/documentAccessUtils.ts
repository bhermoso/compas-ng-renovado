import enPlanBien from '../../../docs/source-material/strategic-frameworks/En-Plan-Bien-marco-de-accion-p43.pdf?url';
import epvsaIndicators from '../../../docs/source-material/strategic-frameworks/INDICADORES_EstrategiaVidaSaludable_02abril2024.pdf?url';
import epvsaRelas from '../../../docs/source-material/strategic-frameworks/P01_RELAS_2abril24.pdf?url';
import epvsaHealthServices from '../../../docs/source-material/strategic-frameworks/P03_Sanitario_2abril2024.pdf?url';
import epvsaAssets from '../../../docs/source-material/strategic-frameworks/P04_Activo_2abril2024.pdf?url';
import epvsaFollowup from '../../../docs/source-material/strategic-frameworks/EPVSA-seguimiento-2025-actividad-fisica.pdf?url';
import epvsa from '../../../docs/source-material/strategic-frameworks/08_Lineas_EPVSA_02abril24.pdf?url';
import esca from '../../../docs/source-material/strategic-frameworks/Estrategia de Salud Comunitaria de Andalucia 2026-2030-ESCA.pdf?url';
import esa from '../../../docs/source-material/strategic-frameworks/Estrategia de Salud de Andalucia 2030-ESA.pdf?url';
import plizdFv from '../../../docs/source-material/territorial-documentation/PLIZD_FUENTE_VAQUEROS_2024.pdf?url';
import mayores from '../../../docs/source-material/strategic-frameworks/Plan de mayores 2020-23.pdf?url';
import pesmaa from '../../../docs/source-material/strategic-frameworks/PESMAA 2026-2029.pdf?url';
import snsSaludMental from '../../../docs/source-material/strategic-frameworks/Estrategia de Salud Mental del SNS 2022-2026.pdf?url';
import planSuicidio from '../../../docs/source-material/strategic-frameworks/Plan de Accion para la Prevencion del Suicidio 2025-2027.pdf?url';
import planSaludMental from '../../../docs/source-material/strategic-frameworks/Plan de Accion de Salud Mental 2025-2027.pdf?url';
import ena from '../../../docs/source-material/strategic-frameworks/Estrategia Nacional sobre Adicciones 2017-2024.pdf?url';
import enaEvaluacion from '../../../docs/source-material/strategic-frameworks/Evaluacion de la Estrategia Nacional sobre Adicciones 2017-2024.pdf?url';
import planInfancia from '../../../docs/source-material/strategic-frameworks/Plan Estrategico de Salud de la Infancia y la Adolescencia de Andalucia 2023-2027.pdf?url';
import orbita from '../../../docs/source-material/strategic-frameworks/Programa OrbiTA tejido adiposo infantil 2026.pdf?url';
import marcoSoledades from '../../../docs/source-material/strategic-frameworks/Marco Estrategico Estatal de las Soledades 2026-2030.pdf?url';

// Resolve the original paths too: existing municipal workspaces retain them.
export const bundledDocuments: Record<string, string> = {
  'docs/source-material/strategic-frameworks/En-Plan-Bien-marco-de-accion-p43.pdf': enPlanBien,
  'docs/source-material/strategic-frameworks/08_Lineas_EPVSA_02abril24.pdf': epvsa,
  'docs/source-material/strategic-frameworks/INDICADORES_EstrategiaVidaSaludable_02abril2024.pdf': epvsaIndicators,
  'docs/source-material/strategic-frameworks/P01_RELAS_2abril24.pdf': epvsaRelas,
  'docs/source-material/strategic-frameworks/P03_Sanitario_2abril2024.pdf': epvsaHealthServices,
  'docs/source-material/strategic-frameworks/P04_Activo_2abril2024.pdf': epvsaAssets,
  'docs/source-material/strategic-frameworks/EPVSA-seguimiento-2025-actividad-fisica.pdf': epvsaFollowup,
  'docs/source-material/strategic-frameworks/Estrategia de Salud Comunitaria de Andalucia 2026-2030-ESCA.pdf': esca,
  'docs/source-material/strategic-frameworks/Estrategia de Salud de Andalucia 2030-ESA.pdf': esa,
  'docs/source-material/strategic-frameworks/Plan de mayores 2020-23.pdf': mayores,
  'docs/source-material/strategic-frameworks/PESMAA 2026-2029.pdf': pesmaa,
  'docs/source-material/strategic-frameworks/Estrategia de Salud Mental del SNS 2022-2026.pdf': snsSaludMental,
  'docs/source-material/strategic-frameworks/Plan de Accion para la Prevencion del Suicidio 2025-2027.pdf': planSuicidio,
  'docs/source-material/strategic-frameworks/Plan de Accion de Salud Mental 2025-2027.pdf': planSaludMental,
  'docs/source-material/strategic-frameworks/Estrategia Nacional sobre Adicciones 2017-2024.pdf': ena,
  'docs/source-material/strategic-frameworks/Evaluacion de la Estrategia Nacional sobre Adicciones 2017-2024.pdf': enaEvaluacion,
  'docs/source-material/strategic-frameworks/Marco Estrategico Estatal de las Soledades 2026-2030.pdf': marcoSoledades,
  'docs/source-material/strategic-frameworks/Plan Estrategico de Salud de la Infancia y la Adolescencia de Andalucia 2023-2027.pdf': planInfancia,
  'docs/source-material/strategic-frameworks/Programa OrbiTA tejido adiposo infantil 2026.pdf': orbita,
  'docs/source-material/territorial-documentation/PLIZD_FUENTE_VAQUEROS_2024.pdf': plizdFv,
};

export function documentAccessUrl(sourceUrl?: string): string | undefined {
  const value = sourceUrl?.trim();
  if (!value) return undefined;
  if (Object.hasOwn(bundledDocuments, value)) return bundledDocuments[value];
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' || url.protocol === 'http:') return url.href;
  } catch { /* Local references without a bundled file cannot be opened. */ }
  return undefined;
}

export function isPdfDocumentAccess(sourceUrl?: string): boolean {
  const value = sourceUrl?.trim();
  if (!value) return false;
  return /\.pdf(?:$|[?#])/i.test(value) || /\.pdf(?:$|[?#])/i.test(documentAccessUrl(value) ?? "");
}

export function documentDownloadFileName(sourceUrl: string | undefined, fallbackTitle: string): string {
  const sourceName = sourceUrl?.split(/[?#]/)[0].split("/").pop();
  const decoded = (() => {
    try {
      return sourceName ? decodeURIComponent(sourceName) : "";
    } catch {
      return sourceName ?? "";
    }
  })();
  if (decoded.trim()) return decoded;
  const safe = fallbackTitle.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9._ -]+/g, " ").trim();
  return `${safe || "documento"}.pdf`;
}
