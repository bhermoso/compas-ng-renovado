import { describe, expect, it } from "vitest";
import { inspectProfileFreshness, diagnoseProfileMaintenance, makeExternalUpdateBrief } from "../src/application/health-profile/profileFreshness";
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

describe("mantenimiento integrado",()=>{
  it("no certifica vigencia sin consulta oficial y no modifica el expediente",()=>{
    const library:ExternalProfileLibrary={profiles:[profile],attachments:[],activeId:"p"};
    const before=JSON.stringify(library);
    const a=diagnoseProfileMaintenance(library,undefined);
    expect(a.state).toBe("review");
    expect(a.mustDownload).toBe(true);
    expect(a.recommended).toContain("rotulos");
    expect(diagnoseProfileMaintenance(library,undefined)).toEqual(a);
    const brief=makeExternalUpdateBrief(library,undefined,undefined,a,"2026-11-30");
    expect(brief?.baseTitle).toBe(profile.title);
    expect(brief?.prompt).toContain("Firebase");
    expect(brief?.prompt).toContain("compas-profile-text-package/v1");
    expect(JSON.stringify(library)).toBe(before);
  });
  it("no propone autoría para un perfil inexistente",()=>{
    const lib:ExternalProfileLibrary={profiles:[],attachments:[]};
    const d=diagnoseProfileMaintenance(lib,undefined);
    expect(d.state).toBe("no-profile");
    expect(makeExternalUpdateBrief(lib,undefined,undefined,d,"2026-11-30")).toBeUndefined();
  });
});
