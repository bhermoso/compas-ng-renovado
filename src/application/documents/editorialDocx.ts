/**
 * Salida Word del motor editorial de COMPÁS (14/12/2026).
 *
 * El mismo documento que editorialPdf, editable: portada con la franja de identidad, índice
 * automático (Word lo actualiza al abrir), cabecera y pie con número de página, estilos de título
 * propios (se reutilizan al editar), tablas con cabecera repetida y destacados con filete lateral.
 * Con las fuentes cargadas, Inter va incrustada en el archivo; sin ellas, Word la sustituye.
 */
import {
  AlignmentType, BorderStyle, Document, Footer, Header, HeadingLevel, LevelFormat, LineRuleType, PageNumber, Paragraph, ShadingType,
  Table, TableCell, TableOfContents, TableRow, TabStopPosition, TabStopType, TextRun, WidthType,
  type FileChild, type IParagraphOptions,
} from "docx";
import type { PSLCDocumentModel, PSLCDocumentSection } from "../psl-c-export/pslcDocumentModel";
import {
  EDITORIAL_BAND, EDITORIAL_COLORS as C, EDITORIAL_FOOTER_ORGANIZATION, EDITORIAL_SIZES as S, bulletText, chapterNumbers, dataLine,
  metaPair, ownNumber, presentText,
} from "./editorialTheme";
import type { EditorialFonts } from "./editorialFonts";

const FONT = "Inter";
// Word solo admite incrustar la variante normal de cada familia con esta librería: los títulos usan
// Inter en negrita, que Word y LibreOffice resuelven con la fuente instalada o sintetizan.
const FONT_SEMI = FONT;
const half = (pt: number) => Math.round(pt * 2);
const NONE = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" } as const;
const NO_BORDERS = { top: NONE, bottom: NONE, left: NONE, right: NONE, insideHorizontal: NONE, insideVertical: NONE };
// A4 con márgenes de 2,4 cm: 11906 − 2 × 1361 twips de ancho útil.
const CONTENT_TWIPS = 11906 - 2 * 1361;

function run(text: string, o: { size?: number; color?: string; semibold?: boolean; bold?: boolean; italics?: boolean; caps?: boolean; spacing?: number } = {}) {
  return new TextRun({
    text: presentText(text), size: o.size ? half(o.size) : undefined, color: o.color, bold: o.bold, italics: o.italics, allCaps: o.caps,
    characterSpacing: o.spacing, font: o.semibold ? FONT_SEMI : undefined, ...(o.semibold ? { bold: true } : {}),
  });
}

function p(children: TextRun[], o: IParagraphOptions = {}) {
  return new Paragraph({ ...o, children });
}

function bandTable(widthTwips: number, heightTwips: number): Table {
  const cell = (hex: string) => new TableCell({
    width: { size: Math.floor(widthTwips / EDITORIAL_BAND.length), type: WidthType.DXA },
    shading: { type: ShadingType.CLEAR, color: "auto", fill: hex },
    borders: { top: NONE, bottom: NONE, left: NONE, right: NONE },
    children: [new Paragraph({ spacing: { before: 0, after: 0, line: 60, lineRule: LineRuleType.AUTO }, children: [new TextRun({ text: "", size: 2 })] })],
  });
  return new Table({
    width: { size: widthTwips, type: WidthType.DXA },
    columnWidths: EDITORIAL_BAND.map(() => Math.floor(widthTwips / EDITORIAL_BAND.length)),
    borders: NO_BORDERS,
    rows: [new TableRow({ height: { value: heightTwips, rule: "exact" }, children: EDITORIAL_BAND.map(cell) })],
  });
}

