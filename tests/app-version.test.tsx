import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { fetchPublishedAppVersion, isNewerAppVersion, runningAppVersion, shortVersion } from "../src/application/runtime/appVersion";
import { AppVersionLabel, AppVersionNotice } from "../src/ui/components/AppVersionNotice";

const doc = (sha?: string) => ({
  querySelector: (selector: string) => sha && selector === 'meta[name="compas-build-sha"]' ? { getAttribute: () => sha } : null,
}) as unknown as Document;

describe("versión de COMPÁS en la pestaña", () => {
  it("lee el commit que la publicación escribe en la página", () => {
    expect(runningAppVersion(doc("fd45ca71c2d2"))).toBe("fd45ca71c2d2");
    expect(runningAppVersion(doc())).toBe("");
    expect(runningAppVersion(undefined)).toBe("");
  });

  it("solo avisa cuando se conocen las dos versiones y son distintas", () => {
    expect(isNewerAppVersion("aaa", "bbb")).toBe(true);
    expect(isNewerAppVersion("aaa", "aaa")).toBe(false);
    expect(isNewerAppVersion("", "bbb")).toBe(false);
    expect(isNewerAppVersion("aaa", "")).toBe(false);
    expect(shortVersion("fd45ca71c2d27a99")).toBe("fd45ca7");
  });

  it("lee version.json sin caché y no falla si no se puede", async () => {
    let options: RequestInit | undefined;
    const ok = (async (_url: string, init?: RequestInit) => { options = init; return new Response(JSON.stringify({ commit: "bbb" })); }) as typeof fetch;
    expect(await fetchPublishedAppVersion("/compas-ng-renovado/", ok)).toBe("bbb");
    expect(options?.cache).toBe("no-store");
    expect(await fetchPublishedAppVersion("/", (async () => new Response("no", { status: 404 })) as typeof fetch)).toBe("");
    expect(await fetchPublishedAppVersion("/", (async () => { throw new Error("red"); }) as typeof fetch)).toBe("");
    expect(await fetchPublishedAppVersion("/", (async () => new Response("{}")) as typeof fetch)).toBe("");
  });

  it("fuera de la web publicada no muestra aviso y rotula la versión como local", () => {
    expect(renderToStaticMarkup(createElement(AppVersionNotice))).toBe("");
    expect(renderToStaticMarkup(createElement(AppVersionLabel))).toContain("Versión local de desarrollo");
  });
});
