/**
 * Composición del Distrito Sanitario Granada Metropolitano y situación RELAS de cada ámbito.
 * Fuente: «Informe Semestral RELAS 2026», hoja «DISTRITO SANITARIO GRANADA METR», entregada por el
 * responsable el 18/12/2026. Códigos INE del catálogo provincial (granadaMunicipalities.ts).
 * Decisiones del responsable (18/12/2026):
 * - La mancomunidad de Alhama de Granada reúne 8 municipios; Fornes es municipio (INE 18077).
 * - Ventas de Zafarraya (ELA de Alhama de Granada) y El Turro (ELA de Cacín) son entidades locales
 *   autónomas: no son municipios ni ámbitos propios; su estadística es la de su municipio.
 * - Todos los ámbitos se muestran en la portada de COMPÁS.
 * Los núcleos de El Pinar y Villamena constan en la hoja. La situación RELAS se reproduce como consta en
 * la hoja: no se deduce ni se actualiza desde COMPÁS.
 */
export interface RelasStatus {
  /** 1 en la columna «RELAS/NO RELAS». */
  relas: boolean;
  phase?: string;
  localHealthPlan?: boolean;
  plans?: number;
  active?: boolean;
  inactiveSince?: string;
  note?: string;
}
export interface DistrictMunicipality {
  id: string;
  name: string;
  ineCode: string;
  nucleos?: readonly string[];
  status: RelasStatus;
}
export interface DistrictMancomunidadMember {
  name: string;
  ineCode: string;
  /** Entidades locales autónomas del municipio. */
  localEntities?: readonly string[];
  status: RelasStatus;
}

export const GRANADA_METROPOLITANO_DISTRICT = "Distrito Sanitario Granada Metropolitano";
export const DISTRICT_SOURCE = "Informe Semestral RELAS 2026 (diciembre) · Distrito Sanitario Granada Metropolitano";

export const ALHAMA_MANCOMUNIDAD = {
  id: "alhama-de-granada",
  name: "Alhama de Granada",
  members: [
      { name: "Alhama de Granada", ineCode: "18013", localEntities: ["Ventas de Zafarraya"], status: { relas: true, phase: "Inicial", localHealthPlan: false, plans: 0, active: true } },
      { name: "Arenas del Rey", ineCode: "18020", status: { relas: true, phase: "Inicial", localHealthPlan: false, plans: 0, active: true } },
      { name: "Cacín", ineCode: "18034", localEntities: ["El Turro"], status: { relas: true, phase: "Inicial", localHealthPlan: false, plans: 0, active: true } },
      { name: "Fornes", ineCode: "18077", status: { relas: true, phase: "Inicial", localHealthPlan: false, plans: 0, active: true } },
      { name: "Játar", ineCode: "18106", status: { relas: true, phase: "Inicial", localHealthPlan: false, plans: 0, active: true } },
      { name: "Jayena", ineCode: "18107", status: { relas: true, phase: "Inicial", localHealthPlan: false, plans: 0, active: true } },
      { name: "Santa Cruz del Comercio", ineCode: "18174", status: { relas: true, phase: "Inicial", localHealthPlan: false, plans: 0, active: true } },
      { name: "Zafarraya", ineCode: "18192", status: { relas: true, phase: "Inicial", localHealthPlan: false, plans: 0, active: true } },
  ] as readonly DistrictMancomunidadMember[],
};

