/**
 * Catálogo de indicadores territoriales de determinantes sociales y desigualdad
 * (CONTRACT-TERRITORIAL-STATISTICS §4; desarrolla el dominio «determinantes
 * sociales» y el eje de desigualdad del Art. 17 quater del contrato metodológico).
 *
 * Cada ficha fija qué serie de qué tabla o consulta se descarga, a qué escalas y
 * con qué comparadores. Los identificadores de tabla y las denominaciones de serie
 * se comprobaron contra las API públicas del INE (wstempus) y del IECA (BADEA) el
 * 2026-11-17. Una ficha nueva o modificada exige nueva versión del catálogo.
 */
import type { TerritorialLevel, TerritorialProvider } from "../../domain/territorial-statistics/TerritorialStatistics";

export const TERRITORIAL_CATALOG_VERSION = "2026-12-14";

export const ANDALUSIAN_PROVINCES = ["04", "11", "14", "18", "21", "23", "29", "41"] as const;
export type AndalusianProvince = (typeof ANDALUSIAN_PROVINCES)[number];

export type IneTableKey =
  | "adrh-renta"
  | "adrh-fuentes"
  | "adrh-umbrales"
  | "adrh-gini"
  | "adrh-demograficos"
  | "censo-nacionalidad"
  | "censo-nacimiento"
  | "censo-estudios"
  | "censo-actividad";

export interface IneTableSpec {
  key: IneTableKey;
  product: string;
  title: string;
  /** Tabla por provincia: municipios, distritos y secciones censales de la provincia. */
  byProvince: Record<AndalusianProvince, number>;
  /** Tabla nacional con ámbitos superiores, si publica comparadores. */
  comparatorTable?: number;
  /** Ámbitos superiores que publica la tabla de comparación. */
  comparatorLevels: TerritorialLevel[];
  /** La tabla por provincia incluye el valor de la propia provincia. */
  provinceInTable: boolean;
}

const ADRH = "Atlas de Distribución de Renta de los Hogares (INE)";
const CENSO = "Censo anual de población (INE)";

export const INE_TABLES: Record<IneTableKey, IneTableSpec> = {
  "adrh-renta": {
    key: "adrh-renta", product: ADRH, title: "Indicadores de renta media y mediana",
    byProvince: { "04": 30842, "11": 30944, "14": 30980, "18": 31025, "21": 31043, "23": 31061, "29": 31106, "41": 31205 },
    comparatorTable: 53689, comparatorLevels: ["provincia", "andalucia", "espana"], provinceInTable: false,
  },
  "adrh-fuentes": {
    key: "adrh-fuentes", product: ADRH, title: "Distribución por fuente de ingresos",
    byProvince: { "04": 30843, "11": 30945, "14": 30981, "18": 31026, "21": 31044, "23": 31062, "29": 31107, "41": 31206 },
    comparatorTable: 53687, comparatorLevels: ["provincia", "andalucia", "espana"], provinceInTable: false,
  },
  "adrh-umbrales": {
    key: "adrh-umbrales", product: ADRH, title: "Porcentaje de población con ingresos por unidad de consumo por debajo o por encima de determinados umbrales relativos, por sexo",
    byProvince: { "04": 30847, "11": 30949, "14": 30985, "18": 31030, "21": 31048, "23": 31066, "29": 31111, "41": 31210 },
    comparatorTable: 53694, comparatorLevels: ["provincia", "andalucia", "espana"], provinceInTable: false,
  },
  "adrh-gini": {
    key: "adrh-gini", product: ADRH, title: "Índice de Gini y distribución de la renta P80/P20",
    byProvince: { "04": 37680, "11": 37689, "14": 37693, "18": 37698, "21": 37700, "23": 37702, "29": 37706, "41": 37716 },
    comparatorTable: 53688, comparatorLevels: ["provincia", "andalucia", "espana"], provinceInTable: false,
  },
  "adrh-demograficos": {
    key: "adrh-demograficos", product: ADRH, title: "Indicadores demográficos",
    byProvince: { "04": 30850, "11": 30952, "14": 30988, "18": 31033, "21": 31051, "23": 31069, "29": 31114, "41": 31213 },
    comparatorTable: 53776, comparatorLevels: ["provincia", "andalucia", "espana"], provinceInTable: false,
  },
  "censo-nacionalidad": {
    key: "censo-nacionalidad", product: CENSO, title: "Población por sexo, edad y nacionalidad",
    byProvince: { "04": 69106, "11": 69142, "14": 69158, "18": 69178, "21": 69186, "23": 69194, "29": 69214, "41": 69258 },
    comparatorLevels: ["provincia"], provinceInTable: true,
  },
  "censo-nacimiento": {
    key: "censo-nacimiento", product: CENSO, title: "Población por sexo, edad y lugar de nacimiento",
    byProvince: { "04": 69107, "11": 69143, "14": 69159, "18": 69179, "21": 69187, "23": 69195, "29": 69215, "41": 69259 },
    comparatorLevels: ["provincia"], provinceInTable: true,
  },
  "censo-estudios": {
    key: "censo-estudios", product: CENSO, title: "Población de 15 y más años por nivel de formación alcanzado",
    byProvince: { "04": 66637, "11": 66685, "14": 66701, "18": 66721, "21": 66729, "23": 66737, "29": 66757, "41": 66801 },
    comparatorLevels: ["provincia"], provinceInTable: true,
  },
  "censo-actividad": {
    key: "censo-actividad", product: CENSO, title: "Población de 16 y más años por relación con la actividad",
    byProvince: { "04": 66639, "11": 66687, "14": 66703, "18": 66723, "21": 66731, "23": 66739, "29": 66759, "41": 66803 },
    comparatorLevels: ["provincia"], provinceInTable: true,
  },
};

