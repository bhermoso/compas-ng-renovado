/**
 * CONTRACT-PROFILE-UPDATER §12 bis — la vigilancia guarda una descarga completa y
 * prepara una revisión en borrador; nunca valida ni cambia la vigente.
 * Fixture de tests/profile-updater.test.ts (Alfacar, 2026-11-18).
 */
import { describe, expect, it } from "vitest";
import { AUTO_UPDATE_AUTHOR, planAutoUpdate, shouldSaveDownload } from "../src/application/health-profile/profileAutoUpdate";
import type { ExternalHealthProfile } from "../src/domain/health-profile/ExternalHealthProfile";
import type { TerritorialObservation, TerritorialStatisticsSnapshot } from "../src/domain/territorial-statistics/TerritorialStatistics";
import type { MunicipalityWorkspace } from "../src/domain/workspace";

const o = (indicatorId: string, level: TerritorialObservation["level"], territoryCode: string, territoryName: string, value: number | null, literal: string, sourceId: string, period = "2024"): TerritorialObservation =>
  ({ indicatorId, label: indicatorId, territoryCode, territoryName, level, period, value, literal, unit: "", sourceId });
const snapshot: TerritorialStatisticsSnapshot = {
  schema: "compas-territorial-statistics/v1", id: "s1", municipalityId: "alfacar", municipalityName: "Alfacar", ineCode: "18011",
  retrievedAt: "2026-11-18T07:59:00.000Z", catalogVersion: "2026-11-18", failures: [],
  sources: [
    { id: "ine-31025", provider: "INE", product: "Atlas de Distribución de Renta de los Hogares (INE)", table: "31025", title: "Indicadores de renta media y mediana", url: "u" },
    { id: "ine-53689", provider: "INE", product: "Atlas de Distribución de Renta de los Hogares (INE)", table: "53689", title: "Indicadores de renta media y mediana (ámbitos superiores)", url: "u" },
    { id: "ine-37698", provider: "INE", product: "Atlas de Distribución de Renta de los Hogares (INE)", table: "37698", title: "Índice de Gini y distribución de la renta P80/P20", url: "u" },
    { id: "badea-120971", provider: "IECA", product: "SIMA", table: "120971", title: "Tasa municipal de desempleo registrado", url: "u" },
  ],
  observations: [
    o("adrh-renta-neta-persona", "municipio", "18011", "Alfacar", 12924, "12.924", "ine-31025"),
    o("adrh-renta-neta-persona", "provincia", "18", "Granada", 13509, "13.509", "ine-53689"),
    o("adrh-renta-neta-persona", "andalucia", "01", "Andalucía", 13342, "13.342", "ine-53689"),
    o("adrh-renta-neta-persona", "seccion", "1801101001", "Alfacar sección 01001", 12907, "12.907", "ine-31025"),
    o("adrh-renta-neta-persona", "seccion", "1801101002", "Alfacar sección 01002", 11847, "11.847", "ine-31025"),
    o("adrh-gini", "municipio", "18011", "Alfacar", 28.3, "28,3", "ine-37698"),
    o("ieca-tasa-desempleo-registrado-mujeres", "municipio", "18011", "Alfacar", 19.3, "19,3%", "badea-120971", "2025"),
    o("ieca-tasa-desempleo-registrado-hombres", "municipio", "18011", "Alfacar", 12.4, "12,4%", "badea-120971", "2025"),
  ],
};
const text = [
  "PERFIL DE SALUD LOCAL", "Alfacar en datos", "Revisión 0.8.2 · 17/11/2026\nDocumento para revisión técnica", "Resumen. Texto del equipo.",
  "Quién vive aquí", "Texto de población del equipo.",
  "Panel de salud", "Resultados del Informe.", "Asma | 1.589,56 | 1.448,67",
  "Desigualdad", "Texto anterior de desigualdad.",
  "1. Punto de partida", "Punto de partida.",
  "2. Conclusiones", "C1. Una conclusión del equipo.",
  "7. Autoría y revisión", "Perfil elaborado por el equipo.",
  "Referencias", "1. Informe de salud.", "T31025. INE. Renta. Tabla 31025.",
  "Anexo C. Indicadores y comparaciones", "Desigualdad",
].join("\n\n");
const base: ExternalHealthProfile = {
  schema: "compas-external-profile/v1", id: "v082", municipalityId: "alfacar", title: "Perfil de Salud Local de Alfacar · revisión 0.8.2 · 17/11/2026",
  period: "Revisión 0.8.2 · 17/11/2026; demografía 2025", author: "", createdAt: "2026-11-17T10:00:00Z", status: "validated", validatedBy: "B", validatedAt: "2026-11-17T11:00:00Z",
  summary: "", text, findings: [], limitations: ["Limitación previa."], areas: [], attachmentIds: [],
  results: [{ id: "r1", title: "Renta neta media por persona", value: "12.924", unit: "euros", source: "INE", page: "", period: "2024", caution: "", topic: "Determinantes sociales", scale: "Municipio" }],
};
const library = { profiles: [base], attachments: [], activeId: "v082" };

