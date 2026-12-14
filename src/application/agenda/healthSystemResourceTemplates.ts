import type { ActuationTemplate } from "../../domain/agenda/ActuationTemplate";
import {
  HEALTH_SYSTEM_RESOURCES, LOCALIZA_CHECKED_ON, LOCALIZA_RESOURCE_URL,
  type HealthSystemResource, type LocalizaResourceSheet,
} from "../../domain/agenda/healthSystemResources";

/**
 * Recursos sanitarios de orientación comunitaria (CONTRACT-ACTUATION-TEMPLATES §3 ter). Funciones puras.
 * La actuación-tipo es la ficha de Localiza Salud del municipio: sin ficha en el municipio no se ofrece.
 */

const checkedOn = LOCALIZA_CHECKED_ON.split("-").reverse().join("/");

export function sheetTemplate(resource: HealthSystemResource, sheet: LocalizaResourceSheet): ActuationTemplate {
  return {
    id: `recurso-sanitario:${resource.key}:${sheet.fichaId}`,
    origin: "recurso-sanitario",
    name: sheet.nombre,
    code: `Localiza Salud · ficha ${sheet.fichaId}`,
    program: resource.name,
    sourceLabel: `Localiza Salud, ficha de recurso ${sheet.fichaId} (${sheet.municipio}), ${LOCALIZA_RESOURCE_URL}${sheet.fichaId}, consultada el ${checkedOn}. Texto literal. Respaldo: ${resource.supports.map((s) => s.label).join("; ")}.`,
    description: sheet.descripcion,
    population: [sheet.dirigidoA, sheet.sexo !== "Cualquiera" ? sheet.sexo : "", sheet.condiciones ?? ""].filter(Boolean).join(". "),
    mainTopic: sheet.temas,
    suggestedSetting: "sanitario",
  };
}

export interface HealthResourceOffer {
  resource: HealthSystemResource;
  /** Plantillas de las fichas del municipio; vacío si Localiza Salud no tiene ficha en él. */
  templates: ActuationTemplate[];
}

/** Recursos con las fichas de los municipios indicados (códigos INE del expediente). */
export function healthResourceOffers(ineCodes: readonly string[]): HealthResourceOffer[] {
  const codes = new Set(ineCodes);
  return HEALTH_SYSTEM_RESOURCES.map((resource) => ({
    resource,
    templates: resource.sheets.filter((s) => codes.has(s.ineCode)).map((s) => sheetTemplate(resource, s)),
  }));
}

/**
 * Códigos INE con los que la agenda busca fichas de Localiza Salud: el del expediente, los de la
 * mancomunidad o, si el expediente no registra ninguno, el que usó su última descarga estadística.
 */
export function agendaIneCodes(
  municipality: { ineCode?: string; memberMunicipalities?: readonly { ineCode: string }[] },
  snapshots: readonly { ineCode: string; retrievedAt: string }[] | undefined,
): string[] {
  if (municipality.ineCode) return [municipality.ineCode];
  if (municipality.memberMunicipalities?.length) return municipality.memberMunicipalities.map((m) => m.ineCode);
  const last = [...(snapshots ?? [])].sort((a, b) => b.retrievedAt.localeCompare(a.retrievedAt))[0];
  return last?.ineCode ? [last.ineCode] : [];
}
