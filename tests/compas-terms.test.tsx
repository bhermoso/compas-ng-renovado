import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { COMPAS_TERMS } from "../src/domain/glossary/compasTerms";
import { CompasAssistantPanel } from "../src/ui/components/CompasAssistantPanel";

const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

describe("términos de COMPÁS explicados en la aplicación", () => {
  it("cada término tiene identificador único, definición y contrato de procedencia", () => {
    expect(new Set(COMPAS_TERMS.map(t => t.id)).size).toBe(COMPAS_TERMS.length);
    for (const t of COMPAS_TERMS) {
      expect(t.definition.length).toBeGreaterThan(20);
      expect(t.source).toMatch(/^Contrato/);
    }
  });

  it("el recorrido asistido explica sus términos en cada paso y reúne todos al final", () => {
    const html = renderToStaticMarkup(createElement(CompasAssistantPanel, {
      municipalityName: "Prueba", healthReport: true,
      profile: { title: "Perfil", pending: 0, total: 0, validated: false },
      planPreview: { applied: [] }, planValidated: 0, onOpen: () => {},
    }));
    expect(html).toContain("¿Qué significa?");
    expect(html).toContain("Términos de COMPÁS");
    for (const t of COMPAS_TERMS) expect(html).toContain(escape(t.definition));
  });
});
