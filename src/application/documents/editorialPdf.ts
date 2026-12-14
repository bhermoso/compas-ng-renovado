/**
 * Salida PDF del motor editorial de COMPÁS (14/12/2026).
 *
 * Maqueta un PSLCDocumentModel en A4: portada con la franja de identidad, índice con páginas,
 * cabecera y pie en cada página, títulos numerados, cuerpo a 10 pt con interlineado amplio,
 * tablas con filetes finos y cabecera repetida, y destacados con filete lateral. No añade ni
 * quita contenido: todo procede del modelo, el mismo que alimenta el Word (editorialDocx).
 *
 * Con las fuentes Inter (loadEditorialFonts) el PDF lleva la tipografía de la interfaz; sin
 * ellas usa Helvetica, para que la exportación nunca falle.
 */
import { jsPDF } from "jspdf";
import { autoTable } from "jspdf-autotable";
import type { PSLCDocumentModel, PSLCDocumentSection } from "../psl-c-export/pslcDocumentModel";
import {
  EDITORIAL_BAND, EDITORIAL_COLORS as C, EDITORIAL_FOOTER_ORGANIZATION, EDITORIAL_LINE, EDITORIAL_SIZES as S,
  bulletText, chapterNumbers, dataLine, metaPair, ownNumber, presentText, rgb,
} from "./editorialTheme";
import { toBase64, type EditorialFonts } from "./editorialFonts";

const PAGE = { w: 210, h: 297 };
const M = { top: 26, bottom: 24, left: 24, right: 24 };
const WIDTH = PAGE.w - M.left - M.right;
const PT = 0.3528; // mm por punto

type Weight = "regular" | "italic" | "semibold" | "bold";

interface Ctx {
  doc: jsPDF;
  y: number;
  custom: boolean;
  toc: { title: string; level: 1 | 2; page: number }[];
}

function setFont(ctx: Ctx, weight: Weight, size: number, color: string = C.texto) {
  const { doc } = ctx;
  if (ctx.custom) {
    if (weight === "semibold") doc.setFont("InterSemi", "normal");
    else doc.setFont("Inter", weight === "regular" ? "normal" : weight);
  } else {
    doc.setFont("helvetica", weight === "regular" ? "normal" : weight === "semibold" ? "bold" : weight);
  }
  doc.setFontSize(size);
  doc.setTextColor(...rgb(color));
}

/** Las fuentes estándar usan WinAnsi: se sustituyen los pocos símbolos que no caben. */
function txt(ctx: Ctx, s: string): string {
  const clean = presentText(s).replace(/\u00a0/g, " ");
  return ctx.custom ? clean : clean.replace(/≥/g, ">=").replace(/≤/g, "<=").replace(/≈/g, "~").replace(/≠/g, "!=").replace(/[▇█■]/g, "|");
}

const lineH = (size: number, factor = EDITORIAL_LINE) => size * PT * factor;

function newPage(ctx: Ctx) {
  ctx.doc.addPage();
  ctx.y = M.top;
}

function ensure(ctx: Ctx, needed: number) {
  if (ctx.y + needed > PAGE.h - M.bottom) newPage(ctx);
}

function paragraph(ctx: Ctx, text: string, opts: { size?: number; weight?: Weight; color?: string; indent?: number; after?: number; factor?: number } = {}) {
  const size = opts.size ?? S.cuerpo;
  const indent = opts.indent ?? 0;
  setFont(ctx, opts.weight ?? "regular", size, opts.color);
  const lines = ctx.doc.splitTextToSize(txt(ctx, text), WIDTH - indent) as string[];
  const lh = lineH(size, opts.factor);
  for (const line of lines) {
    ensure(ctx, lh);
    ctx.doc.text(line, M.left + indent, ctx.y + lh * 0.75);
    ctx.y += lh;
  }
  ctx.y += opts.after ?? 2.2;
}

function bullet(ctx: Ctx, text: string) {
  const size = S.cuerpo;
  setFont(ctx, "regular", size);
  const lines = ctx.doc.splitTextToSize(txt(ctx, text), WIDTH - 6) as string[];
  const lh = lineH(size);
  ensure(ctx, lh);
  ctx.doc.setFillColor(...rgb(C.azul));
  ctx.doc.circle(M.left + 1.6, ctx.y + lh * 0.5, 0.6, "F");
  for (const line of lines) {
    ensure(ctx, lh);
    setFont(ctx, "regular", size);
    ctx.doc.text(line, M.left + 6, ctx.y + lh * 0.75);
    ctx.y += lh;
  }
  ctx.y += 1.2;
}

