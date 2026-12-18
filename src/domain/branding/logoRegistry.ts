export type LogoKind = "institutional" | "territorial" | "program" | "compas";
export type LogoAuthorization = "PENDIENTE" | "CONFIRMADA";

export interface LogoEntry {
  id: string;
  label: string;
  owner: string;
  kind: LogoKind;
  file: string;
  /** Altura de referencia de la cenefa completa; web y REDCap comparten la escala. */
  coverHeight: number;
  source: string;
  usageScope: string[];
  authorization: LogoAuthorization;
  /** Confirmación de incorporación por el autor de COMPÁS, no licencia del titular. */
  authorizationEvidence: string;
}

// Autorización: el autor confirma (2026-10-20, en chat) que los cinco logos de la caja de logos del
// COMPÁS histórico se muestran en la portada. Los ficheros son los del histórico, de baja resolución
// (RELAS 204 px; Distrito, WebP de 4 KB): provisionales hasta disponer de los originales oficiales.
// 2026-12-16: el autor solicita incorporar la ESCA 2026–2030 a la identidad visual común.
// Su imagen procede directamente del PDF oficial, sin redibujado ni modificación de colores.
// La titularidad de RASSELH figura "por confirmar" en `owner`: no verificada.
// Orden: gobierno (institutional) → territorio → programas
const LEGACY_AUTHORIZATION = "2026-10-20 · Confirmación del autor de COMPÁS en conversación.";
const SHARED_BAND_SCOPE = ["portada", "header", "process-presentation", "municipal-choice", "redcap"];

export const LOGO_REGISTRY: LogoEntry[] = [
  {
    id: "consejeria",
    // Denominación vigente desde el Decreto del Presidente 9/2026, de 9 de julio. Imagen compuesta el 18/12/2026
    // con la marca genérica del logo anterior y Noto Sans Medium, según el Manual de Identidad Corporativa.
    label: "Consejería de Presidencia, Sanidad y Emergencias",
    owner: "Junta de Andalucía",
    kind: "institutional",
    file: "junta-andalucia-consejeria.jpg",
    coverHeight: 82,
    source: "LOGO_CONSEJERIA_B64_893c8626be.jpg",
    usageScope: ["report-header", ...SHARED_BAND_SCOPE],
    authorization: "CONFIRMADA",
    authorizationEvidence: LEGACY_AUTHORIZATION,
  },
  {
    id: "distrito-sanitario",
    label: "Distrito de Atención Primaria Granada-Metropolitano",
    owner: "Servicio Andaluz de Salud",
    kind: "territorial",
    file: "distrito-sanitario.webp",
    coverHeight: 100,
    source: "LOGO_DISTRITO_B64_05a80171aa.webp",
    usageScope: ["report-header", ...SHARED_BAND_SCOPE],
    authorization: "CONFIRMADA",
    authorizationEvidence: LEGACY_AUTHORIZATION,
  },
  {
    id: "relas",
    label: "RELAS — Red Local de Acción en Salud",
    owner: "Junta de Andalucía / Servicio Andaluz de Salud",
    kind: "program",
    file: "relas.jpeg",
    coverHeight: 83,
    source: "LOGO_RELAS_B64_1db3b20da3.jpg",
    usageScope: [...SHARED_BAND_SCOPE],
    authorization: "CONFIRMADA",
    authorizationEvidence: LEGACY_AUTHORIZATION,
  },
  {
    id: "esca",
    label: "ESCA — Estrategia de Salud Comunitaria de Andalucía 2026–2030",
    owner: "Junta de Andalucía / Servicio Andaluz de Salud",
    kind: "program",
    file: "esca-2026-2030.png",
    coverHeight: 96,
    source: "https://www.juntadeandalucia.es/sites/default/files/2026-03/Estrategia%20de%20Salud%20Comunitaria%20de%20Andalucia%202026-2030-ESCA.pdf#page=1 · objeto de imagen 11581 con máscara original, 907 × 915 px",
    usageScope: [...SHARED_BAND_SCOPE],
    authorization: "CONFIRMADA",
    authorizationEvidence: "2026-12-16 · El autor solicita la incorporación del logo ESCA a la cenefa de identidad visual de COMPÁS.",
  },
  {
    id: "violencia-genero",
    label: "Centros Comprometidos contra la Violencia de Género",
    owner: "Junta de Andalucía",
    kind: "program",
    file: "centro-comprometido-violencia-genero.gif",
    coverHeight: 48,
    source: "LOGO_VIOLENCIA_B64_c6e2eb1685.gif",
    usageScope: [...SHARED_BAND_SCOPE],
    authorization: "CONFIRMADA",
    authorizationEvidence: LEGACY_AUTHORIZATION,
  },
  {
    id: "rasselh",
    label: "RASSELH — Red Andaluza de Servicios Sanitarios y Espacios Libres de Humo",
    owner: "por confirmar",
    kind: "program",
    file: "rasselh.jpg",
    coverHeight: 50,
    source: "LOGO_RASSELH_B64_376e15d364.jpg",
    usageScope: [...SHARED_BAND_SCOPE],
    authorization: "CONFIRMADA",
    authorizationEvidence: LEGACY_AUTHORIZATION,
  },
];

/** Cenefa institucional única: portada, espacios de trabajo, presentaciones y «<Municipio> elige», también en REDCap. */
export const COVER_LOGO_IDS = ["consejeria", "distrito-sanitario", "relas", "esca", "violencia-genero", "rasselh"];

/** Solo los logos con autorización confirmada (publicables). */
export function getPublishableLogos(): LogoEntry[] {
  return LOGO_REGISTRY.filter((l) => l.authorization === "CONFIRMADA");
}

/** Todos los logos, para uso interno y administración. */
export function getAllLogos(): LogoEntry[] {
  return LOGO_REGISTRY;
}
