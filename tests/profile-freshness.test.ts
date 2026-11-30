import { describe, expect, it } from "vitest";
import { inspectProfileFreshness } from "../src/application/health-profile/profileFreshness";
import type { ExternalHealthProfile, ExternalProfileLibrary } from "../src/domain/health-profile/ExternalHealthProfile";

const profile: ExternalHealthProfile = {
  schema: "compas-external-profile/v1", id: "p", municipalityId: "test", title: "Perfil revisión 1.0.0 · 01/01/2026",
  period: "2026", author: "Equipo", createdAt: "2026-01-01", status: "validated",
  summary: "", text: "Quién vive aquí", results: [], findings: [], areas: [], limitations: [], attachmentIds: [],
};
describe("control de vigencia del Perfil", () => {
  it("distingue expediente sin perfil de perfil actualizado", () => {
    const r = inspectProfileFreshness({ profiles: [], attachments: [] });
    expect(r.checks.every(c => c.state === "unavailable")).toBe(true);
  });
  it("detecta rótulos y falta de descarga sin mutar el expediente", () => {
    const library: ExternalProfileLibrary = { profiles: [profile], attachments: [], activeId: "p" };
    const before = JSON.stringify(library);
    const r = inspectProfileFreshness(library);
    expect(r.status).toBe("validated");
    expect(r.checks.find(c => c.kind === "rotulos")?.state).toBe("changes");
    expect(r.checks.find(c => c.kind === "indicadores")?.state).toBe("unavailable");
    expect(r.checks.find(c => c.kind === "cifras-conclusiones")?.state).toBe("unavailable");
    expect(JSON.stringify(library)).toBe(before);
  });
});