const LABEL_W = 34;
function dataRow(ctx: Ctx, label: string, value: string) {
  const { doc } = ctx;
  setFont(ctx, "regular", 9.5, C.texto);
  const lines = doc.splitTextToSize(txt(ctx, value), WIDTH - LABEL_W) as string[];
  setFont(ctx, "semibold", 7, C.terciario);
  const labels = doc.splitTextToSize(txt(ctx, label.toUpperCase()), LABEL_W - 4) as string[];
  const lh = lineH(9.5, 1.4);
  const lhLabel = lineH(7, 1.35);
  ensure(ctx, Math.max(lh * Math.min(lines.length, 3), lhLabel * labels.length) + 1);
  const top = ctx.y;
  doc.setCharSpace(0.25);
  labels.forEach((l, i) => doc.text(l, M.left, top + lh * 0.72 + i * lhLabel));
  doc.setCharSpace(0);
  for (const line of lines) {
    ensure(ctx, lh);
    setFont(ctx, "regular", 9.5, C.texto);
    doc.text(line, M.left + LABEL_W, ctx.y + lh * 0.75);
    ctx.y += lh;
  }
  ctx.y = Math.max(ctx.y, top + lh * 0.72 + (labels.length - 1) * lhLabel + 2);
  doc.setDrawColor(...rgb(C.borde)); doc.setLineWidth(0.15);
  doc.line(M.left, ctx.y + 0.6, PAGE.w - M.right, ctx.y + 0.6);
  ctx.y += 1.8;
}

function band(doc: jsPDF, x: number, y: number, width: number, height: number) {
  const seg = width / EDITORIAL_BAND.length;
  EDITORIAL_BAND.forEach((hex, i) => { doc.setFillColor(...rgb(hex)); doc.rect(x + i * seg, y, seg + 0.05, height, "F"); });
}

function cover(ctx: Ctx, model: PSLCDocumentModel) {
  const { doc } = ctx;
  band(doc, 0, 0, PAGE.w, 5);
  setFont(ctx, "semibold", S.epigrafe, C.terciario);
  doc.setCharSpace(0.6);
  doc.text("COMPÁS · PLANIFICACIÓN LOCAL DE SALUD", M.left, 30);
  doc.setCharSpace(0);

  let y = 78;
  if (model.producto) {
    setFont(ctx, "semibold", 10.5, C.azul);
    doc.setCharSpace(0.5);
    doc.text(txt(ctx, model.producto.toUpperCase()), M.left, y);
    doc.setCharSpace(0);
    y += 9;
  }
  setFont(ctx, "semibold", S.titulo, C.azulProfundo);
  const title = doc.splitTextToSize(txt(ctx, model.title), WIDTH - 10) as string[];
  for (const line of title) { y += lineH(S.titulo, 1.12); doc.text(line, M.left, y); }
  y += 6;
  band(doc, M.left, y, 54, 1.6);
  y += 9;
  if (model.subtitle) {
    setFont(ctx, "regular", S.subtitulo, C.secundario);
    for (const line of doc.splitTextToSize(txt(ctx, model.subtitle), WIDTH - 20) as string[]) { y += lineH(S.subtitulo, 1.35); doc.text(line, M.left, y); }
  }

  // Ficha de la portada: pares «Etiqueta: valor» en dos columnas; el resto, como texto.
  const pairs = model.portada.map((p) => ({ p, m: metaPair(p) }));
  let my = Math.max(y + 18, 196);
  doc.setDrawColor(...rgb(C.borde)); doc.setLineWidth(0.25);
  doc.line(M.left, my - 6, PAGE.w - M.right, my - 6);
  for (const { p, m } of pairs) {
    if (my > PAGE.h - 34) break;
    if (m) {
      setFont(ctx, "semibold", 7, C.terciario);
      doc.setCharSpace(0.3); doc.text(txt(ctx, m.label.toUpperCase()), M.left, my); doc.setCharSpace(0);
      setFont(ctx, "regular", 9.5, C.texto);
      const lines = doc.splitTextToSize(txt(ctx, m.value), WIDTH - 52) as string[];
      lines.forEach((l, i) => doc.text(l, M.left + 50, my + i * lineH(9.5, 1.35)));
      my += Math.max(1, lines.length) * lineH(9.5, 1.35) + 2.4;
    } else {
      setFont(ctx, "regular", 9, C.secundario);
      const lines = doc.splitTextToSize(txt(ctx, p), WIDTH) as string[];
      lines.forEach((l, i) => doc.text(l, M.left, my + i * lineH(9, 1.35)));
      my += lines.length * lineH(9, 1.35) + 2.4;
    }
  }
  setFont(ctx, "regular", 7.5, C.terciario);
  doc.text(txt(ctx, EDITORIAL_FOOTER_ORGANIZATION), M.left, PAGE.h - 16);
}

