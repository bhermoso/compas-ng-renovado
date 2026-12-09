import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  candidateCounts, createCandidates, declareMatch, discardCandidate, parseCandidateRows, reopenCandidate,
} from "../src/application/localiza-assets/assetCandidates";
import { AssetCandidatesPanel } from "../src/ui/components/AssetCandidatesPanel";

const NOW = "2026-12-09T20:00:00.000Z";
const origin = { documentId: "doc-catalogo", documentTitle: "Catálogo anterior de recursos de Loja" };

describe("Candidatos pendientes de Localiza Salud (CONTRACT-ASSET-CAPACITY §3)", () => {
  it("lee filas con o sin cabecera, con tabulador, punto y coma o coma", () => {
    expect(parseCandidateRows("Nombre\tDescripción\tLocalizador\nCentro de día\tMayores\tfila 3\n\n")).toEqual([
      { name: "Centro de día", description: "Mayores", locator: "fila 3" },
    ]);
    expect(parseCandidateRows("Huerto vecinal;;p. 12\nPiscina municipal")).toEqual([
      { name: "Huerto vecinal", locator: "p. 12" }, { name: "Piscina municipal" },
    ]);
  });

  it("carga todos como pendientes, con origen, y omite repetidos del mismo documento", () => {
    const first = createCandidates({ municipalityId: "loja", origin, rows: parseCandidateRows("Centro de día\nPiscina"), existing: [], by: "Técnico", now: NOW });
    expect(first.created.map(c => c.status)).toEqual(["pendiente", "pendiente"]);
    expect(first.created[0].origin).toEqual(origin);
    const again = createCandidates({ municipalityId: "loja", origin, rows: parseCandidateRows("centro  de día\nBiblioteca"), existing: first.created, by: "Técnico", now: NOW });
    expect(again.created.map(c => c.name)).toEqual(["Biblioteca"]);
    expect(again.skipped).toBe(1);
  });

  it("exige autoría y documento de origen", () => {
    expect(() => createCandidates({ municipalityId: "loja", origin, rows: [{ name: "A" }], existing: [], by: " " })).toThrow(/quién/);
    expect(() => createCandidates({ municipalityId: "loja", origin: { documentId: "", documentTitle: "" }, rows: [{ name: "A" }], existing: [], by: "T" })).toThrow(/documento/);
  });

  it("la coincidencia y el descarte se declaran, se registran y se pueden deshacer", () => {
    const [candidate] = createCandidates({ municipalityId: "loja", origin, rows: [{ name: "Centro de día" }], existing: [], by: "Técnico", now: NOW }).created;
    const matched = declareMatch(candidate, { atomId: "atom-1", nombre: "Centro de Participación Activa" }, "Técnico", NOW);
    expect(matched.status).toBe("coincide");
    expect(matched.localizaRecord?.atomId).toBe("atom-1");
    const reopened = reopenCandidate(matched, "Técnico", NOW);
    expect(reopened.status).toBe("pendiente");
    expect(reopened.localizaRecord).toBeUndefined();
    expect(() => discardCandidate(reopened, " ", "Técnico")).toThrow(/motivo/);
    const discarded = discardCandidate(reopened, "Ya no existe", "Técnico", NOW);
    expect(discarded.discardReason).toBe("Ya no existe");
    expect(discarded.history.map(e => e.status)).toEqual(["pendiente", "coincide", "pendiente", "descartado"]);
    expect(candidateCounts([discarded, matched])).toEqual({ pendiente: 0, coincide: 1, descartado: 1 });
  });

  it("el panel cuenta por estado y no se edita sin permiso", () => {
    const { created } = createCandidates({ municipalityId: "loja", origin, rows: [{ name: "Centro de día", locator: "fila 3" }], existing: [], by: "Técnico", now: NOW });
    const html = renderToStaticMarkup(createElement(AssetCandidatesPanel, {
      municipalityId: "loja", candidates: created, documents: [{ id: origin.documentId, title: origin.documentTitle }],
      localizaRecords: [], authorName: "Técnico",
    }));
    expect(html).toContain("1 pendientes · 0 con coincidencia declarada · 0 descartados");
    expect(html).toContain("Centro de día");
    expect(html).toContain("Catálogo anterior de recursos de Loja · fila 3");
    expect(html).toContain("No cuentan como activos");
    expect(html).not.toContain("Cargar candidatos desde una tabla");
  });
});
