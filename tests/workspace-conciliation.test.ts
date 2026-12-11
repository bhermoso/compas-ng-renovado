import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { conciliateWorkspaces, differingSections } from "../src/application/workspace/workspaceConciliation";
import type { MunicipalityWorkspace } from "../src/domain/workspace";

const seed = JSON.parse(readFileSync("fixtures/seeds/compas-ng-workspace-atarfe.json", "utf8"));
const base: MunicipalityWorkspace = (seed.workspace ?? seed) as MunicipalityWorkspace;
const clone = (w: MunicipalityWorkspace): MunicipalityWorkspace => JSON.parse(JSON.stringify(w));
const profile = (id: string, status: "review" | "validated", extra: object = {}) =>
  ({ schema: "compas-external-profile/v1", id, municipalityId: base.municipality.identity.id, title: id, status, ...extra }) as never;

describe("conciliación del expediente con Firebase", () => {
  it("incorpora lo que solo cambió en Firebase y conserva lo local", () => {
    const local = clone(base); local.processMilestones = [{ id: "h1", title: "local" }] as never; local.updatedAt = "2026-12-11T10:00:00.000Z";
    const remote = clone(base); remote.territorialStatistics = [{ retrievedAt: "x" }] as never; remote.updatedAt = "2026-12-11T09:00:00.000Z";
    const r = conciliateWorkspaces(base, local, remote);
    expect(r.conflicts).toEqual([]);
    expect(r.incorporated).toEqual(["estadística territorial"]);
    expect(r.merged.processMilestones).toEqual(local.processMilestones);
    expect(r.merged.territorialStatistics).toEqual(remote.territorialStatistics);
    expect(r.merged.updatedAt).toBe("2026-12-11T10:00:00.000Z");
  });

  it("caso de la vigilancia: revisión nueva en Firebase y validación local en el mismo Perfil", () => {
    const lib = { profiles: [profile("v1", "review")], attachments: [], activeId: "v1" };
    const b = clone(base); b.externalProfileLibrary = lib as never;
    const local = clone(b); local.externalProfileLibrary = { ...lib, profiles: [profile("v1", "validated")] } as never;
    const remote = clone(b); remote.externalProfileLibrary = { ...lib, profiles: [profile("v1", "review"), profile("v2", "review", { revisionOf: "v1" })] } as never;
    const r = conciliateWorkspaces(b, local, remote);
    expect(r.conflicts).toEqual([]);
    expect(r.merged.externalProfileLibrary?.profiles.map(p => `${p.id}:${p.status}`)).toEqual(["v1:validated", "v2:review"]);
    expect(r.merged.externalProfileLibrary?.activeId).toBe("v1");
  });

  it("no resuelve en silencio una sección cambiada de forma distinta en los dos lados", () => {
    const local = clone(base); local.processMilestones = [{ id: "a" }] as never;
    const remote = clone(base); remote.processMilestones = [{ id: "b" }] as never;
    const r = conciliateWorkspaces(base, local, remote);
    expect(r.conflicts).toEqual(["hitos del proceso"]);
  });

  it("la misma versión del Perfil cambiada en los dos lados es conflicto", () => {
    const lib = { profiles: [profile("v1", "review")], attachments: [], activeId: "v1" };
    const b = clone(base); b.externalProfileLibrary = lib as never;
    const local = clone(b); local.externalProfileLibrary = { ...lib, profiles: [profile("v1", "validated")] } as never;
    const remote = clone(b); remote.externalProfileLibrary = { ...lib, profiles: [profile("v1", "review", { title: "otro" })] } as never;
    expect(conciliateWorkspaces(b, local, remote).conflicts).toEqual(["Perfil de Salud Local"]);
  });

  it("una sección eliminada en Firebase y sin cambios locales se elimina", () => {
    const b = clone(base); b.processMilestones = [{ id: "a" }] as never;
    const local = clone(b);
    const remote = clone(b); delete remote.processMilestones;
    const r = conciliateWorkspaces(b, local, remote);
    expect(r.conflicts).toEqual([]);
    expect("processMilestones" in r.merged).toBe(false);
  });

  it("sin cambios en Firebase no incorpora nada", () => {
    const local = clone(base); local.processMilestones = [{ id: "a" }] as never;
    const r = conciliateWorkspaces(base, local, clone(base));
    expect(r).toMatchObject({ incorporated: [], conflicts: [] });
    expect(r.merged.processMilestones).toEqual(local.processMilestones);
  });

  it("enumera las secciones distintas entre dos versiones, sin contar la fecha", () => {
    const a = clone(base); const b = clone(base); b.updatedAt = "otra"; b.processMilestones = [{ id: "x" }] as never;
    expect(differingSections(a, b)).toEqual(["hitos del proceso"]);
  });
});

describe("los originales de los documentos no son motivo de conflicto", () => {
  it("no cuentan como diferencia ni como conflicto", () => {
    const local = clone(base); local.documentOriginals = [{ documentId: "d1" }] as never;
    const remote = clone(base); remote.documentOriginals = [] as never;
    expect(differingSections(local, remote)).toEqual([]);
    expect(conciliateWorkspaces(base, local, remote).conflicts).toEqual([]);
  });
});