/** Bloques del marco de determinantes sociales (Art. 4 quater), uno por página de datos. */
export type IndicatorDomain = "contexto-poblacion" | "ejes-desigualdad" | "condiciones-vida" | "servicios";

export interface IneSeriesSource { kind: "ine"; table: IneTableKey; series: string }
export interface IneRatioSource { kind: "ine-ratio"; table: IneTableKey; numerator: string; denominator: string }
export interface BadeaSource {
  kind: "badea";
  consulta: number;
  /** Posición de la medida en `measures` de la consulta. */
  measure: number;
  /** Filtro por posición de dimensión (1 = primera tras el territorio) y código completo unido por «.». */
  filters: Record<number, string>;
  /** Dimensiones que, en los comparadores, toman el código de la fila municipal (p. ej. grado de urbanización). */
  matchDimensions?: number[];
}

export interface IndicatorFicha {
  id: string;
  domain: IndicatorDomain;
  title: string;
  definition: string;
  unit: string;
  provider: TerritorialProvider;
  periodicity: string;
  scales: TerritorialLevel[];
  /** Ámbitos superiores con los que se compara. Un recuento (personas, centros) no se compara: depende del tamaño del ámbito. */
  comparators: TerritorialLevel[];
  /** Ninguna de estas fuentes publica intervalos ni significación: sin colores (Art. 17 quater, 3). */
  publishesIntervals: false;
  cautions: string[];
  source: IneSeriesSource | IneRatioSource | BadeaSource;
  /** Expresión para reconocer el indicador entre los resultados de un Perfil vigente. */
  profileMatch: string;
  /**
   * Referencia supramunicipal: la fuente no publica el municipio (SIDEMA). Se recogen la provincia,
   * Andalucía y España para situar al municipio, sin compararlo con ellas (14/12/2026).
   */
  reference?: true;
}

const CAUTION_RENTA = "Eje de renta, no índice de privación múltiple (Art. 17 quater, 4).";
const CAUTION_SECCION = "El dato de sección es agregado; no se atribuye a calles, viviendas ni personas.";
const CAUTION_REGISTRO = "Registro administrativo: cuenta personas registradas, no la situación declarada en encuesta.";
const CAUTION_CENSO_AND = "La tabla municipal del censo no publica el valor de Andalucía; el comparador se omite.";
const CAUTION_SIDEMA = "La fuente no publica el municipio: es una referencia de la provincia, Andalucía y España, no un comparador del municipio.";
const CAUTION_RECUENTO_MNP = "Recuento anual de hechos vitales de personas residentes; en municipios pequeños varía mucho de un año a otro.";
const CAUTION_DERIVADO = "Porcentaje calculado por COMPÁS a partir de dos recuentos publicados por la fuente; se conservan ambos.";

const ine = (table: IneTableKey, series: string): IneSeriesSource => ({ kind: "ine", table, series });
const ratio = (table: IneTableKey, numerator: string, denominator: string): IneRatioSource => ({ kind: "ine-ratio", table, numerator, denominator });
const ADRH_SCALES: TerritorialLevel[] = ["municipio", "distrito-censal", "seccion"];
const ADRH_CMP: TerritorialLevel[] = ["provincia", "andalucia", "espana"];
const CENSO_SCALES: TerritorialLevel[] = ["municipio", "distrito-censal", "seccion"];

