import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const indexedDb = vi.hoisted(() => ({ result: true, calls: 0 }));
vi.mock("../src/infrastructure/persistence/indexed-db-workspace", () => ({
  loadAllWorkspacesFromIndexedDB: async () => [],
  saveWorkspaceToIndexedDB: async () => { indexedDb.calls++; return indexedDb.result; },
}));

import { persistWorkspaceInBrowser } from "../src/infrastructure/persistence/local-workspaces";
import type { MunicipalityWorkspace } from "../src/domain/workspace";

const workspace = {
  schemaVersion: "1.0.0",
  municipality: { identity: { id: "prueba", name: "Prueba" } },
  repository: { documents: [] },
  evidenceStore: { atoms: [] },
  updatedAt: "2026-12-10T12:00:00.000Z",
} as unknown as MunicipalityWorkspace;

function stubLocalStorage(full: boolean) {
  const store = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      if (full) throw new DOMException("cuota superada", "QuotaExceededError");
      store.set(k, v);
    },
    removeItem: (k: string) => store.delete(k),
    key: (i: number) => [...store.keys()][i] ?? null,
    get length() { return store.size; },
  });
  return store;
}

describe("H22 · guardar en el navegador antes de confirmar una validación", () => {
  beforeEach(() => { indexedDb.result = true; indexedDb.calls = 0; });
  afterEach(() => vi.unstubAllGlobals());

  it("con localStorage disponible guarda en él y también en la copia ampliada", async () => {
    const store = stubLocalStorage(false);
    expect(await persistWorkspaceInBrowser(workspace)).toBe("local");
    expect(store.has("compas-ng:workspace:prueba")).toBe(true);
    expect(indexedDb.calls).toBe(1);
  });

  it("con la cuota de localStorage agotada no falla si IndexedDB guarda", async () => {
    stubLocalStorage(true);
    expect(await persistWorkspaceInBrowser(workspace)).toBe("extended");
  });

  it("solo informa de fallo cuando no guarda ninguno de los dos", async () => {
    stubLocalStorage(true);
    indexedDb.result = false;
    expect(await persistWorkspaceInBrowser(workspace)).toBe("failed");
  });
});
