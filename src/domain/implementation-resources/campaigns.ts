/** Recursos documentales para diseñar actuaciones, separados del repertorio
 * estratégico de objetivos/indicadores, de los activos locales y de la agenda.
 * Una ficha de campaña no crea una actuación ni acredita su ejecución.
 */
export interface CampaignMaterial {
  id: string;
  title: string;
  fileName: string;
  audience: string;
  /** Solo cuando se ha identificado la dirección original del fichero. */
  url?: string;
}
export interface ImplementationCampaign {
  id: string;
  title: string;
  publishedOn: string;
  publisher: string;
  portal: string;
  portalUrl: string;
  /** Solo se consigna cuando se conoce el enlace de la noticia individual. */
  articleUrl?: string;
  evidenceNote: string;
  themes: readonly string[];
  materials: readonly CampaignMaterial[];
  relatedPrograms?: readonly { title: string; url: string }[];
}

export const IMPLEMENTATION_CAMPAIGNS: readonly ImplementationCampaign[] = [
  {
    id: "epvsa-soledad-2026-12-16",
    title: "Hoy 16 de diciembre se celebra el Día Internacional contra la Soledad no Deseada",
    publishedOn: "2026-12-16",
    publisher: "EPVSA · Junta de Andalucía",
    portal: "Mi Guía de Salud · Bienestar Emocional · Artículos y noticias",
    portalUrl: "https://www.miguiadesalud.es/es",
    articleUrl: "https://www.miguiadesalud.es/es/hoy-16-de-diciembre-se-celebra-el-dia-internacional-contra-la-soledad-no-deseada",
    evidenceNote: "Noticia y enlaces originales comprobados en Mi Guía de Salud el 17/12/2026. Se enlazan los originales publicados; COMPÁS no los modifica ni duplica. Las indicaciones de uso son orientativas.",
    relatedPrograms: [{ title: "Programa de envejecimiento saludable «En buena edad»", url: "https://www.miguiadesalud.es/es/programa-de-envejecimiento-saludable-en-buena-edad" }],
    themes: ["soledad no deseada", "envejecimiento saludable", "bienestar emocional y salud mental"],
    materials: [
      { id: "portada", title: "Infografía de la campaña contra la soledad no deseada", fileName: "1_Portada_1.png", url: "https://www.miguiadesalud.es/sites/default/files/2026-12/1_Portada_1.png", audience: "Ciudadanía · sensibilización" },
      { id: "riesgo", title: "Infografía sobre los riesgos asociados a la soledad no deseada", fileName: "3_Factores de riesgo_1.png", url: "https://www.miguiadesalud.es/sites/default/files/2026-12/3_Factores%20de%20riesgo_1.png", audience: "Ciudadanía y agentes comunitarios" },
      { id: "jovenes", title: "Infografía sobre el impacto de la soledad no deseada en jóvenes", fileName: "4_JÓVENES.png", url: "https://www.miguiadesalud.es/sites/default/files/2026-12/4_J%C3%93VENES.png", audience: "Población joven · recurso complementario para otros grupos de edad; no implica una nueva prioridad de Zagra" },
      { id: "comunitaria", title: "Infografía con recomendaciones referentes al bienestar emocional", fileName: "5_Acción_comunitaria.png", url: "https://www.miguiadesalud.es/sites/default/files/5_Acci%C3%B3n_comunitaria.png", audience: "Ciudadanía y agentes de salud comunitaria" },
      { id: "salud-publica", title: "Infografía con recomendaciones desde la salud pública", fileName: "6_Recomendaciones_2.png", url: "https://www.miguiadesalud.es/sites/default/files/2026-12/6_Recomendaciones_2.png", audience: "Equipos técnicos y agentes locales" },
    ],
  },
];

const normalise = (value: string) => value.trim().toLocaleLowerCase("es");
export function campaignsForTheme(theme: string): readonly ImplementationCampaign[] {
  return IMPLEMENTATION_CAMPAIGNS.filter(campaign =>
    campaign.themes.some(t => normalise(t) === normalise(theme)));
}