export const TERRITORIAL_INDICATORS: IndicatorFicha[] = [
  // ── IECA · SIMA: movimiento natural de la población y estructura (14/12/2026) ──
  { id: "ieca-nacimientos", domain: "contexto-poblacion", title: "Nacimientos",
    definition: "Nacidos vivos de madre residente en el municipio en el año (Movimiento Natural de la Población).",
    unit: "nacimientos", provider: "IECA", periodicity: "Anual", scales: ["municipio"], comparators: [],
    publishesIntervals: false, cautions: [CAUTION_RECUENTO_MNP],
    source: { kind: "badea", consulta: 22084, measure: 0, filters: { 1: "00" } }, profileMatch: "^nacimientos$|nacidos vivos" },
  { id: "ieca-defunciones", domain: "contexto-poblacion", title: "Defunciones",
    definition: "Defunciones de personas residentes en el municipio en el año (Movimiento Natural de la Población).",
    unit: "defunciones", provider: "IECA", periodicity: "Anual", scales: ["municipio"], comparators: [],
    publishesIntervals: false, cautions: [CAUTION_RECUENTO_MNP],
    source: { kind: "badea", consulta: 22084, measure: 1, filters: { 1: "00" } }, profileMatch: "^defunciones$" },
  { id: "ieca-crecimiento-vegetativo", domain: "contexto-poblacion", title: "Crecimiento vegetativo",
    definition: "Nacimientos menos defunciones de personas residentes en el municipio en el año.",
    unit: "personas", provider: "IECA", periodicity: "Anual", scales: ["municipio"], comparators: [],
    publishesIntervals: false, cautions: [CAUTION_RECUENTO_MNP],
    source: { kind: "badea", consulta: 22084, measure: 2, filters: { 1: "00" } }, profileMatch: "crecimiento vegetativo|saldo vegetativo" },
  { id: "ieca-indice-envejecimiento", domain: "contexto-poblacion", title: "Índice de envejecimiento",
    definition: "Población de 65 y más años por cada cien personas menores de 16 años (Padrón).",
    unit: "por cada 100", provider: "IECA", periodicity: "Anual", scales: ["municipio"], comparators: [],
    publishesIntervals: false, cautions: ["La consulta municipal no publica la provincia ni Andalucía: sin comparadores."],
    source: { kind: "badea", consulta: 51744, measure: 0, filters: {} }, profileMatch: "índice de envejecimiento" },
  { id: "ieca-indice-dependencia", domain: "contexto-poblacion", title: "Índice de dependencia",
    definition: "Población menor de 16 años y de 65 y más años por cada cien personas de 16 a 64 años (Padrón).",
    unit: "por cada 100", provider: "IECA", periodicity: "Anual", scales: ["municipio"], comparators: [],
    publishesIntervals: false, cautions: ["La consulta municipal no publica la provincia ni Andalucía: sin comparadores."],
    source: { kind: "badea", consulta: 51752, measure: 0, filters: { 1: "00.Índice de dependencia global" } }, profileMatch: "índice de dependencia" },
  // ── IECA · SIDEMA: referencia de la provincia, Andalucía y España (14/12/2026) ──
  { id: "sidema-esperanza-vida-nacer", domain: "contexto-poblacion", title: "Esperanza de vida al nacer",
    definition: "Años que vivirían de media las personas nacidas en el año si se mantuviera la mortalidad por edad observada.",
    unit: "años", provider: "IECA", periodicity: "Anual", scales: [], comparators: ["provincia", "andalucia", "espana"],
    publishesIntervals: false, cautions: [CAUTION_SIDEMA], reference: true,
    source: { kind: "badea", consulta: 28892, measure: 0, filters: { 2: "P1_00" } }, profileMatch: "esperanza de vida al nacer" },
  { id: "sidema-esperanza-vida-nacer-mujeres", domain: "contexto-poblacion", title: "Esperanza de vida al nacer (mujeres)",
    definition: "Esperanza de vida al nacer de las mujeres.",
    unit: "años", provider: "IECA", periodicity: "Anual", scales: [], comparators: ["provincia", "andalucia", "espana"],
    publishesIntervals: false, cautions: [CAUTION_SIDEMA], reference: true,
    source: { kind: "badea", consulta: 28892, measure: 0, filters: { 2: "06" } }, profileMatch: "esperanza de vida.*mujeres" },
  { id: "sidema-esperanza-vida-nacer-hombres", domain: "contexto-poblacion", title: "Esperanza de vida al nacer (hombres)",
    definition: "Esperanza de vida al nacer de los hombres.",
    unit: "años", provider: "IECA", periodicity: "Anual", scales: [], comparators: ["provincia", "andalucia", "espana"],
    publishesIntervals: false, cautions: [CAUTION_SIDEMA], reference: true,
    source: { kind: "badea", consulta: 28892, measure: 0, filters: { 2: "01" } }, profileMatch: "esperanza de vida.*hombres" },
  { id: "sidema-esperanza-vida-65", domain: "contexto-poblacion", title: "Esperanza de vida a los 65 años",
    definition: "Años que vivirían de media, a partir de los 65, las personas que cumplen esa edad si se mantuviera la mortalidad observada.",
    unit: "años", provider: "IECA", periodicity: "Anual", scales: [], comparators: ["provincia", "andalucia"],
    publishesIntervals: false, cautions: [CAUTION_SIDEMA], reference: true,
    source: { kind: "badea", consulta: 28909, measure: 0, filters: { 2: "P1_00" } }, profileMatch: "esperanza de vida a los 65" },
  { id: "sidema-mortalidad-infantil", domain: "contexto-poblacion", title: "Tasa de mortalidad infantil",
    definition: "Defunciones de menores de un año por cada mil nacidos vivos.",
    unit: "por cada 1.000", provider: "IECA", periodicity: "Anual", scales: [], comparators: ["provincia", "andalucia"],
    publishesIntervals: false, cautions: [CAUTION_SIDEMA], reference: true,
    source: { kind: "badea", consulta: 105188, measure: 0, filters: {} }, profileMatch: "mortalidad infantil" },
  { id: "sidema-natalidad", domain: "contexto-poblacion", title: "Tasa bruta de natalidad",
    definition: "Nacimientos por cada mil habitantes.",
    unit: "por cada 1.000", provider: "IECA", periodicity: "Anual", scales: [], comparators: ["provincia", "andalucia", "espana"],
    publishesIntervals: false, cautions: [CAUTION_SIDEMA], reference: true,
    source: { kind: "badea", consulta: 52457, measure: 0, filters: {} }, profileMatch: "tasa bruta de natalidad" },
  // ── Renta (ADRH) ──────────────────────────────────────────────────────────
  { id: "adrh-renta-neta-persona", domain: "ejes-desigualdad", title: "Renta neta media por persona",
    definition: "Renta neta total de los hogares dividida por el número de personas residentes.",
    unit: "euros", provider: "INE", periodicity: "Anual (año de ingresos t, publicado en t+2)", scales: ADRH_SCALES, comparators: ADRH_CMP,
    publishesIntervals: false, cautions: [CAUTION_RENTA, CAUTION_SECCION],
    source: ine("adrh-renta", "Dato base. Renta neta media por persona."), profileMatch: "renta neta media por persona" },
  { id: "adrh-renta-neta-hogar", domain: "ejes-desigualdad", title: "Renta neta media por hogar",
    definition: "Renta neta total de los hogares dividida por el número de hogares.",
    unit: "euros", provider: "INE", periodicity: "Anual", scales: ADRH_SCALES, comparators: ADRH_CMP,
    publishesIntervals: false, cautions: [CAUTION_RENTA, CAUTION_SECCION],
    source: ine("adrh-renta", "Dato base. Renta neta media por hogar."), profileMatch: "renta neta media por hogar" },
  { id: "adrh-renta-mediana-uc", domain: "ejes-desigualdad", title: "Mediana de la renta por unidad de consumo",
    definition: "Mediana de la renta neta por unidad de consumo (escala OCDE modificada). La fuente la publica redondeada.",
    unit: "euros", provider: "INE", periodicity: "Anual", scales: ADRH_SCALES, comparators: ADRH_CMP,
    publishesIntervals: false, cautions: [CAUTION_RENTA, "La mediana se publica redondeada: coincidencias entre ámbitos no implican igualdad exacta."],
    source: ine("adrh-renta", "Dato base. Mediana de la renta por unidad de consumo."), profileMatch: "mediana de la renta" },
  { id: "adrh-bajo-60-mediana", domain: "ejes-desigualdad", title: "Población con ingresos por unidad de consumo por debajo del 60 % de la mediana",
    definition: "Porcentaje de población cuyos ingresos por unidad de consumo no alcanzan el 60 % de la mediana de referencia de la fuente.",
    unit: "%", provider: "INE", periodicity: "Anual", scales: ADRH_SCALES, comparators: ADRH_CMP,
    publishesIntervals: false, cautions: [CAUTION_RENTA, "La mediana de referencia es la que fija la fuente, no la del municipio."],
    source: ine("adrh-umbrales", "Total. Población con ingresos por unidad de consumo por debajo 60% de la mediana. Dato base."), profileMatch: "60 ?% de la mediana|riesgo de pobreza" },
  { id: "adrh-bajo-60-mediana-mujeres", domain: "ejes-desigualdad", title: "Mujeres con ingresos por unidad de consumo por debajo del 60 % de la mediana",
    definition: "Porcentaje de mujeres cuyos ingresos por unidad de consumo no alcanzan el 60 % de la mediana de referencia.",
    unit: "%", provider: "INE", periodicity: "Anual", scales: ADRH_SCALES, comparators: ADRH_CMP,
    publishesIntervals: false, cautions: [CAUTION_RENTA],
    source: ine("adrh-umbrales", "Mujeres. Población con ingresos por unidad de consumo por debajo 60% de la mediana. Dato base."), profileMatch: "mujeres.*60 ?%" },
  { id: "adrh-bajo-60-mediana-hombres", domain: "ejes-desigualdad", title: "Hombres con ingresos por unidad de consumo por debajo del 60 % de la mediana",
    definition: "Porcentaje de hombres cuyos ingresos por unidad de consumo no alcanzan el 60 % de la mediana de referencia.",
    unit: "%", provider: "INE", periodicity: "Anual", scales: ADRH_SCALES, comparators: ADRH_CMP,
    publishesIntervals: false, cautions: [CAUTION_RENTA],
    source: ine("adrh-umbrales", "Hombres. Población con ingresos por unidad de consumo por debajo 60% de la mediana. Dato base."), profileMatch: "hombres.*60 ?%" },
  { id: "adrh-gini", domain: "ejes-desigualdad", title: "Índice de Gini",
    definition: "Concentración de la renta por unidad de consumo entre la población (0 = igualdad; 100 = máxima concentración).",
    unit: "índice", provider: "INE", periodicity: "Anual", scales: ADRH_SCALES, comparators: ADRH_CMP,
    publishesIntervals: false, cautions: [CAUTION_RENTA],
    source: ine("adrh-gini", "Dato base. Índice de Gini."), profileMatch: "gini" },
  { id: "adrh-p80-p20", domain: "ejes-desigualdad", title: "Distribución de la renta P80/P20",
    definition: "Cociente entre los percentiles 80 y 20 de la renta por unidad de consumo.",
    unit: "ratio", provider: "INE", periodicity: "Anual", scales: ADRH_SCALES, comparators: ADRH_CMP,
    publishesIntervals: false, cautions: [CAUTION_RENTA],
    source: ine("adrh-gini", "Dato base. Distribución de la renta P80/P20."), profileMatch: "p80" },
  { id: "adrh-fuente-salario", domain: "condiciones-vida", title: "Peso del salario en la renta",
    definition: "Porcentaje de la renta bruta procedente de salarios.",
    unit: "%", provider: "INE", periodicity: "Anual", scales: ADRH_SCALES, comparators: ADRH_CMP,
    publishesIntervals: false, cautions: [CAUTION_SECCION],
    source: ine("adrh-fuentes", "Porcentaje. Fuente de ingreso: salario."), profileMatch: "fuente de ingreso.*salario|ingresos.*salari" },
  { id: "adrh-fuente-pensiones", domain: "condiciones-vida", title: "Peso de las pensiones en la renta",
    definition: "Porcentaje de la renta bruta procedente de pensiones.",
    unit: "%", provider: "INE", periodicity: "Anual", scales: ADRH_SCALES, comparators: ADRH_CMP,
    publishesIntervals: false, cautions: [CAUTION_SECCION],
    source: ine("adrh-fuentes", "Porcentaje. Fuente de ingreso: pensiones."), profileMatch: "fuente de ingreso.*pensiones" },
  { id: "adrh-fuente-desempleo", domain: "condiciones-vida", title: "Peso de las prestaciones por desempleo en la renta",
    definition: "Porcentaje de la renta bruta procedente de prestaciones por desempleo.",
    unit: "%", provider: "INE", periodicity: "Anual", scales: ADRH_SCALES, comparators: ADRH_CMP,
    publishesIntervals: false, cautions: [CAUTION_SECCION],
    source: ine("adrh-fuentes", "Porcentaje. Fuente de ingreso: prestaciones por desempleo."), profileMatch: "prestaciones por desempleo" },
  { id: "adrh-fuente-otras-prestaciones", domain: "condiciones-vida", title: "Peso de otras prestaciones en la renta",
    definition: "Porcentaje de la renta bruta procedente de otras prestaciones sociales.",
    unit: "%", provider: "INE", periodicity: "Anual", scales: ADRH_SCALES, comparators: ADRH_CMP,
    publishesIntervals: false, cautions: [CAUTION_SECCION],
    source: ine("adrh-fuentes", "Porcentaje. Fuente de ingreso: otras prestaciones."), profileMatch: "otras prestaciones" },
  // ── Estructura demográfica y hogares (ADRH) ───────────────────────────────
  { id: "adrh-poblacion", domain: "contexto-poblacion", title: "Población (ADRH)",
    definition: "Población de referencia del Atlas para el año de la renta.",
    unit: "personas", provider: "INE", periodicity: "Anual", scales: ADRH_SCALES, comparators: [],
    publishesIntervals: false, cautions: ["Población de referencia del Atlas; puede diferir del Padrón y del Censo del mismo año."],
    source: ine("adrh-demograficos", "Población. Dato base."), profileMatch: "^población(?: total)? (?:\\(ADRH\\)|del Atlas(?: de Distribución de Renta de los Hogares)?)$" },
  { id: "adrh-edad-media", domain: "contexto-poblacion", title: "Edad media de la población",
    definition: "Edad media de la población residente.", unit: "años", provider: "INE", periodicity: "Anual",
    scales: ADRH_SCALES, comparators: ADRH_CMP, publishesIntervals: false, cautions: [],
    source: ine("adrh-demograficos", "Edad media de la población. Dato base."), profileMatch: "edad media" },
  { id: "adrh-pob-65", domain: "contexto-poblacion", title: "Población de 65 y más años",
    definition: "Porcentaje de población de 65 y más años.", unit: "%", provider: "INE", periodicity: "Anual",
    scales: ADRH_SCALES, comparators: ADRH_CMP, publishesIntervals: false, cautions: [],
    source: ine("adrh-demograficos", "Porcentaje de población de 65 y más años. Dato base."), profileMatch: "65 (y|o) más" },
  { id: "adrh-pob-menor-18", domain: "contexto-poblacion", title: "Población menor de 18 años",
    definition: "Porcentaje de población menor de 18 años.", unit: "%", provider: "INE", periodicity: "Anual",
    scales: ADRH_SCALES, comparators: ADRH_CMP, publishesIntervals: false, cautions: [],
    source: ine("adrh-demograficos", "Porcentaje de población menor de 18 años. Dato base."), profileMatch: "menor(es)? de 18" },
  { id: "adrh-hogares-unipersonales", domain: "condiciones-vida", title: "Hogares unipersonales",
    definition: "Porcentaje de hogares formados por una sola persona.", unit: "%", provider: "INE", periodicity: "Anual",
    scales: ADRH_SCALES, comparators: ADRH_CMP, publishesIntervals: false, cautions: [],
    source: ine("adrh-demograficos", "Porcentaje de hogares unipersonales. Dato base."), profileMatch: "unipersonal" },
  { id: "adrh-tamano-hogar", domain: "contexto-poblacion", title: "Tamaño medio del hogar",
    definition: "Número medio de personas por hogar.", unit: "personas", provider: "INE", periodicity: "Anual",
    scales: ADRH_SCALES, comparators: ADRH_CMP, publishesIntervals: false, cautions: [],
    source: ine("adrh-demograficos", "Tamaño medio del hogar. Dato base."), profileMatch: "tamaño medio del hogar" },
  // ── Censo anual: origen, estudios y actividad ─────────────────────────────
  { id: "censo-extranjera", domain: "contexto-poblacion", title: "Población de nacionalidad extranjera",
    definition: "Porcentaje de residentes con nacionalidad extranjera sobre la población total.",
    unit: "%", provider: "INE", periodicity: "Anual (1 de enero)", scales: CENSO_SCALES, comparators: ["provincia"],
    publishesIntervals: false, cautions: [CAUTION_DERIVADO, CAUTION_CENSO_AND],
    source: ratio("censo-nacionalidad", "Total. Todas las edades. Extranjera. Dato base.", "Total. Total. Todas las edades. Dato base."), profileMatch: "nacionalidad extranjera|población extranjera" },
  { id: "censo-nacida-extranjero", domain: "contexto-poblacion", title: "Población nacida en el extranjero",
    definition: "Porcentaje de residentes nacidos fuera de España sobre la población total.",
    unit: "%", provider: "INE", periodicity: "Anual (1 de enero)", scales: CENSO_SCALES, comparators: ["provincia"],
    publishesIntervals: false, cautions: [CAUTION_DERIVADO, CAUTION_CENSO_AND],
    source: ratio("censo-nacimiento", "Total. Todas las edades. Extranjero. Dato base.", "Total. Total. Todas las edades. Dato base."), profileMatch: "nacida en el extranjero|nacidos? en el extranjero" },
  { id: "censo-estudios-superiores", domain: "ejes-desigualdad", title: "Población de 15 y más años con educación superior",
    definition: "Porcentaje de la población de 15 y más años cuyo nivel de formación alcanzado es la educación superior.",
    unit: "%", provider: "INE", periodicity: "Anual", scales: CENSO_SCALES, comparators: ["provincia"],
    publishesIntervals: false, cautions: [CAUTION_DERIVADO, CAUTION_CENSO_AND],
    source: ratio("censo-estudios", "15 y más años. Educación superior. Total. Total. Dato base.", "15 y más años. Total. Total. Total. Dato base."), profileMatch: "estudios superiores|educación superior" },
  { id: "censo-estudios-primaria", domain: "ejes-desigualdad", title: "Población de 15 y más años con educación primaria o inferior",
    definition: "Porcentaje de la población de 15 y más años cuyo nivel de formación alcanzado es la educación primaria o inferior.",
    unit: "%", provider: "INE", periodicity: "Anual", scales: CENSO_SCALES, comparators: ["provincia"],
    publishesIntervals: false, cautions: [CAUTION_DERIVADO, CAUTION_CENSO_AND],
    source: ratio("censo-estudios", "15 y más años. Educación primaria e inferior. Total. Total. Dato base.", "15 y más años. Total. Total. Total. Dato base."), profileMatch: "primaria (e|o) inferior|sin estudios" },
  { id: "censo-parados", domain: "condiciones-vida", title: "Población de 16 y más años en paro",
    definition: "Porcentaje de personas paradas sobre la población de 16 y más años (no es la tasa de paro sobre población activa).",
    unit: "%", provider: "INE", periodicity: "Anual", scales: CENSO_SCALES, comparators: ["provincia"],
    publishesIntervals: false, cautions: [CAUTION_DERIVADO, CAUTION_CENSO_AND, "Denominador: población de 16 y más años, no población activa."],
    source: ratio("censo-actividad", "16 y más años. Parado/a. Total. Total. Dato base.", "16 y más años. Total. Total. Total. Dato base."), profileMatch: "parad[oa]s? (de|sobre) (la )?población de 16" },
  { id: "censo-ocupados", domain: "ejes-desigualdad", title: "Población de 16 y más años ocupada",
    definition: "Porcentaje de personas ocupadas sobre la población de 16 y más años.",
    unit: "%", provider: "INE", periodicity: "Anual", scales: CENSO_SCALES, comparators: ["provincia"],
    publishesIntervals: false, cautions: [CAUTION_DERIVADO, CAUTION_CENSO_AND],
    source: ratio("censo-actividad", "16 y más años. Ocupado/a. Total. Total. Dato base.", "16 y más años. Total. Total. Total. Dato base."), profileMatch: "^(?:población de 16 y más años ocupada|(?:porcentaje de |tasa de ocupación de )?personas ocupadas(?: \\(16 o más años\\))?)$" },
  // ── IECA · BADEA: empleo, pensiones, renta fiscal y hogares ───────────────
  { id: "ieca-tasa-desempleo-registrado", domain: "condiciones-vida", title: "Tasa municipal de desempleo registrado",
    definition: "Demandantes de empleo no ocupados por cada cien personas con actividad registrada, según el cálculo del IECA.",
    unit: "%", provider: "IECA", periodicity: "Anual", scales: ["municipio"], comparators: ["provincia", "andalucia"],
    publishesIntervals: false, cautions: [CAUTION_REGISTRO, "Los comparadores provincial y andaluz se publican por grado de urbanización: se usa el del propio municipio."],
    source: { kind: "badea", consulta: 120971, measure: 0, filters: { 2: "P1_00" }, matchDimensions: [1] }, profileMatch: "desempleo registrado|tasa (municipal )?de (paro|desempleo)" },
  { id: "ieca-tasa-desempleo-registrado-mujeres", domain: "condiciones-vida", title: "Tasa municipal de desempleo registrado (mujeres)",
    definition: "Demandantes de empleo no ocupadas por cada cien mujeres con actividad registrada.",
    unit: "%", provider: "IECA", periodicity: "Anual", scales: ["municipio"], comparators: ["provincia", "andalucia"],
    publishesIntervals: false, cautions: [CAUTION_REGISTRO],
    source: { kind: "badea", consulta: 120971, measure: 0, filters: { 2: "06" }, matchDimensions: [1] }, profileMatch: "desempleo.*mujeres|mujeres.*desempleo" },
  { id: "ieca-tasa-desempleo-registrado-hombres", domain: "condiciones-vida", title: "Tasa municipal de desempleo registrado (hombres)",
    definition: "Demandantes de empleo no ocupados por cada cien hombres con actividad registrada.",
    unit: "%", provider: "IECA", periodicity: "Anual", scales: ["municipio"], comparators: ["provincia", "andalucia"],
    publishesIntervals: false, cautions: [CAUTION_REGISTRO],
    source: { kind: "badea", consulta: 120971, measure: 0, filters: { 2: "01" }, matchDimensions: [1] }, profileMatch: "desempleo.*hombres|hombres.*desempleo" },
  { id: "ieca-paro-registrado", domain: "condiciones-vida", title: "Paro registrado",
    definition: "Demandantes de empleo parados registrados (media anual).",
    unit: "personas", provider: "IECA", periodicity: "Anual", scales: ["municipio"], comparators: [],
    publishesIntervals: false, cautions: [CAUTION_REGISTRO],
    source: { kind: "badea", consulta: 37015, measure: 0, filters: { 1: "00" } }, profileMatch: "paro registrado" },
  { id: "ieca-afiliaciones-residencia", domain: "condiciones-vida", title: "Afiliaciones a la Seguridad Social por lugar de residencia",
    definition: "Afiliaciones de personas residentes en el municipio, todos los regímenes.",
    unit: "afiliaciones", provider: "IECA", periodicity: "Anual", scales: ["municipio"], comparators: [],
    publishesIntervals: false, cautions: ["Cuenta afiliaciones, no personas: una persona puede tener más de una."],
    source: { kind: "badea", consulta: 49483, measure: 0, filters: { 1: "00", 2: "00" } }, profileMatch: "afiliaci" },
  { id: "ieca-pensionistas-contributivos", domain: "condiciones-vida", title: "Pensionistas de pensiones contributivas",
    definition: "Número de personas pensionistas de la Seguridad Social con pensión contributiva.",
    unit: "personas", provider: "IECA", periodicity: "Anual", scales: ["municipio"], comparators: [],
    publishesIntervals: false, cautions: [],
    source: { kind: "badea", consulta: 46121, measure: 0, filters: { 1: "00", 2: "00" } }, profileMatch: "pensionistas" },
  { id: "ieca-pension-media", domain: "condiciones-vida", title: "Pensión contributiva media",
    definition: "Importe medio mensual de la pensión contributiva.",
    unit: "euros/mes", provider: "IECA", periodicity: "Anual", scales: ["municipio"], comparators: ["provincia", "andalucia"],
    publishesIntervals: false, cautions: [],
    source: { kind: "badea", consulta: 46121, measure: 1, filters: { 1: "00", 2: "00" } }, profileMatch: "pensión media" },
  { id: "ieca-renta-disponible-media", domain: "ejes-desigualdad", title: "Renta disponible media por declaración (IRPF)",
    definition: "Renta disponible media de las declaraciones de IRPF, según la AEAT, en municipios de más de 1.000 habitantes.",
    unit: "euros", provider: "IECA", periodicity: "Anual", scales: ["municipio"], comparators: ["provincia", "andalucia"],
    publishesIntervals: false, cautions: ["Unidad: declaración tributaria, no hogar ni persona. No es comparable con el Atlas de Renta."],
    source: { kind: "badea", consulta: 105037, measure: 3, filters: {} }, profileMatch: "renta disponible" },
  { id: "ieca-grado-urbanizacion", domain: "contexto-poblacion", title: "Grado de urbanización",
    definition: "Clasificación del municipio según la tipología de celdas de población (metodología europea DEGURBA).",
    unit: "categoría", provider: "IECA", periodicity: "Anual", scales: ["municipio"], comparators: [],
    publishesIntervals: false, cautions: ["Clasificación, no medida de salud ni de privación."],
    source: { kind: "badea", consulta: 19824, measure: 0, filters: {} }, profileMatch: "grado de urbanizaci" },
  // ── Desagregación por sexo, paro de larga duración, vivienda y servicios (v1.2.0) ──
  { id: "ieca-paro-registrado-mujeres", domain: "condiciones-vida", title: "Paro registrado (mujeres)",
    definition: "Mujeres demandantes de empleo paradas registradas (media anual).",
    unit: "personas", provider: "IECA", periodicity: "Anual", scales: ["municipio"], comparators: [],
    publishesIntervals: false, cautions: [CAUTION_REGISTRO],
    source: { kind: "badea", consulta: 37015, measure: 0, filters: { 1: "00.06" } }, profileMatch: "paro registrado \\(mujeres\\)|mujeres en paro registrado" },
  { id: "ieca-paro-registrado-hombres", domain: "condiciones-vida", title: "Paro registrado (hombres)",
    definition: "Hombres demandantes de empleo parados registrados (media anual).",
    unit: "personas", provider: "IECA", periodicity: "Anual", scales: ["municipio"], comparators: [],
    publishesIntervals: false, cautions: [CAUTION_REGISTRO],
    source: { kind: "badea", consulta: 37015, measure: 0, filters: { 1: "00.01" } }, profileMatch: "paro registrado.*hombres" },
  { id: "ieca-paro-larga-duracion", domain: "condiciones-vida", title: "Paro registrado de más de un año",
    definition: "Porcentaje de las personas paradas registradas que llevan más de un año inscritas como demandantes.",
    unit: "%", provider: "IECA", periodicity: "Anual", scales: ["municipio"], comparators: ["provincia", "andalucia"],
    publishesIntervals: false, cautions: [CAUTION_REGISTRO, "El denominador es el paro registrado, no la población."],
    source: { kind: "badea", consulta: 117866, measure: 0, filters: { 1: "00.4" } }, profileMatch: "paro (registrado )?de larga duraci" },
  { id: "ieca-pension-media-mujeres", domain: "condiciones-vida", title: "Pensión contributiva media (mujeres)",
    definition: "Importe medio mensual de la pensión contributiva de las mujeres pensionistas.",
    unit: "euros/mes", provider: "IECA", periodicity: "Anual", scales: ["municipio"], comparators: ["provincia", "andalucia"],
    publishesIntervals: false, cautions: [],
    source: { kind: "badea", consulta: 46121, measure: 1, filters: { 1: "00", 2: "00.06" } }, profileMatch: "pensión media.*mujeres" },
  { id: "ieca-pension-media-hombres", domain: "condiciones-vida", title: "Pensión contributiva media (hombres)",
    definition: "Importe medio mensual de la pensión contributiva de los hombres pensionistas.",
    unit: "euros/mes", provider: "IECA", periodicity: "Anual", scales: ["municipio"], comparators: ["provincia", "andalucia"],
    publishesIntervals: false, cautions: [],
    source: { kind: "badea", consulta: 46121, measure: 1, filters: { 1: "00", 2: "00.01" } }, profileMatch: "pensión media.*hombres" },
  { id: "ieca-viviendas-no-principales", domain: "condiciones-vida", title: "Viviendas familiares no principales",
    definition: "Viviendas familiares convencionales que no son residencia habitual (secundarias o vacías), según el Censo de 2021.",
    unit: "viviendas", provider: "IECA", periodicity: "Censal (2021)", scales: ["municipio"], comparators: [],
    publishesIntervals: false, cautions: ["Dato censal de 2021; no se actualiza cada año."],
    source: { kind: "badea", consulta: 108129, measure: 0, filters: { 1: "00.3" } }, profileMatch: "viviendas? no principal|viviendas? vac" },
  { id: "ieca-centros-atencion-primaria", domain: "servicios", title: "Centros de atención primaria",
    definition: "Centros de salud, consultorios locales y consultorios auxiliares situados en el municipio.",
    unit: "centros", provider: "IECA", periodicity: "Anual", scales: ["municipio"], comparators: [],
    publishesIntervals: false, cautions: ["Cuenta centros, no profesionales ni horas de atención."],
    source: { kind: "badea", consulta: 40161, measure: 0, filters: { 1: "00" } }, profileMatch: "centros? de (atención primaria|salud)" },
  { id: "ieca-centros-servicios-sociales", domain: "servicios", title: "Centros de servicios sociales",
    definition: "Centros de servicios sociales situados en el municipio, de todos los sectores de población.",
    unit: "centros", provider: "IECA", periodicity: "Anual", scales: ["municipio"], comparators: [],
    publishesIntervals: false, cautions: ["Cuenta centros, no plazas ni personas atendidas."],
    source: { kind: "badea", consulta: 58270, measure: 0, filters: { 1: "00" } }, profileMatch: "servicios sociales" },
  // ── IECA · BADEA por sección censal ───────────────────────────────────────
  { id: "ieca-seccion-tasa-desempleo", domain: "condiciones-vida", title: "Tasa de desempleo registrado por sección",
    definition: "Personas registradas como desempleadas por cada cien personas de 16 a 64 años, por sección censal.",
    unit: "%", provider: "IECA", periodicity: "Anual", scales: ["seccion"], comparators: [],
    publishesIntervals: false, cautions: [CAUTION_REGISTRO, CAUTION_SECCION],
    source: { kind: "badea", consulta: 119350, measure: 2, filters: {} }, profileMatch: "desempleo.*secci" },
  { id: "ieca-seccion-desempleo-larga", domain: "condiciones-vida", title: "Tasa de desempleo registrado de larga duración por sección",
    definition: "Personas registradas como desempleadas durante más de un año por cada cien personas de 16 a 64 años, por sección censal.",
    unit: "%", provider: "IECA", periodicity: "Anual", scales: ["seccion"], comparators: [],
    publishesIntervals: false, cautions: [CAUTION_REGISTRO, CAUTION_SECCION],
    source: { kind: "badea", consulta: 119350, measure: 3, filters: {} }, profileMatch: "larga duración" },
  { id: "ieca-seccion-indice-soledad", domain: "condiciones-vida", title: "Índice de soledad por sección",
    definition: "Indicador del IECA sobre personas mayores que viven solas, por sección censal (definición en las notas de la fuente).",
    unit: "%", provider: "IECA", periodicity: "Anual", scales: ["seccion"], comparators: [],
    publishesIntervals: false, cautions: [CAUTION_SECCION],
    source: { kind: "badea", consulta: 119351, measure: 1, filters: {} }, profileMatch: "soledad" },
  { id: "ieca-seccion-pension-mediana", domain: "condiciones-vida", title: "Mediana del importe bruto de las pensiones contributivas por sección",
    definition: "Mediana del importe bruto mensual de las pensiones contributivas, por sección censal.",
    unit: "euros", provider: "IECA", periodicity: "Anual", scales: ["seccion"], comparators: [],
    publishesIntervals: false, cautions: [CAUTION_SECCION],
    source: { kind: "badea", consulta: 119349, measure: 3, filters: {} }, profileMatch: "mediana.*pensi" },
  { id: "ieca-seccion-alquiler-colectiva", domain: "condiciones-vida", title: "Cuantía media del alquiler de vivienda colectiva por sección",
    definition: "Importe medio mensual de los contratos de arrendamiento de vivienda colectiva (pisos), por sección censal.",
    unit: "euros/mes", provider: "IECA", periodicity: "Anual", scales: ["seccion"], comparators: [],
    publishesIntervals: false, cautions: [CAUTION_SECCION, "Secciones según el seccionado de 2021; una sección sin contratos suficientes no se publica."],
    source: { kind: "badea", consulta: 121064, measure: 1, filters: { 1: "1" } }, profileMatch: "alquiler" },
];

