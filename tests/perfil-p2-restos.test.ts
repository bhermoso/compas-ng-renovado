import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { PROFILE_UPDATE_LABEL } from "../src/application/health-profile/profileUpdater";

describe("Perfil · restos de la fase 2 (28/11/2026)", () => {
  it("el Actualizador no rotula sus cambios con una versión retirada del contrato", () => {
    for (const label of Object.values(PROFILE_UPDATE_LABEL)) expect(label).not.toMatch(/contrato \d/);
    expect(PROFILE_UPDATE_LABEL.rotulos).toContain("Art. 4 quater");
  });

  it("«Gestión y versiones» no tiene secciones propias de un expediente", () => {
    const source = readFileSync("src/ui/components/ExternalProfileDashboard.tsx", "utf8");
    expect(source).not.toMatch(/zagra/i);
  });
});