const old: TerritorialStatisticsSnapshot = { ...snapshot, id: "s0", retrievedAt: "2026-11-01T00:00:00.000Z",
  observations: snapshot.observations.map(x => x.indicatorId === "adrh-gini" ? { ...x, value: 29.1, literal: "29,1" } : x) };
const fresh: TerritorialStatisticsSnapshot = { ...snapshot, id: "s2", retrievedAt: "2026-12-12T04:30:00.000Z" };
const ws = (lib = library, snaps = [old]) => ({
  municipality: { identity: { id: "alfacar", name: "Alfacar", ineCode: "18011" } }, updatedAt: "2026-12-01T00:00:00.000Z",
  externalProfileLibrary: lib, territorialStatistics: snaps, repository: { documents: [] },
}) as unknown as MunicipalityWorkspace;
const now = new Date("2026-12-12T04:40:00Z");

describe("actualización automática por la vigilancia", () => {
  it("guarda la unión fuente a fuente si aporta algo y no pierde nada", () => {
    expect(shouldSaveDownload(old, fresh, "18011", "alfacar")).toBe(true);
    // Una fuente caída que la guardada tampoco tenía: la unión tendría más fuentes sin respuesta.
    expect(shouldSaveDownload(old, { ...fresh, failures: [{ scope: "BADEA 1", message: "timeout" }] }, "18011", "alfacar")).toMatch(/No sustituye/);
    expect(shouldSaveDownload(fresh, { ...fresh, id: "s3", retrievedAt: "2026-12-13T00:00:00.000Z" }, "18011", "alfacar")).toMatch(/al día/);
    expect(shouldSaveDownload(old, fresh, "18022", "alfacar")).toMatch(/no corresponde/);
    expect(shouldSaveDownload({ ...old, failures: [{ scope: "INE", message: "Failed to fetch" }] }, { ...old, retrievedAt: fresh.retrievedAt }, "18011", "alfacar")).toBe(true);
  });

  it("guarda la descarga y prepara una revisión en borrador sin tocar la vigente", () => {
    const before = JSON.stringify(ws());
    const plan = planAutoUpdate(ws(), fresh, now, () => "auto");
    expect(JSON.stringify(ws())).toBe(before);
    expect(plan.savedDownload).toBe(true);
    expect(plan.workspace?.territorialStatistics).toEqual([{ ...fresh, sources: fresh.sources.map(x => ({ ...x, retrievedAt: fresh.retrievedAt })), retrievedBy: AUTO_UPDATE_AUTHOR }]);
    const lib = plan.workspace!.externalProfileLibrary!;
    expect(lib.activeId).toBe("v082");
    expect(lib.profiles.find(p => p.id === "v082")).toEqual(base);
    const draft = lib.profiles.find(p => p.id === "auto")!;
    expect(draft.status).toBe("review");
    expect(draft.revisionOf).toBe("v082");
    expect(draft.validatedAt).toBeUndefined();
    expect(draft.revisionLog?.at(-1)).toMatch(/vigilancia programada.*no es vigente hasta que se valide/);
    expect(plan.workspace!.updatedAt).toBe(now.toISOString());
    expect(plan.actions.join(" ")).toMatch(/Revisión preparada, pendiente de validar/);
  });

  it("no apila revisiones ni actúa sobre un Perfil en revisión", () => {
    const pending: ExternalHealthProfile = { ...base, id: "p1", revisionOf: "v082", status: "review", validatedAt: undefined, validatedBy: undefined };
    const p1 = planAutoUpdate(ws({ ...library, profiles: [base, pending] }), fresh, now, () => "auto");
    expect(p1.savedDownload).toBe(true);
    expect(p1.workspace!.externalProfileLibrary!.profiles).toHaveLength(2);
    expect(p1.actions.join(" ")).toMatch(/Ya hay una revisión pendiente/);
    const inReview = { ...library, profiles: [{ ...base, status: "review" as const }] };
    expect(planAutoUpdate(ws(inReview), fresh, now, () => "auto").actions.join(" ")).toMatch(/está en revisión/);
  });

  it("con la descarga al día y el Perfil al día no escribe nada", () => {
    const first = planAutoUpdate(ws(), fresh, now, () => "auto").workspace!;
    const validated = { ...first.externalProfileLibrary!, activeId: "auto", profiles: first.externalProfileLibrary!.profiles.map(p => p.id === "auto" ? { ...p, status: "validated" as const } : p) };
    const again = planAutoUpdate(ws(validated, first.territorialStatistics), { ...fresh, id: "s3", retrievedAt: "2026-12-13T04:30:00.000Z" }, now, () => "otra");
    expect(again.workspace).toBeUndefined();
    expect(again.actions.join(" ")).toMatch(/sigue al día/);
  });

  it("una consulta incompleta no guarda, pero la descarga ya guardada puede dar revisión", () => {
    const plan = planAutoUpdate(ws(library, [fresh]), { ...fresh, failures: [{ scope: "x", message: "y" }] }, now, () => "auto");
    expect(plan.savedDownload).toBe(false);
    expect(plan.workspace?.territorialStatistics).toEqual([fresh]);
    expect(plan.revisionTitle).toBeDefined();
  });
});