function heading(ctx: Ctx, section: PSLCDocumentSection, number: string | undefined) {
  const { doc } = ctx;
  const title = section.level === 1 && number && ownNumber(section.title) ? ownNumber(section.title)!.text : section.title;
  if (section.level === 1) {
    // Un capítulo no empieza en el último tercio de la página.
    if (ctx.y > M.top + (PAGE.h - M.top - M.bottom) * 0.62) newPage(ctx); else ensure(ctx, 34);
    if (ctx.y > M.top) ctx.y += 6;
    ctx.toc.push({ title: number ? `${number}   ${title}` : title, level: 1, page: doc.getCurrentPageInfo().pageNumber });
    if (number) {
      setFont(ctx, "semibold", 9, C.azul);
      doc.setCharSpace(0.6); doc.text(/^\d$/.test(number) ? `0${number}` : number, M.left, ctx.y + 3); doc.setCharSpace(0);
      ctx.y += 5;
    }
    setFont(ctx, "semibold", S.h1, C.azulProfundo);
    const lines = doc.splitTextToSize(txt(ctx, title), WIDTH) as string[];
    for (const l of lines) { ctx.y += lineH(S.h1, 1.2); doc.text(l, M.left, ctx.y); }
    ctx.y += 3;
    doc.setDrawColor(...rgb(C.azul)); doc.setLineWidth(0.5);
    doc.line(M.left, ctx.y, M.left + 18, ctx.y);
    doc.setDrawColor(...rgb(C.borde)); doc.setLineWidth(0.25);
    doc.line(M.left + 18, ctx.y, PAGE.w - M.right, ctx.y);
    ctx.y += 6;
  } else {
    ensure(ctx, 22);
    ctx.y += 3;
    ctx.toc.push({ title, level: 2, page: doc.getCurrentPageInfo().pageNumber });
    setFont(ctx, "semibold", S.h2, C.texto);
    const lines = doc.splitTextToSize(txt(ctx, title), WIDTH) as string[];
    for (const l of lines) { ctx.y += lineH(S.h2, 1.25); doc.text(l, M.left, ctx.y); }
    ctx.y += 3.2;
  }
}

function callout(ctx: Ctx, text: string, strong: boolean) {
  const { doc } = ctx;
  const size = strong ? 10.5 : S.cuerpo;
  setFont(ctx, strong ? "semibold" : "regular", size, C.texto);
  const lines = doc.splitTextToSize(txt(ctx, text), WIDTH - 10) as string[];
  const lh = lineH(size, 1.45);
  let i = 0;
  while (i < lines.length) {
    ensure(ctx, lh + 8);
    const room = Math.max(1, Math.floor((PAGE.h - M.bottom - ctx.y - 6) / lh));
    const chunk = lines.slice(i, i + room);
    const h = chunk.length * lh + 6;
    doc.setFillColor(...rgb(C.fondo)); doc.rect(M.left, ctx.y, WIDTH, h, "F");
    doc.setFillColor(...rgb(strong ? C.azul : C.bordeFuerte)); doc.rect(M.left, ctx.y, 1.1, h, "F");
    setFont(ctx, strong ? "semibold" : "regular", size, C.texto);
    chunk.forEach((l, k) => doc.text(l, M.left + 6, ctx.y + 3 + lh * (k + 0.75)));
    ctx.y += h + 2.5;
    i += chunk.length;
  }
}

