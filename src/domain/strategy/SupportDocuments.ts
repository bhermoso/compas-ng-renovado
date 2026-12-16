/**
 * Repositorio común de documentación de apoyo.
 *
 * Documentos de referencia (estrategias y planes) que sostienen la procedencia de
 * los objetivos e indicadores del catálogo del Plan de Acción. Es común a cualquier
 * expediente. `location` indica si el original se conserva en COMPÁS (ruta del PDF
 * incluido en la compilación) o solo se cita por su dirección pública.
 *
 * Las citas de cada elemento del catálogo (CatalogElementProvenance) se contrastaron
 * el 10/11/2026 con estos documentos: con el PDF cuando COMPÁS lo conserva y con la
 * versión pública en los demás casos.
 *
 * Nota: `StrategicFrameworkRegistry` (motor de traducción estratégica) no reproduce
 * con fidelidad las líneas de EPVSA, ESCA ni del Plan de mayores; su corrección está
 * pendiente de decisión. Este repositorio no depende de él.
 */

export type SupportDocumentLocation =
  | { kind: "compas"; path: string }
  | { kind: "url"; url: string };

export interface SupportDocument {
  id: string;
  shortName: string;
  title: string;
  issuer: string;
  period: string;
  location: SupportDocumentLocation;
  note?: string;
}