/** Capa de la malla de 250 m del IECA y campos que se suman como contexto. */
export const IECA_GRID = {
  endpoint: "https://www.ieca.junta-andalucia.es/geoserver-ieca/grid/wfs",
  typeName: "grid:gridp_250",
  year: "2024",
  title: "Distribución espacial de la población en Andalucía (malla de 250 m)",
  totals: [
    { field: "pob_tot", label: "Población" },
    { field: "edad65_", label: "Población de 65 y más años" },
    { field: "afil_ss", label: "Afiliaciones a la Seguridad Social" },
    { field: "penc", label: "Pensiones contributivas" },
    { field: "demp", label: "Demandantes de empleo" },
  ],
} as const;

export const INE_BASE = "https://servicios.ine.es/wstempus/js/ES/";
/**
 * El IECA sirve sus API desde www.ieca.junta-andalucia.es. La dirección anterior
 * (www.juntadeandalucia.es/institutodeestadisticaycartografia) redirige a la nueva
 * desde el 2026-11-18, y esa redirección entre dominios bloquea la consulta desde
 * el navegador. Se prueba primero la nueva y, si falla, la anterior.
 */
export const IECA_HOSTS = ["https://www.ieca.junta-andalucia.es/", "https://www.juntadeandalucia.es/institutodeestadisticaycartografia/"] as const;
export const BADEA_BASE = `${IECA_HOSTS[0]}intranet/admin/rest/v1.0/`;

export function provinceOf(ineCode: string): AndalusianProvince | undefined {
  const p = ineCode.slice(0, 2);
  return (ANDALUSIAN_PROVINCES as readonly string[]).includes(p) ? (p as AndalusianProvince) : undefined;
}