function table(ctx: Ctx, headers: string[], rows: string[][], note?: string) {
  const family = ctx.custom ? "Inter" : "helvetica";
  autoTable(ctx.doc, {
    startY: ctx.y,
    head: [headers.map((h) => txt(ctx, h))],
    body: rows.map((r) => r.map((c) => txt(ctx, c))),
    margin: { left: M.left, right: M.right, top: M.top, bottom: M.bottom },
    theme: "plain",
    showHead: "everyPage",
    rowPageBreak: "avoid",
    styles: { font: family, fontSize: S.tabla, cellPadding: { top: 1.9, bottom: 1.9, left: 2.2, right: 2.2 }, textColor: rgb(C.texto), lineColor: rgb(C.borde), lineWidth: { bottom: 0.2 }, valign: "top", overflow: "linebreak" },
    headStyles: { font: ctx.custom ? "InterSemi" : "helvetica", fontStyle: ctx.custom ? "normal" : "bold", fontSize: 8, textColor: rgb(C.azulProfundo), fillColor: rgb(C.fondoCabecera), lineColor: rgb(C.azul), lineWidth: { top: 0.5, bottom: 0.25 } },
    alternateRowStyles: { fillColor: [252, 253, 254] },
  });
  const last = (ctx.doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable;
  ctx.y = (last?.finalY ?? ctx.y) + 3;
  if (note) paragraph(ctx, note, { size: S.nota, weight: "italic", color: C.terciario, after: 3 });
  else ctx.y += 1.5;
}

function ranking(ctx: Ctx, section: PSLCDocumentSection) {
  const { doc } = ctx;
  const items = section.ranking ?? [];
  const max = Math.max(1, ...items.map((i) => i.max || i.valor));
  for (const item of items) {
    ensure(ctx, 7);
    setFont(ctx, "regular", 9, C.texto);
    const label = (doc.splitTextToSize(txt(ctx, item.etiqueta), 62) as string[])[0];
    doc.text(label, M.left, ctx.y + 4);
    const barW = (WIDTH - 82) * (item.valor / max);
    doc.setFillColor(...rgb(C.fondoCabecera)); doc.rect(M.left + 66, ctx.y + 1.3, WIDTH - 82, 3.4, "F");
    doc.setFillColor(...rgb(C.azul)); doc.rect(M.left + 66, ctx.y + 1.3, Math.max(0.6, barW), 3.4, "F");
    setFont(ctx, "semibold", 9, C.azulProfundo);
    doc.text(String(item.valor), PAGE.w - M.right, ctx.y + 4, { align: "right" });
    ctx.y += 6.2;
  }
  ctx.y += 2;
}

function structured(ctx: Ctx, section: PSLCDocumentSection) {
  switch (section.kind ?? "text") {
    case "summaryCards": for (const card of section.cards ?? []) callout(ctx, card.texto, card.destacado); break;
    case "table": if (section.table) table(ctx, section.table.headers, section.table.rows, section.table.nota); break;
    case "barRanking": ranking(ctx, section); break;
    case "compactSignalList":
      for (const item of section.signalList ?? []) {
        paragraph(ctx, item.grupo, { size: 8, weight: "semibold", color: C.azul, after: 0.6 });
        paragraph(ctx, `${item.senal} (${item.fuente})`, { after: 0.6 });
        paragraph(ctx, item.pregunta, { weight: "italic", color: C.secundario, after: 3 });
      }
      break;
    case "groupMotorAgenda":
      for (const e of section.agenda ?? []) {
        paragraph(ctx, e.tema, { weight: "semibold", size: 10.5, after: 1 });
        table(ctx, ["", ""], [["Señal", e.senal], ["Mecanismo plausible", e.mecanismo], ["Quién puede quedar fuera", e.oculto]]);
        paragraph(ctx, e.pregunta, { weight: "italic", color: C.secundario, after: 4 });
      }
      break;
    default: break;
  }
}

function tocPages(entries: Ctx["toc"]): number {
  return Math.max(1, Math.ceil(entries.length / 34));
}

function drawToc(ctx: Ctx, entries: Ctx["toc"], firstPage: number, shift: number) {
  const { doc } = ctx;
  let page = firstPage;
  doc.setPage(page);
  let y = M.top + 4;
  setFont(ctx, "semibold", 18, C.azulProfundo);
  doc.text("Índice", M.left, y + 6);
  y += 12;
  band(doc, M.left, y, 30, 1.2);
  y += 9;
  for (const e of entries) {
    if (y > PAGE.h - M.bottom - 6) { page += 1; doc.setPage(page); y = M.top + 4; }
    const lvl1 = e.level === 1;
    const size = lvl1 ? 10 : 9;
    setFont(ctx, lvl1 ? "semibold" : "regular", size, lvl1 ? C.texto : C.secundario);
    const x = M.left + (lvl1 ? 0 : 8);
    const pageLabel = String(e.page + shift);
    const maxW = WIDTH - (x - M.left) - 14;
    const t = (doc.splitTextToSize(txt(ctx, e.title), maxW) as string[])[0];
    doc.text(t, x, y);
    const tw = doc.getTextWidth(t);
    doc.setDrawColor(...rgb(C.bordeFuerte)); doc.setLineWidth(0.15);
    (doc as unknown as { setLineDashPattern: (d: number[], p: number) => void }).setLineDashPattern([0.3, 1.2], 0);
    doc.line(x + tw + 2, y - 0.4, PAGE.w - M.right - 9, y - 0.4);
    (doc as unknown as { setLineDashPattern: (d: number[], p: number) => void }).setLineDashPattern([], 0);
    doc.text(pageLabel, PAGE.w - M.right, y, { align: "right" });
    doc.link(x, y - 4, WIDTH, 5.5, { pageNumber: e.page + shift });
    y += lvl1 ? 7.2 : 5.6;
  }
}

function headersAndFooters(ctx: Ctx, model: PSLCDocumentModel) {
  const { doc } = ctx;
  const total = doc.getNumberOfPages();
  const left = model.producto ?? model.title;
  for (let p = 2; p <= total; p++) {
    doc.setPage(p);
    setFont(ctx, "semibold", 7.5, C.terciario);
    doc.text(txt(ctx, left), M.left, 14);
    if (model.ambito) { setFont(ctx, "regular", 7.5, C.terciario); doc.text(txt(ctx, model.ambito), PAGE.w - M.right, 14, { align: "right" }); }
    doc.setDrawColor(...rgb(C.borde)); doc.setLineWidth(0.25); doc.line(M.left, 16.5, PAGE.w - M.right, 16.5);
    band(doc, M.left, PAGE.h - 15.5, WIDTH, 0.6);
    setFont(ctx, "regular", 7.5, C.terciario);
    const footer = (doc.splitTextToSize(txt(ctx, `COMPÁS · ${model.title}`), WIDTH - 30) as string[])[0];
    doc.text(footer, M.left, PAGE.h - 10.5);
    setFont(ctx, "semibold", 7.5, C.secundario);
    doc.text(`${p} / ${total}`, PAGE.w - M.right, PAGE.h - 10.5, { align: "right" });
  }
}

export function buildEditorialPdf(model: PSLCDocumentModel, fonts?: EditorialFonts): jsPDF {
  // Sin fuentes propias (pruebas, sin red) el PDF va sin comprimir: su texto se puede buscar.
  const doc = new jsPDF({ unit: "mm", format: "a4", compress: Boolean(fonts) });
  const custom = Boolean(fonts);
  if (fonts) {
    doc.addFileToVFS("Inter-Regular.ttf", toBase64(fonts.regular)); doc.addFont("Inter-Regular.ttf", "Inter", "normal");
    doc.addFileToVFS("Inter-Italic.ttf", toBase64(fonts.italic)); doc.addFont("Inter-Italic.ttf", "Inter", "italic");
    doc.addFileToVFS("Inter-Bold.ttf", toBase64(fonts.bold)); doc.addFont("Inter-Bold.ttf", "Inter", "bold");
    doc.addFileToVFS("Inter-SemiBold.ttf", toBase64(fonts.semibold)); doc.addFont("Inter-SemiBold.ttf", "InterSemi", "normal");
  }
  doc.setProperties({ title: model.title, subject: model.subtitle, creator: "COMPÁS", author: "COMPÁS · Planificación local de salud" });
  const ctx: Ctx = { doc, y: M.top, custom, toc: [] };

  cover(ctx, model);
  doc.addPage();
  ctx.y = M.top;

  const numbers = chapterNumbers(model.sections);
  model.sections.forEach((section, i) => {
    heading(ctx, section, numbers[i]);
    structured(ctx, section);
    let previousData = false;
    for (const p of section.paragraphs) {
      const b = bulletText(p);
      const d = b === undefined ? dataLine(p) : undefined;
      if (d) { if (!previousData) ctx.y += 1; dataRow(ctx, d.label, d.value); previousData = true; continue; }
      if (previousData) ctx.y += 2;
      previousData = false;
      if (b !== undefined) bullet(ctx, b); else paragraph(ctx, p);
    }
  });

  // Índice tras la portada: con muchas entradas, solo los capítulos.
  const entries = ctx.toc.length > 60 ? ctx.toc.filter((e) => e.level === 1) : ctx.toc;
  if (entries.length > 1) {
    const pages = tocPages(entries);
    for (let i = 0; i < pages; i++) doc.insertPage(2 + i);
    drawToc(ctx, entries, 2, pages);
  }
  headersAndFooters(ctx, model);
  return doc;
}
