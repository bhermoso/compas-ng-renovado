/** Motor editorial común de los documentos (Word y PDF), 14/12/2026. */
import { describe, it, expect } from "vitest";
import { Packer } from "docx";
import mammoth from "mammoth";
import { buildEditorialDocx } from "../src/application/documents/editorialDocx";
import { buildEditorialPdf } from "../src/application/documents/editorialPdf";
import { chapterNumbers, dataLine, presentText } from "../src/application/documents/editorialTheme";
import { agendaDocumentModel } from "../src/application/agenda/agendaDocument";
import { addManualActuation } from "../src/application/agenda/agendaActuations";
import type { PSLCDocumentModel } from "../src/application/psl-c-export/pslcDocumentModel";

const model: PSLCDocumentModel = {
  title: "Plan Local de Salud de Ejemplo", subtitle: "Documento de prueba", producto: "Plan Local de Salud", ambito: "Ejemplo · Granada",
  portada: ["Estado: borrador", "Texto libre de portada"],
  sections: [
    { title: "1. Identidad", level: 1, paragraphs: ["Primer párrafo del documento.", "Fuente: Padrón 2025", "• Elemento de lista"] },
    { title: "Datos", level: 2, kind: "table", table: { headers: ["Indicador", "Valor"], rows: [["Población", "840"]], nota: "Nota de la tabla." }, paragraphs: [] },
    { title: "2. Plan", level: 1, kind: "summaryCards", cards: [{ destacado: true, texto: "Mensaje destacado." }], paragraphs: ["Fecha: 2026-12-14T09:00:00Z"] },
  ],
  fileName: "ejemplo.docx",
};

describe("motor editorial", () => {
  it("respeta la numeración propia de los capítulos y numera los que no la traen", () => {
    expect(chapterNumbers(model.sections)).toEqual(["1", undefined, "2"]);
    expect(chapterNumbers([{ title: "Uno", level: 1 }, { title: "Dos", level: 1 }])).toEqual(["1", "2"]);
  });
  it("presenta las fechas ISO en formato de lectura y reconoce las líneas de datos", () => {
    expect(presentText("Fecha de versión: 2026-12-14T09:00:00Z")).toBe("Fecha de versión: 14/12/2026");
    expect(dataLine("Fuente: Padrón 2025")).toEqual({ label: "Fuente", value: "Padrón 2025" });
    expect(dataLine("Este párrafo no es una línea de datos, aunque tenga: dos puntos.")).toBeUndefined();
  });
  it("el PDF lleva portada, índice, el contenido del modelo y el pie con la paginación", () => {
    const pdf = buildEditorialPdf(model);
    const raw = pdf.output();
    expect(pdf.getNumberOfPages()).toBeGreaterThanOrEqual(3);
    for (const t of ["Plan Local de Salud de Ejemplo", "Identidad", "Primer p", "Mensaje destacado", "Nota de la tabla", "14/12/2026"]) expect(raw).toContain(t);
    expect(raw).not.toContain("1. Identidad");
  });
  it("el Word lleva el mismo contenido, editable", async () => {
    const { value } = await mammoth.extractRawText({ buffer: await Packer.toBuffer(buildEditorialDocx(model)) });
    for (const t of ["Plan Local de Salud de Ejemplo", "Identidad", "Primer párrafo del documento.", "Elemento de lista", "Población", "840", "Mensaje destacado.", "14/12/2026"]) expect(value).toContain(t);
  });
  it("la agenda se ordena por entornos y su ficha solo muestra lo que consta", () => {
    let list = addManualActuation([], { id: "a", municipalityId: "m", name: "Taller de marcha", setting: "comunitario", now: "2026-12-14T00:00:00Z" });
    list = addManualActuation(list, { id: "b", municipalityId: "m", name: "Consejo breve", setting: "sanitario", now: "2026-12-14T00:00:00Z" });
    const doc = agendaDocumentModel(list, [], { id: "m", name: "Municipio" }, "2026-12-14T00:00:00Z");
    expect(doc.sections.map((s) => s.title)).toEqual(["Resumen de la agenda", "Entorno sanitario", "Consejo breve", "Entorno comunitario", "Taller de marcha"]);
    expect(doc.sections[2].paragraphs).toEqual(["Estado: Planificada"]);
  });
});