function cover(model: PSLCDocumentModel): FileChild[] {
  const out: FileChild[] = [bandTable(CONTENT_TWIPS, 90)];
  out.push(p([run("COMPÁS · PLANIFICACIÓN LOCAL DE SALUD", { size: S.epigrafe, color: C.terciario, semibold: true, spacing: 30 })], { spacing: { before: 400, after: 2200 } }));
  if (model.producto) out.push(p([run(model.producto.toUpperCase(), { size: 10.5, color: C.azul, semibold: true, spacing: 20 })], { spacing: { after: 160 } }));
  out.push(p([run(model.title, { size: S.titulo, color: C.azulProfundo, semibold: true })], { spacing: { after: 240, line: 300, lineRule: LineRuleType.AUTO } }));
  out.push(bandTable(3060, 40));
  if (model.subtitle) out.push(p([run(model.subtitle, { size: S.subtitulo, color: C.secundario })], { spacing: { before: 240, after: 1400, line: 340, lineRule: LineRuleType.AUTO } }));
  const top = { top: { style: BorderStyle.SINGLE, size: 2, color: C.borde }, bottom: NONE, left: NONE, right: NONE };
  const rows = model.portada.map((line) => {
    const m = metaPair(line);
    return new TableRow({ children: m ? [
      new TableCell({ width: { size: 2900, type: WidthType.DXA }, borders: top, margins: { top: 90, bottom: 90 },
        children: [p([run(m.label, { size: 7, color: C.terciario, semibold: true, spacing: 10, caps: true })])] }),
      new TableCell({ width: { size: CONTENT_TWIPS - 2900, type: WidthType.DXA }, borders: top, margins: { top: 90, bottom: 90 },
        children: [p([run(m.value, { size: 9.5 })])] }),
    ] : [
      new TableCell({ columnSpan: 2, width: { size: CONTENT_TWIPS, type: WidthType.DXA }, borders: top, margins: { top: 90, bottom: 90 },
        children: [p([run(line, { size: 9, color: C.secundario })])] }),
    ] });
  });
  if (rows.length) out.push(new Table({ width: { size: CONTENT_TWIPS, type: WidthType.DXA }, columnWidths: [2900, CONTENT_TWIPS - 2900], borders: NO_BORDERS, rows }));
  out.push(p([run(EDITORIAL_FOOTER_ORGANIZATION, { size: 7.5, color: C.terciario })], { spacing: { before: 600 } }));
  return out;
}

function cell(text: string, header: boolean, width: number, shade: boolean): TableCell {
  return new TableCell({
    width: { size: width, type: WidthType.DXA },
    shading: header ? { type: ShadingType.CLEAR, color: "auto", fill: C.fondoCabecera } : shade ? { type: ShadingType.CLEAR, color: "auto", fill: "FCFDFE" } : undefined,
    margins: { top: 70, bottom: 70, left: 100, right: 100 },
    borders: {
      top: header ? { style: BorderStyle.SINGLE, size: 8, color: C.azul } : NONE,
      bottom: { style: BorderStyle.SINGLE, size: header ? 4 : 2, color: header ? C.bordeFuerte : C.borde },
      left: NONE, right: NONE,
    },
    children: text.split("\n").map((t) => p([run(t, { size: header ? 8 : S.tabla, color: header ? C.azulProfundo : C.texto, semibold: header })], { spacing: { after: 0, line: 260, lineRule: LineRuleType.AUTO } })),
  });
}

function table(headers: string[], rows: string[][]): Table {
  const cols = Math.max(headers.length, ...rows.map((r) => r.length), 1);
  // Anchos según el contenido: cada columna pesa por la longitud media de sus textos (con mínimo y máximo).
  const weight = Array.from({ length: cols }, (_, i) => {
    const texts = [headers[i] ?? "", ...rows.map((r) => r[i] ?? "")];
    const avg = texts.reduce((n, t) => n + Math.min(t.length, 160), 0) / texts.length;
    return Math.min(60, Math.max(8, avg, (headers[i] ?? "").length * 0.8));
  });
  const total = weight.reduce((a, b) => a + b, 0);
  const widths = weight.map((w) => Math.floor((CONTENT_TWIPS * w) / total));
  const hasHead = headers.some((h) => h.trim());
  return new Table({
    width: { size: CONTENT_TWIPS, type: WidthType.DXA },
    columnWidths: widths,
    borders: NO_BORDERS,
    rows: [
      ...(hasHead ? [new TableRow({ tableHeader: true, cantSplit: true, children: widths.map((w, i) => cell(headers[i] ?? "", true, w, false)) })] : []),
      ...rows.map((r, ri) => new TableRow({ cantSplit: true, children: widths.map((w, i) => cell(r[i] ?? "", false, w, ri % 2 === 1)) })),
    ],
  });
}

function callout(text: string, strong: boolean): Table {
  return new Table({
    width: { size: CONTENT_TWIPS, type: WidthType.DXA },
    columnWidths: [CONTENT_TWIPS],
    borders: NO_BORDERS,
    rows: [new TableRow({ cantSplit: true, children: [new TableCell({
      shading: { type: ShadingType.CLEAR, color: "auto", fill: C.fondo },
      margins: { top: 110, bottom: 110, left: 220, right: 160 },
      borders: { left: { style: BorderStyle.SINGLE, size: 18, color: strong ? C.azul : C.bordeFuerte }, top: NONE, bottom: NONE, right: NONE },
      children: [p([run(text, { size: strong ? 10.5 : S.cuerpo, semibold: strong })], { spacing: { after: 0 } })],
    })] })],
  });
}

