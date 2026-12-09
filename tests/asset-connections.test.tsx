import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  DETERMINANTS, capacityPatterns, createConnection, validateConnection, withdrawConnection,
} from "../src/application/localiza-assets/assetConnections";
import { AssetConnectionsPanel } from "../src/ui/components/AssetConnectionsPanel";

const NOW = "2026-12-09T21:00:00.000Z";
const assets = [{ atomId: "a1", nombre: "Asociación de Mujeres ZAHRA" }, { atomId: "a2", nombre: "Punto Vuela" }];
const connect = (atomId: string, targetId: string, validate = true) => createConnection({
  municipalityId: "zagra", asset: assets.find(a => a.atomId === atomId)!, targetId,
  justification: "Reúne a mujeres mayores del municipio en actividades semanales.", by: "Técnico", validate, now: NOW,
});

describe("Conexiones entre activo y determinante (CONTRACT-ASSET-CAPACITY §4)", () => {
  it("el marco sigue el orden de lectura del Art. 4 quater", () => {
    expect(DETERMINANTS[0].label).toBe("Renta y su distribución");
    expect(DETERMINANTS.at(-1)?.label).toBe("Servicios sanitarios y sociales");
  });

  it("exige recurso, destino, justificación y autoría", () => {
    expect(() => createConnection({ municipalityId: "z", asset: assets[0], targetId: "determinante:convivencia", justification: " ", by: "T", validate: true })).toThrow(/justificación/);
    expect(() => createConnection({ municipalityId: "z", asset: assets[0], targetId: "inventado", justification: "x", by: "T", validate: true })).toThrow(/determinante o el tema/);
    expect(() => createConnection({ municipalityId: "z", asset: { atomId: "", nombre: "" }, targetId: "tema:alimentacion", justification: "x", by: "T", validate: true })).toThrow(/recurso/);
    expect(() => createConnection({ municipalityId: "z", asset: assets[0], targetId: "tema:alimentacion", justification: "x", by: " ", validate: true })).toThrow(/quién/);
  });

  it("solo las validadas cuentan en los patrones; retirar no borra el registro", () => {
    const proposed = connect("a1", "determinante:convivencia", false);
    expect(capacityPatterns([proposed], "zagra", assets).connected).toHaveLength(0);
    const valid = validateConnection(proposed, "Técnico", NOW);
    const patterns = capacityPatterns([valid, connect("a2", "tema:bienestar-emocional")], "zagra", assets);
    expect(patterns.connected.map(e => e.target.label)).toEqual(["Convivencia y soledad", "Bienestar emocional y salud mental"]);
    expect(patterns.determinantsWithoutAsset.map(d => d.id)).not.toContain("convivencia");
    expect(patterns.determinantsWithoutAsset).toHaveLength(DETERMINANTS.length - 1);
    expect(patterns.assetsWithoutConnection).toEqual([]);
    const withdrawn = withdrawConnection(valid, "Técnico", NOW);
    expect(withdrawn.status).toBe("retirada");
    expect(capacityPatterns([withdrawn], "zagra", assets).assetsWithoutConnection).toHaveLength(2);
  });

  it("excluye las conexiones de recursos ausentes sin borrar la declaración", () => {
    const valid = connect("a1", "determinante:convivencia");
    const patterns = capacityPatterns([valid], "zagra", [assets[1]]);
    expect(patterns.connected).toEqual([]);
    expect(patterns.unavailableConnections).toEqual([valid]);
    expect(patterns.determinantsWithoutAsset.map(d => d.id)).toContain("convivencia");
    expect(valid.status).toBe("validada");
    expect(capacityPatterns([valid], "zagra", assets).unavailableConnections).toEqual([]);
  });

  it("avisa de las conexiones excluidas incluso cuando no quedan recursos", () => {
    const html = renderToStaticMarkup(createElement(AssetConnectionsPanel, {
      municipalityId: "zagra", connections: [connect("a1", "determinante:convivencia")], localizaRecords: [], authorName: "Técnico",
    }));
    expect(html).toContain("1 conexiones validadas no se cuentan");
  });

  it("el panel muestra la lectura de capacidad y marca las hipótesis", () => {
    const html = renderToStaticMarkup(createElement(AssetConnectionsPanel, {
      municipalityId: "zagra", connections: [connect("a1", "determinante:convivencia")], localizaRecords: assets, authorName: "Técnico",
    }));
    expect(html).toContain("<strong>Convivencia y soledad</strong>: Asociación de Mujeres ZAHRA");
    expect(html).toContain("Recursos sin conexión validada (1):</strong> Punto Vuela");
    expect(html).toContain("Sin evidencia citada: hipótesis");
    expect(html).not.toContain("Declarar una conexión");
  });

  it("sin recursos de Localiza, el panel lo declara como laguna", () => {
    const html = renderToStaticMarkup(createElement(AssetConnectionsPanel, {
      municipalityId: "zagra", connections: [], localizaRecords: [], authorName: "Técnico",
    }));
    expect(html).toContain("no hay nada que conectar");
  });
});
