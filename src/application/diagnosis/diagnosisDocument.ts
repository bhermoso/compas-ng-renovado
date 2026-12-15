/**
 * Documento del diagnóstico territorial (Word y PDF), 14/12/2026.
 *
 * Reproduce lo que el expediente tiene en «Diagnóstico territorial»: la última descarga de estadística
 * oficial (INE, IECA) con sus comparadores y fuentes, los recursos y activos de Localiza Salud con su
 * identificación participativa y su validación, y el inventario de documentos. Los datos oficiales se
 * reproducen como los publica la fuente (Art. 13 bis); no se interpretan ni se colorean.
 */
import type { MunicipalDocument } from "../../domain/repository";
import type { TerritorialLevel, TerritorialStatisticsSnapshot } from "../../domain/territorial-statistics/TerritorialStatistics";
import type { PSLCDocumentModel, PSLCDocumentSection } from "../psl-c-export/pslcDocumentModel";
import { TERRITORIAL_INDICATORS, type IndicatorDomain } from "../territorial-statistics/catalog";
import { PARTICIPATION_LABELS, type LocalizaAssetRecord } from "../localiza-assets/localizaAssetRecord";

const DOMAIN_LABEL: Record<IndicatorDomain, string> = {
  "contexto-poblacion": "Contexto y población",
  "ejes-desigualdad": "Ejes de desigualdad",
  "condiciones-vida": "Condiciones de vida",
  servicios: "Servicios",
};
const COLUMNS: TerritorialLevel[] = ["municipio", "provincia", "andalucia", "espana"];

export interface DiagnosisDocumentInput {
  municipality: { id: string; name: string; province?: string };
  statistics?: TerritorialStatisticsSnapshot;
  assets: readonly LocalizaAssetRecord[];
  documents: readonly MunicipalDocument[];
  kindLabel: (kind: MunicipalDocument["kind"]) => string;
  generatedAt: string;
}

function statisticsSections(s: TerritorialStatisticsSnapshot): PSLCDocumentSection[] {
  const sections: PSLCDocumentSection[] = [{
    title: "Estadística territorial oficial", level: 1, paragraphs: [
      `Descarga: ${s.retrievedAt.slice(0, 10)}${s.retrievedBy ? ` · ${s.retrievedBy}` : ""}`,
      `Código INE: ${s.ineCode}`, `Catálogo de indicadores: ${s.catalogVersion}`,
      `Fuentes consultadas: ${s.sources.length}`,
      "Los valores se reproducen como los publica cada fuente. Las fuentes no publican intervalos ni significación: no se marcan diferencias.",
    ],
  }];
  const domains = [...new Set(TERRITORIAL_INDICATORS.map((f) => f.domain))];
  for (const domain of domains) {
    const rows: string[][] = [];
    for (const f of TERRITORIAL_INDICATORS.filter((x) => x.domain === domain)) {
      const obs = s.observations.filter((o) => o.indicatorId === f.id);
      if (!obs.length) continue;
      const anchor = obs.filter((o) => o.level === "municipio").sort((a, b) => b.period.localeCompare(a.period))[0]
        ?? obs.sort((a, b) => b.period.localeCompare(a.period))[0];
      const at = (level: TerritorialLevel) => obs.find((o) => o.level === level && o.period === anchor.period)?.literal ?? "—";
      rows.push([`${f.title}${f.unit ? ` (${f.unit})` : ""}`, anchor.period, ...COLUMNS.map(at)]);
    }
    if (rows.length) sections.push({
      title: DOMAIN_LABEL[domain], level: 2, kind: "table", paragraphs: [],
      table: { headers: ["Indicador", "Periodo", "Municipio", "Provincia", "Andalucía", "España"], rows },
    });
  }
  sections.push({
    title: "Fuentes", level: 2, kind: "table", paragraphs: [],
    table: { headers: ["Organismo", "Producto", "Tabla o consulta", "Título"], rows: s.sources.map((src) => [src.provider, src.product, src.table, src.title]) },
  });
  if (s.failures.length) sections.push({ title: "Consultas sin respuesta en la descarga", level: 2, paragraphs: s.failures.map((f) => `• ${f.scope}: ${f.message}`) });
  return sections;
}

export function diagnosisDocumentModel(input: DiagnosisDocumentInput): PSLCDocumentModel {
  const { municipality, statistics, assets, documents } = input;
  const sections: PSLCDocumentSection[] = [];
  if (statistics) sections.push(...statisticsSections(statistics));
  else sections.push({ title: "Estadística territorial oficial", level: 1, paragraphs: ["El expediente no tiene ninguna descarga de estadística territorial guardada."] });

  const validated = assets.filter((a) => a.estado === "validado").length;
  sections.push(assets.length ? {
    title: "Recursos y activos para la salud", level: 1, kind: "table",
    table: {
      headers: ["Nombre", "Temáticas", "Población destinataria", "Identificación participativa", "Validación"],
      rows: assets.map((a) => [a.nombre, a.tematicas.join(", "), a.poblacionDestinataria.join(", "), PARTICIPATION_LABELS[a.identificacionParticipativa],
        a.estado === "validado" ? `Validado${a.validacion?.declaradaPor ? ` por ${a.validacion.declaradaPor}` : ""}` : "Registrado en Localiza Salud"]),
      nota: `Fuente: Localiza Salud. ${assets.length} registros; ${validated} validados por el equipo técnico. La identificación participativa distingue el activo comunitario del recurso.`,
    },
    paragraphs: [],
  } : { title: "Recursos y activos para la salud", level: 1, paragraphs: ["El expediente no tiene registros de Localiza Salud."] });

  const active = documents.filter((d) => d.status !== "archived" && d.status !== "rejected");
  sections.push(active.length ? {
    title: "Documentos del expediente", level: 1, kind: "table",
    table: { headers: ["Documento", "Tipo", "Incorporado"], rows: active.map((d) => [d.title, input.kindLabel(d.kind), d.createdAt.slice(0, 10)]) },
    paragraphs: [],
  } : { title: "Documentos del expediente", level: 1, paragraphs: ["El expediente no tiene documentos incorporados."] });

  const date = input.generatedAt.slice(0, 10);
  return {
    title: `Diagnóstico territorial · ${municipality.name}`,
    subtitle: "Estadística oficial, activos para la salud y documentos del expediente",
    producto: "Diagnóstico territorial",
    ambito: [municipality.name, municipality.province].filter(Boolean).join(" · "),
    portada: [
      `Estadística territorial: ${statistics ? `descarga del ${statistics.retrievedAt.slice(0, 10)}` : "sin descarga"}`,
      `Activos para la salud: ${assets.length} registros de Localiza Salud`,
      `Documentos: ${active.length}`,
      `Fecha del documento: ${date}`,
    ],
    sections,
    fileName: `diagnostico-${municipality.id.replace(/[^a-z0-9-]/gi, "-")}-${date}.docx`,
  };
}