const gap = () => p([run("", { size: 4 })], { spacing: { after: 80 } });

function structured(section: PSLCDocumentSection): FileChild[] {
  const out: FileChild[] = [];
  switch (section.kind ?? "text") {
    case "summaryCards": for (const c of section.cards ?? []) out.push(callout(c.texto, c.destacado), gap()); break;
    case "table":
      if (section.table) {
        out.push(table(section.table.headers, section.table.rows));
        out.push(section.table.nota ? p([run(section.table.nota, { size: S.nota, italics: true, color: C.terciario })], { spacing: { before: 80, after: 200 } }) : gap());
      }
      break;
    case "barRanking": {
      const items = section.ranking ?? [];
      const max = Math.max(1, ...items.map((i) => i.max || i.valor));
      out.push(table(["Dimensión", "Peso", "Menciones"], items.map((i) => [i.etiqueta, "▇".repeat(Math.max(1, Math.round((i.valor / max) * 18))), String(i.valor)])), gap());
      break;
    }
    case "compactSignalList":
      for (const i of section.signalList ?? []) {
        out.push(p([run(i.grupo, { size: 8, color: C.azul, semibold: true, caps: true, spacing: 10 })], { spacing: { before: 120, after: 20 }, keepNext: true }));
        out.push(p([run(`${i.senal} `), run(`(${i.fuente})`, { color: C.terciario })], { spacing: { after: 20 }, keepNext: true }));
        out.push(p([run(i.pregunta, { italics: true, color: C.secundario })], { spacing: { after: 120 } }));
      }
      break;
    case "groupMotorAgenda":
      for (const e of section.agenda ?? []) {
        out.push(p([run(e.tema, { size: 10.5, semibold: true })], { keepNext: true, spacing: { before: 160, after: 60 } }));
        out.push(table(["", ""], [["Señal", e.senal], ["Mecanismo plausible", e.mecanismo], ["Quién puede quedar fuera", e.oculto]]));
        out.push(p([run(e.pregunta, { italics: true, color: C.secundario })], { spacing: { before: 80, after: 160 } }));
      }
      break;
    default: break;
  }
  return out;
}

function dataRows(rows: { label: string; value: string }[]): Table {
  return new Table({
    width: { size: CONTENT_TWIPS, type: WidthType.DXA },
    columnWidths: [1930, CONTENT_TWIPS - 1930],
    borders: NO_BORDERS,
    rows: rows.map((r) => new TableRow({ cantSplit: true, children: [
      new TableCell({ width: { size: 1930, type: WidthType.DXA }, margins: { top: 50, bottom: 50 }, borders: { bottom: { style: BorderStyle.SINGLE, size: 2, color: C.borde }, top: NONE, left: NONE, right: NONE },
        children: [p([run(r.label, { size: 7, color: C.terciario, semibold: true, spacing: 8, caps: true })], { spacing: { after: 0 } })] }),
      new TableCell({ width: { size: CONTENT_TWIPS - 1930, type: WidthType.DXA }, margins: { top: 50, bottom: 50 }, borders: { bottom: { style: BorderStyle.SINGLE, size: 2, color: C.borde }, top: NONE, left: NONE, right: NONE },
        children: [p([run(r.value, { size: 9.5 })], { spacing: { after: 0 } })] }),
    ] })),
  });
}

function body(model: PSLCDocumentModel): { children: FileChild[]; toc: { title: string; level: number }[] } {
  const children: FileChild[] = [];
  const toc: { title: string; level: number }[] = [];
  const numbers = chapterNumbers(model.sections);
  model.sections.forEach((section, i) => {
    const number = numbers[i];
    const title = section.level === 1 && number && ownNumber(section.title) ? ownNumber(section.title)!.text : section.title;
    if (section.level === 1) {
      toc.push({ title: presentText(number ? `${number}   ${title}` : title), level: 1 });
      children.push(new Paragraph({ heading: HeadingLevel.HEADING_1, children: [
        ...(number ? [new TextRun({ text: `${number}`, color: C.azul }), new TextRun({ text: "   " })] : []),
        new TextRun(presentText(title)),
      ] }));
    } else {
      toc.push({ title: presentText(title), level: 2 });
      children.push(new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(presentText(title))] }));
    }
    children.push(...structured(section));
    let pending: { label: string; value: string }[] = [];
    const flush = () => { if (pending.length) { children.push(dataRows(pending), gap()); pending = []; } };
    for (const para of section.paragraphs) {
      const b = bulletText(para);
      const d = b === undefined ? dataLine(para) : undefined;
      if (d) { pending.push(d); continue; }
      flush();
      children.push(b !== undefined
        ? new Paragraph({ numbering: { reference: "compas-vinetas", level: 0 }, children: [new TextRun(presentText(b))] })
        : new Paragraph({ children: [new TextRun(presentText(para))] }));
    }
    flush();
  });
  return { children, toc };
}

