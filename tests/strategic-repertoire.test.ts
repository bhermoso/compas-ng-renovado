import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { STRATEGIC_REPERTOIRE } from "../src/domain/strategy/StrategicRepertoire";
import { SUPPORT_DOCUMENTS } from "../src/domain/strategy/SupportDocuments";

// Texto de cada PDF que conserva COMPÁS, extraído con `pdftotext -raw`
// (docs/source-material/strategic-frameworks/texto/README.md).
const TEXT_DIR = "docs/source-material/strategic-frameworks/texto";

/** Normaliza solo lo que introduce la extracción: saltos de línea, guiones de corte y ligaduras. */
function normalize(text: string): string {
  return text
    .normalize("NFC")
    .replace(/­/g, "")
    .replace(/ﬁ/g, "fi").replace(/ﬂ/g, "fl")
    .replace(/(\p{L})-\s*\n\s*(\p{Ll})/gu, "$1$2")
    .replace(/[“”«»"]/g, "\"")
    .replace(/\s+/g, " ")
    .trim();
}

const texts = new Map<string, string>();
function documentText(id: string): string {
  if (!texts.has(id)) texts.set(id, normalize(readFileSync(`${TEXT_DIR}/${id}.txt`, "utf8")));
  return texts.get(id)!;
}

describe("Repertorio estratégico (CONTRACT-ACTION-PLAN-CATALOG §14)", () => {
  it("cada entrada cotejada con PDF aparece literalmente en el texto de su documento", () => {
    const missing = STRATEGIC_REPERTOIRE
      .filter((entry) => entry.verified === "pdf")
      .filter((entry) => !documentText(entry.document).includes(normalize(entry.text)))
      .map((entry) => entry.id);
    expect(missing).toEqual([]);
  });

  it("cada entrada remite a un documento del repositorio de documentación de apoyo y tiene identificador único", () => {
    const documents = new Set(SUPPORT_DOCUMENTS.map((d) => d.id));
    expect(STRATEGIC_REPERTOIRE.filter((entry) => !documents.has(entry.document)).map((e) => e.id)).toEqual([]);
    const ids = STRATEGIC_REPERTOIRE.map((entry) => entry.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("solo se coteja con PDF lo que COMPÁS conserva en PDF", () => {
    const inCompas = new Set(SUPPORT_DOCUMENTS.filter((d) => d.location.kind === "compas").map((d) => d.id));
    expect(STRATEGIC_REPERTOIRE.filter((entry) => (entry.verified === "pdf" || entry.verified === "pdf-visual") && !inCompas.has(entry.document)).map((e) => e.id)).toEqual([]);
  });

  it("ningún texto lleva comillas exteriores ni punto final añadidos", () => {
    expect(STRATEGIC_REPERTOIRE.filter((entry) => /^[«"]|[.»"]$/.test(entry.text)).map((e) => e.id)).toEqual([]);
  });
});
