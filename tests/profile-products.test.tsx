import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { ProfileResult } from "../src/domain/health-profile/ExternalHealthProfile";
import { domainOf, productDomains, sameDatum, shortSource } from "../src/application/health-profile/profileProducts";
import { ProfileCompactView } from "../src/ui/components/ProfileCompactView";
import { ProfileInfographic } from "../src/ui/components/ProfileInfographic";
import { externalProfileFixture } from "./helpers/externalProfileFixture";

const r = (p: Partial<ProfileResult>): ProfileResult => ({ id: p.id ?? "x", title: "Población", value: "843", unit: "personas", source: "Perfil de Salud Local de Zagra v0.1; [1] SIMA", page: "", period: "2025", caution: "", ...p });

describe("Perfil compacto e infográfico (18/12/2026)", () => {
  it("ordena por dominios del marco de determinantes y no repite el mismo dato", () => {
    const results = [
      r({ id: "a", topic: "Demografía" }),
      r({ id: "b", topic: "Territorio · población", title: "Población total" }),
      r({ id: "c", topic: "Territorio · condiciones de vida", title: "Educación superior", value: "14,41", unit: "%", comparisons: [{ label: "Provincia de Granada", value: 32.27 }, { label: "Andalucía", value: 28.61 }] }),
      r({ id: "d", topic: "Priorización ciudadana", title: "Priorización: Bienestar emocional", value: "84,8", unit: "%", caution: "Preferencias de participantes." }),
    ];
    expect(sameDatum(results[0], results[1])).toBe(true);
    expect(domainOf(results[2])).toBe("condiciones");
    const { domains, notes } = productDomains(results);
    expect(domains.map(d => d.id)).toEqual(["poblacion", "condiciones", "comunidad"]);
    expect(domains[0].rows).toHaveLength(1);
    expect(domains[1].rows[0].geo).toEqual({ provincia: 32.27, andalucia: 28.61 });
    expect(notes).toEqual(["Preferencias de participantes."]);
    expect(shortSource(results[0])).toBe("SIMA");
  });
  it("se pintan con el contenido del Perfil, sin colores de valoración", () => {
    const profile = externalProfileFixture();
    const compact = renderToStaticMarkup(createElement(ProfileCompactView, { profile, municipalityName: "Villa" }));
    const sheet = renderToStaticMarkup(createElement(ProfileInfographic, { profile, municipalityName: "Villa" }));
    expect(compact).toContain("versión compacta");
    expect(sheet).toContain("Perfil de Salud Local");
    expect(sheet).not.toMatch(/(peor|mejor) que/i);
  });
});