function header(model: PSLCDocumentModel): Header {
  return new Header({ children: [new Paragraph({
    tabStops: [{ type: TabStopType.RIGHT, position: TabStopPosition.MAX }],
    border: { bottom: { style: BorderStyle.SINGLE, size: 2, color: C.borde, space: 4 } },
    children: [run(model.producto ?? model.title, { size: 7.5, color: C.terciario, semibold: true }), new TextRun({ text: "\t" }), run(model.ambito ?? "", { size: 7.5, color: C.terciario })],
  })] });
}

function footer(model: PSLCDocumentModel): Footer {
  return new Footer({ children: [new Paragraph({
    tabStops: [{ type: TabStopType.RIGHT, position: TabStopPosition.MAX }],
    border: { top: { style: BorderStyle.SINGLE, size: 4, color: C.azul, space: 4 } },
    children: [
      run(`COMPÁS · ${model.title}`, { size: 7.5, color: C.terciario }), new TextRun({ text: "\t" }),
      new TextRun({ children: [PageNumber.CURRENT], size: half(7.5), color: C.secundario, bold: true }),
      new TextRun({ text: " / ", size: half(7.5), color: C.terciario }),
      new TextRun({ children: [PageNumber.TOTAL_PAGES], size: half(7.5), color: C.terciario }),
    ],
  })] });
}

export function buildEditorialDocx(model: PSLCDocumentModel, fonts?: EditorialFonts): Document {
  const { children, toc } = body(model);
  const page = { size: { width: 11906, height: 16838 }, margin: { top: 1474, bottom: 1361, left: 1361, right: 1361, header: 708, footer: 624 } };
  const tocEntries = toc.length > 60 ? toc.filter((e) => e.level === 1) : toc;
  return new Document({
    creator: "COMPÁS",
    title: model.title,
    description: model.subtitle,
    features: { updateFields: true },
    fonts: fonts ? [
      { name: FONT, data: (fonts.regularFull ?? fonts.regular) as unknown as Buffer },
    ] : undefined,
    styles: {
      default: {
        document: { run: { font: FONT, size: half(S.cuerpo), color: C.texto }, paragraph: { spacing: { after: 140, line: 336, lineRule: LineRuleType.AUTO } } },
        heading1: { run: { font: FONT_SEMI, bold: true, size: half(S.h1), color: C.azulProfundo }, paragraph: { spacing: { before: 480, after: 200, line: 300, lineRule: LineRuleType.AUTO }, keepNext: true, keepLines: true, border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: C.borde, space: 6 } } } },
        heading2: { run: { font: FONT_SEMI, bold: true, size: half(S.h2), color: C.texto }, paragraph: { spacing: { before: 300, after: 120, line: 300, lineRule: LineRuleType.AUTO }, keepNext: true, keepLines: true } },
      },
    },
    numbering: { config: [{ reference: "compas-vinetas", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { run: { color: C.azul }, paragraph: { indent: { left: 360, hanging: 240 } } } }] }] },
    sections: [
      { properties: { page }, children: cover(model) },
      ...(tocEntries.length > 1 ? [{
        properties: { page },
        headers: { default: header(model) },
        footers: { default: footer(model) },
        children: [
          p([run("Índice", { size: 18, semibold: true, color: C.azulProfundo })], { spacing: { after: 120 } }),
          bandTable(1700, 30),
          gap(),
          new TableOfContents("Índice", { hyperlink: true, headingStyleRange: toc.length > 60 ? "1-1" : "1-2", cachedEntries: tocEntries }),
        ],
      }] : []),
      { properties: { page }, headers: { default: header(model) }, footers: { default: footer(model) }, children },
    ],
  });
}
