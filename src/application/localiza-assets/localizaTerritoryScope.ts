import type { MunicipalityIdentity } from "../../domain/municipality/MunicipalityContext";

export interface LocalizaTerritoryMember { name: string; ineCode: string }
export interface LocalizaTerritoryScope {
  schema: "compas-localiza-territorio/v1";
  expediente: { id: string; name: string };
  autonomousCommunity: "Andalucía";
  province: string;
  members: LocalizaTerritoryMember[];
  filters: { identification: "all"; resourceType: "all" };
}

/** El ámbito del expediente decide qué municipios se consultan. No convierte
 * una mancomunidad o un barrio en un municipio ficticio. Los códigos INE
 * identifican el ámbito de COMPÁS, no se presuponen IDs internos de Localiza. */
export function localizaTerritoryScope(identity: MunicipalityIdentity): LocalizaTerritoryScope {
  if (!identity.id.trim() || !identity.name.trim() || !identity.province.trim())
    throw new Error("Falta identificar el ámbito territorial del expediente.");
  if (identity.autonomousCommunity !== "Andalucía")
    throw new Error("El circuito territorial está definido para Andalucía.");
  const isMancomunidad = identity.territorialType === "mancomunidad" || (!identity.territorialType && !!identity.memberMunicipalities?.length);
  const members = isMancomunidad
    ? [...(identity.memberMunicipalities ?? [])]
    : !identity.territorialType || identity.territorialType === "municipio"
      ? [{name: identity.name, ineCode: identity.ineCode ?? ""}]
      : [];
  if (!isMancomunidad && identity.memberMunicipalities?.length) throw new Error("La composición del expediente contradice su tipo territorial.");
  if (!members.length || members.some(m => !m.name.trim() || !/^\d{5}$/.test(m.ineCode)))
    throw new Error("Falta definir la relación de municipios y sus códigos INE. No se amplía el ámbito automáticamente.");
  if (new Set(members.map(m => m.ineCode)).size !== members.length)
    throw new Error("La relación territorial contiene municipios duplicados.");
  return {
    schema: "compas-localiza-territorio/v1",
    expediente: {id: identity.id, name: identity.name},
    autonomousCommunity: identity.autonomousCommunity,
    province: identity.province,
    members,
    filters: {identification: "all", resourceType: "all"},
  };
}