/** Municipios del Distrito fuera de la mancomunidad, en el orden de la hoja. */
export const GRANADA_METROPOLITANO_MUNICIPALITIES: readonly DistrictMunicipality[] = [
  { id: "agron", name: "Agrón", ineCode: "18001", status: { relas: false } },
  { id: "albolote", name: "Albolote", ineCode: "18003", status: { relas: false } },
  { id: "albunuelas", name: "Albuñuelas", ineCode: "18007", status: { relas: false } },
  { id: "alfacar", name: "Alfacar", ineCode: "18011", status: { relas: true, phase: "Plan de Acción", localHealthPlan: true, plans: 2, active: true } },
  { id: "algarinejo", name: "Algarinejo", ineCode: "18012", status: { relas: false } },
  { id: "alhendin", name: "Alhendín", ineCode: "18014", status: { relas: false } },
  { id: "armilla", name: "Armilla", ineCode: "18021", status: { relas: true, phase: "Inicial", localHealthPlan: true, plans: 1, active: true } },
  { id: "atarfe", name: "Atarfe", ineCode: "18022", status: { relas: true, phase: "Plan de Acción", localHealthPlan: false, plans: 0, active: true } },
  { id: "benalua-de-las-villas", name: "Benalúa de las Villas", ineCode: "18028", status: { relas: false } },
  { id: "cajar", name: "Cájar", ineCode: "18036", status: { relas: false } },
  { id: "calicasas", name: "Calicasas", ineCode: "18037", status: { relas: false } },
  { id: "campotejar", name: "Campotéjar", ineCode: "18038", status: { relas: true, phase: "Inicial", localHealthPlan: false, plans: 0, active: false, inactiveSince: "2022-05-05" } },
  { id: "cenes-de-la-vega", name: "Cenes de la Vega", ineCode: "18047", status: { relas: true, phase: "Aprobación Política", localHealthPlan: false, plans: 0, active: false, inactiveSince: "2022-05-05" } },
  { id: "chauchina", name: "Chauchina", ineCode: "18059", status: { relas: true, phase: "Inicial", localHealthPlan: false, plans: 0, active: false, inactiveSince: "2022-05-05" } },
  { id: "chimeneas", name: "Chimeneas", ineCode: "18061", status: { relas: false } },
  { id: "churriana", name: "Churriana de la Vega", ineCode: "18062", status: { relas: true } },
  { id: "cijuela", name: "Cijuela", ineCode: "18048", status: { relas: false } },
  { id: "colomera", name: "Colomera", ineCode: "18051", status: { relas: true, phase: "Perfil Local Salud", localHealthPlan: false, plans: 0, active: false, inactiveSince: "2022-05-05" } },
  { id: "cullar-vega", name: "Cúllar Vega", ineCode: "18057", status: { relas: true, phase: "Perfil Local Salud", localHealthPlan: false, plans: 0, active: true } },
  { id: "dehesas-viejas", name: "Dehesas Viejas", ineCode: "18065", status: { relas: false } },
  { id: "deifontes", name: "Deifontes", ineCode: "18066", status: { relas: false } },
  { id: "dilar", name: "Dílar", ineCode: "18068", status: { relas: false } },
  { id: "domingo-perez-de-granada", name: "Domingo Pérez de Granada", ineCode: "18915", status: { relas: false } },
  { id: "dudar", name: "Dúdar", ineCode: "18070", status: { relas: false } },
  { id: "durcal", name: "Dúrcal", ineCode: "18071", status: { relas: false } },
  { id: "escuzar", name: "Escúzar", ineCode: "18072", status: { relas: false } },
  { id: "fuente-vaqueros", name: "Fuente Vaqueros", ineCode: "18079", status: { relas: true, phase: "Perfil Local Salud", localHealthPlan: false, plans: 0, active: true } },
  { id: "las-gabias", name: "Las Gabias", ineCode: "18905", status: { relas: true, phase: "Plan de Acción", localHealthPlan: false, plans: 0, active: false, inactiveSince: "2022-05-09" } },
  { id: "gobernador", name: "Gobernador", ineCode: "18083", status: { relas: false } },
  { id: "gojar", name: "Gójar", ineCode: "18084", status: { relas: false } },
  { id: "granada", name: "Granada", ineCode: "18087", status: { relas: true, phase: "Plan de Acción", localHealthPlan: false, plans: 0, active: true } },
  { id: "guadahortuna", name: "Guadahortuna", ineCode: "18088", status: { relas: false } },
  { id: "guejar-sierra", name: "Güéjar Sierra", ineCode: "18094", status: { relas: false } },
  { id: "guevejar", name: "Güevéjar", ineCode: "18095", status: { relas: false } },
  { id: "huetor-tajar", name: "Huétor Tájar", ineCode: "18100", status: { relas: true, phase: "Implantación", localHealthPlan: true, plans: 1, active: true } },
  { id: "huetor-vega", name: "Huétor Vega", ineCode: "18101", status: { relas: false } },
  { id: "illora", name: "Íllora", ineCode: "18102", status: { relas: false } },
  { id: "iznalloz", name: "Iznalloz", ineCode: "18105", status: { relas: false } },
  { id: "lachar", name: "Láchar", ineCode: "18115", status: { relas: false } },
  { id: "lecrin", name: "Lecrín", ineCode: "18119", status: { relas: false } },
  { id: "loja", name: "Loja", ineCode: "18122", status: { relas: true, phase: "Perfil Local Salud", localHealthPlan: true, plans: 1, active: true } },
  { id: "la-malaha", name: "La Malahá", ineCode: "18126", status: { relas: false } },
  { id: "maracena", name: "Maracena", ineCode: "18127", status: { relas: false } },
  { id: "moclin", name: "Moclín", ineCode: "18132", status: { relas: false } },
  { id: "monachil", name: "Monachil", ineCode: "18134", status: { relas: true, phase: "Inicial", localHealthPlan: false, plans: 0, active: false, inactiveSince: "2022-05-09" } },
  { id: "montefrio", name: "Montefrío", ineCode: "18135", status: { relas: true, phase: "Evaluación", localHealthPlan: true, plans: 2, active: true } },
  { id: "montejicar", name: "Montejícar", ineCode: "18136", status: { relas: false } },
  { id: "montillana", name: "Montillana", ineCode: "18137", status: { relas: false } },
  { id: "moraleda-de-zafayona", name: "Moraleda de Zafayona", ineCode: "18138", status: { relas: true, phase: "Implantación", localHealthPlan: true, plans: 1, active: false, inactiveSince: "2020-06-30" } },
  { id: "niguelas", name: "Nigüelas", ineCode: "18143", status: { relas: false } },
  { id: "nivar", name: "Nívar", ineCode: "18144", status: { relas: false } },
  { id: "ogijares", name: "Ogíjares", ineCode: "18145", status: { relas: true, phase: "Plan de Acción", localHealthPlan: false, plans: 0, active: false, inactiveSince: "2025-01-01" } },
  { id: "villa-de-otura", name: "Villa de Otura", ineCode: "18149", status: { relas: false } },
  { id: "padul", name: "Padul", ineCode: "18150", status: { relas: true, phase: "Plan de Acción", localHealthPlan: false, plans: 1, active: true } },
  { id: "peligros", name: "Peligros", ineCode: "18153", status: { relas: false } },
  { id: "el-pinar", name: "El Pinar", ineCode: "18910", nucleos: ["Pinos del Valle", "Ízbor"], status: { relas: false } },
  { id: "pinos-genil", name: "Pinos Genil", ineCode: "18157", status: { relas: false } },
  { id: "pinos-puente", name: "Pinos Puente", ineCode: "18158", status: { relas: true, phase: "Implantación", localHealthPlan: true, plans: 1, active: false, inactiveSince: "2017-02-13", note: "Consultada la documentación disponible su grupo motor se reunió por última vez el 17/11/2022" } },
  { id: "pinar", name: "Píñar", ineCode: "18159", status: { relas: false } },
  { id: "pulianas", name: "Pulianas", ineCode: "18165", status: { relas: false } },
  { id: "quentar", name: "Quéntar", ineCode: "18168", status: { relas: false } },
  { id: "salar", name: "Salar", ineCode: "18171", status: { relas: true, phase: "Perfil Local Salud", localHealthPlan: false, plans: 0, active: false, inactiveSince: "2022-05-13" } },
  { id: "santa-fe", name: "Santa Fe", ineCode: "18175", status: { relas: true, phase: "Implantación", localHealthPlan: true, plans: 1, active: false, inactiveSince: "2017-03-09" } },
  { id: "torre-cardela", name: "Torre-Cardela", ineCode: "18178", status: { relas: false } },
  { id: "ventas-de-huelma", name: "Ventas de Huelma", ineCode: "18185", status: { relas: false } },
  { id: "villanueva-mesia", name: "Villanueva Mesía", ineCode: "18188", status: { relas: true, phase: "Plan de Acción", localHealthPlan: false, plans: 0, active: false, inactiveSince: "2022-05-09" } },
  { id: "viznar", name: "Víznar", ineCode: "18189", status: { relas: false } },
  { id: "la-zubia", name: "La Zubia", ineCode: "18193", status: { relas: true, phase: "Implantación", localHealthPlan: true, plans: 1, active: true } },
  { id: "el-valle", name: "El Valle", ineCode: "18902", status: { relas: false } },
  { id: "villamena", name: "Villamena", ineCode: "18908", nucleos: ["Cónchar", "Cozvíjar"], status: { relas: false } },
  { id: "vegas-del-genil", name: "Vegas del Genil", ineCode: "18911", status: { relas: false } },
  { id: "zagra", name: "Zagra", ineCode: "18913", status: { relas: true, phase: "Plan de Acción", localHealthPlan: false, plans: 0, active: true } },
  { id: "valderrubio", name: "Valderrubio", ineCode: "18914", status: { relas: true, phase: "Implantación", localHealthPlan: false, plans: 1, active: false, inactiveSince: "2022-05-09" } },
];