export const SUPPORT_DOCUMENTS: readonly SupportDocument[] = Object.freeze([
  {
    id: "epvsa",
    shortName: "EPVSA",
    title: "Estrategia de Promoción de una Vida Saludable en Andalucía · Líneas, objetivos e indicadores",
    issuer: "Consejería de Salud y Consumo, Junta de Andalucía",
    period: "Versión de 02/04/2024",
    location: { kind: "compas", path: "docs/source-material/strategic-frameworks/08_Lineas_EPVSA_02abril24.pdf" },
  },
  {
    id: "epvsa-indicadores",
    shortName: "EPVSA · indicadores",
    title: "Estrategia de Promoción de una Vida Saludable en Andalucía · Indicadores",
    issuer: "Consejería de Salud y Consumo, Junta de Andalucía",
    period: "Versión de 02/04/2024",
    location: { kind: "compas", path: "docs/source-material/strategic-frameworks/INDICADORES_EstrategiaVidaSaludable_02abril2024.pdf" },
    note: "PDF oficial de la Junta de Andalucía. Incluye el programa P04 de identificación y dinamización de activos para la salud.",
  },
  {
    id: "epvsa-p01",
    shortName: "EPVSA · P01 RELAS",
    title: "Promoción de hábitos saludables y redes de apoyo comunitario a través de RELAS",
    issuer: "Consejería de Salud y Consumo, Junta de Andalucía",
    period: "Versión de 02/04/2024",
    location: { kind: "compas", path: "docs/source-material/strategic-frameworks/P01_RELAS_2abril24.pdf" },
  },
  {
    id: "epvsa-p03",
    shortName: "EPVSA · P03 ámbito sanitario",
    title: "Promoción de hábitos saludables en los centros sanitarios",
    issuer: "Consejería de Salud y Consumo, Junta de Andalucía",
    period: "Versión de 02/04/2024",
    location: { kind: "compas", path: "docs/source-material/strategic-frameworks/P03_Sanitario_2abril2024.pdf" },
  },
  {
    id: "epvsa-p04",
    shortName: "EPVSA · P04 activos para la salud",
    title: "Identificación y dinamización de activos para la salud",
    issuer: "Consejería de Salud y Consumo, Junta de Andalucía",
    period: "Versión de 02/04/2024",
    location: { kind: "compas", path: "docs/source-material/strategic-frameworks/P04_Activo_2abril2024.pdf" },
  },
  {
    id: "epvsa-seguimiento",
    shortName: "EPVSA · seguimiento 2024–2025",
    title: "Informe de seguimiento anual de la Estrategia de Promoción de una Vida Saludable en Andalucía",
    issuer: "Consejería de Salud y Consumo, Junta de Andalucía",
    period: "Abril 2024–abril 2025",
    location: { kind: "compas", path: "docs/source-material/strategic-frameworks/EPVSA-seguimiento-2025-actividad-fisica.pdf" },
    note: "Extracto de las pp. 14 y 16 del original público; en ellas constan las definiciones de los indicadores de actividad física.",
  },
  {
    id: "plan-infancia-andalucia",
    shortName: "Plan de Salud de la Infancia",
    title: "Plan Estratégico de Salud de la Infancia y la Adolescencia de Andalucía 2023–2027",
    issuer: "Consejería de Salud y Consumo, Junta de Andalucía",
    period: "2023–2027 · edición de noviembre de 2023",
    location: { kind: "compas", path: "docs/source-material/strategic-frameworks/Plan Estrategico de Salud de la Infancia y la Adolescencia de Andalucia 2023-2027.pdf" },
    note: "Original descargado el 07/12/2026 de la ficha del plan en el portal de transparencia de la Junta de Andalucía (juntadeandalucia.es/sites/default/files/2024-01/PESIA_version_141223.pdf); SHA-256 04245a6e69d5e81d5c93637d815b6267fa977155a74f4cac87fed83e46ebadb5.",
  },
  {
    id: "orbita",
    shortName: "Programa ÓrbiTA",
    title: "Programa de atención a la enfermedad crónica del tejido adiposo en niños, niñas y adolescentes en los servicios sanitarios",
    issuer: "Consejería de Presidencia, Sanidad y Emergencias, Junta de Andalucía",
    period: "2026",
    location: { kind: "compas", path: "docs/source-material/strategic-frameworks/Programa OrbiTA tejido adiposo infantil 2026.pdf" },
    note: "Original descargado el 07/12/2026 de la sede de la Junta de Andalucía (juntadeandalucia.es/sites/default/files/inline-files/2026/08/tejido_adiposo_infantil-20260806.pdf); SHA-256 e7c1d27a94430a79b55ac13f31e8e4b50a63afb0325bed41c7a4c577826e9cc3.",
  },
  {
    id: "en-plan-bien",
    shortName: "En Plan Bien",
    title: "Plan Estratégico Nacional para la Reducción de la Obesidad Infantil",
    issuer: "Gobierno de España, Alto Comisionado contra la Pobreza Infantil",
    period: "2022–2030",
    location: { kind: "compas", path: "docs/source-material/strategic-frameworks/En-Plan-Bien-marco-de-accion-p43.pdf" },
    note: "Página 43 del plan completo publicado por el Ministerio de Sanidad. El resumen ejecutivo presenta las mismas líneas en la página 29.",
  },
  {
    id: "eas-2023-adultos",
    shortName: "Cuestionario EAS · 16 años o más",
    title: "Cuestionario de la VI Encuesta Andaluza de Salud · población adulta",
    issuer: "Junta de Andalucía y Escuela Andaluza de Salud Pública",
    period: "2022–2023",
    location: { kind: "url", url: "https://easp.es/info/wp-content/uploads/sites/6/Cuestionarios/EAS23/CUESTIONARIO_VI_EAS_ADULTOS_2023.pdf" },
  },
  {
    id: "eas-2023-menores",
    shortName: "Cuestionario EAS · menores",
    title: "Cuestionario de la VI Encuesta Andaluza de Salud · menores de 16 años",
    issuer: "Junta de Andalucía y Escuela Andaluza de Salud Pública",
    period: "2022–2023",
    location: { kind: "url", url: "https://www.juntadeandalucia.es/sites/default/files/2023-04/CUESTIONARIO%20VI%20EAS_MENORES.pdf" },
  },
  {
    id: "ses-sueno-2016",
    shortName: "Sociedad Española de Sueño",
    title: "Sueño saludable: evidencias y guías de actuación. Documento oficial de la Sociedad Española de Sueño",
    issuer: "Sociedad Española de Sueño",
    period: "2016",
    location: { kind: "url", url: "https://www.ses.org.es/docs/rev-neurologia2016.pdf#page=12" },
  },
  {
    id: "esa-2030",
    shortName: "ESA 2030",
    title: "Estrategia de Salud de Andalucía 2030",
    issuer: "Consejería de Sanidad, Presidencia y Emergencias, Junta de Andalucía",
    period: "2026–2030 · aprobada por el Consejo de Gobierno el 11/02/2026",
    location: { kind: "compas", path: "docs/source-material/strategic-frameworks/Estrategia de Salud de Andalucia 2030-ESA.pdf" },
    note: "Cuatro líneas estratégicas, 14 objetivos y 164 acciones (apartado 11). Su línea 2 se dedica a la equidad, la reducción de desigualdades y la participación; la línea 3, a los determinantes e inequidades en salud.",
  },
  {
    id: "esca",
    shortName: "ESCA",
    title: "Estrategia de Salud Comunitaria de Andalucía 2026–2030",
    issuer: "Consejería de Sanidad, Presidencia y Emergencias, Junta de Andalucía",
    period: "2026–2030",
    location: { kind: "compas", path: "docs/source-material/strategic-frameworks/Estrategia de Salud Comunitaria de Andalucia 2026-2030-ESCA.pdf" },
    note: "Cinco líneas estratégicas, 5 objetivos generales, 19 objetivos específicos y 59 líneas de acción.",
  },
  {
    id: "mayores",
    shortName: "Plan de mayores",
    title: "I Plan Estratégico Integral para Personas Mayores en Andalucía 2020–2023",
    issuer: "Consejería de Igualdad, Políticas Sociales y Conciliación, Junta de Andalucía",
    period: "2020–2023 (vigencia cumplida)",
    location: { kind: "compas", path: "docs/source-material/strategic-frameworks/Plan de mayores 2020-23.pdf" },
    note: "Objetivos estratégicos 1.1–5.1, líneas L1–L5 y programas P1_1–P5_2.",
  },
  {
    id: "pesma-a",
    shortName: "PESMA-A",
    title: "I Plan Estratégico de Salud Mental y Adicciones de Andalucía 2026–2029",
    issuer: "Consejería de Sanidad, Presidencia y Emergencias, Junta de Andalucía",
    period: "2026–2029",
    location: { kind: "compas", path: "docs/source-material/strategic-frameworks/PESMAA 2026-2029.pdf" },
    note: "Original descargado el 21/11/2026 de la sede de la Junta de Andalucía (juntadeandalucia.es/sites/default/files/inline-files/2026/05/PESMAA.pdf); SHA-256 ca19fbf2466bdf4ced8630aae698adf2817321d4c68abd0b5b1280e7f477bd86.",
  },
  {
    id: "sns-salud-mental",
    shortName: "Estrategia SNS",
    title: "Estrategia de Salud Mental del Sistema Nacional de Salud 2022–2026",
    issuer: "Ministerio de Sanidad",
    period: "2022–2026",
    location: { kind: "compas", path: "docs/source-material/strategic-frameworks/Estrategia de Salud Mental del SNS 2022-2026.pdf" },
    note: "Original descargado el 30/11/2026 de sanidad.gob.es (areas/calidadAsistencial/estrategias/saludMental/docs/Ministerio_Sanidad_Estrategia_Salud_Mental_SNS_2022_2026.pdf).",
  },
  {
    id: "plan-salud-mental-2025-2027",
    shortName: "Plan de Acción de Salud Mental",
    title: "Plan de Acción de Salud Mental 2025–2027",
    issuer: "Comisionado de Salud Mental, Ministerio de Sanidad",
    period: "2025–2027 · aprobado por el Consejo Interterritorial el 04/04/2025",
    location: { kind: "compas", path: "docs/source-material/strategic-frameworks/Plan de Accion de Salud Mental 2025-2027.pdf" },
    note: "Original descargado el 30/11/2026 de sanidad.gob.es (areas/calidadAsistencial/estrategias/saludMental/docs/Plan_accion_salud_mental_2025_27.pdf).",
  },
  {
    id: "plan-suicidio-2025-2027",
    shortName: "Plan de Prevención del Suicidio",
    title: "Plan de Acción para la Prevención del Suicidio 2025–2027",
    issuer: "Comisionado de Salud Mental, Ministerio de Sanidad",
    period: "2025–2027 · aprobado por el Consejo Interterritorial el 14/02/2025",
    location: { kind: "compas", path: "docs/source-material/strategic-frameworks/Plan de Accion para la Prevencion del Suicidio 2025-2027.pdf" },
    note: "Original descargado el 30/11/2026 de sanidad.gob.es (areas/calidadAsistencial/estrategias/saludMental/docs/Plan_de_accion_para_la_prevencion_del_suicidio_2025_2027.pdf).",
  },
  {
    id: "marco-soledades",
    shortName: "Marco de Soledades",
    title: "Marco Estratégico Estatal de las Soledades 2026–2030",
    issuer: "Ministerio de Derechos Sociales, Consumo y Agenda 2030",
    period: "2026–2030 · aprobado por el Consejo de Ministros el 24/02/2026",
    location: { kind: "compas", path: "docs/source-material/strategic-frameworks/Marco Estrategico Estatal de las Soledades 2026-2030.pdf" },
    note: "Original descargado el 30/11/2026 de dsca.gob.es (sites/default/files/derechos-sociales/Marco_Estrategico_Soledades.pdf).",
  },
  {
    id: "ena-2017-2024",
    shortName: "ENA",
    title: "Estrategia Nacional sobre Adicciones 2017–2024",
    issuer: "Delegación del Gobierno para el Plan Nacional sobre Drogas, Ministerio de Sanidad",
    period: "2017–2024 (vigencia cumplida)",
    location: { kind: "compas", path: "docs/source-material/strategic-frameworks/Estrategia Nacional sobre Adicciones 2017-2024.pdf" },
    note: "Original descargado el 30/11/2026 de pnsd.sanidad.gob.es (pnsd/estrategiaNacional/docs/180209_ESTRATEGIA_N.ADICCIONES_2017-2024__aprobada_CM.pdf). La Estrategia 2027–2034 está en elaboración.",
  },
  {
    id: "ena-2017-2024-evaluacion",
    shortName: "Evaluación de la ENA",
    title: "Evaluación de la Estrategia Nacional sobre Adicciones 2017–2024",
    issuer: "Delegación del Gobierno para el Plan Nacional sobre Drogas, Ministerio de Sanidad",
    period: "2026",
    location: { kind: "compas", path: "docs/source-material/strategic-frameworks/Evaluacion de la Estrategia Nacional sobre Adicciones 2017-2024.pdf" },
    note: "Original descargado el 30/11/2026 de pnsd.sanidad.gob.es (pnsd/estrategiaNacional/docs/2026_Evaluacion_estrategia_nacional_adicciones_2017-2024.pdf).",
  },
]);

const BY_ID = new Map(SUPPORT_DOCUMENTS.map((d) => [d.id, d]));

export function getSupportDocument(id: string): SupportDocument | undefined {
  return BY_ID.get(id);
}

/** Documentos citados en un texto de procedencia, por sus siglas o nombre corto. */
export function supportDocumentIdsCitedIn(source: string): string[] {
  const ids: string[] = [];
  const cite = (id: string, pattern: RegExp) => { if (pattern.test(source) && !ids.includes(id)) ids.push(id); };
  cite("pesma-a", /PESMA-A/);
  cite("epvsa", /EPVSA/);
  cite("epvsa-indicadores", /P04/);
  cite("esca", /ESCA/);
  cite("esa-2030", /ESA ?2030/);
  cite("mayores", /Plan de mayores/);
  cite("sns-salud-mental", /\bSNS\b/);
  cite("ena-2017-2024", /\bENA\b/);
  cite("marco-soledades", /Marco (Estratégico )?Estatal de (las )?Soledades/);
  cite("plan-suicidio-2025-2027", /Prevención del Suicidio 2025/);
  cite("plan-salud-mental-2025-2027", /Plan de Acción de Salud Mental 2025/);
  return ids;
}
