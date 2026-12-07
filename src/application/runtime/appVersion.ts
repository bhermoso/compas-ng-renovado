/**
 * Versión de COMPÁS que ejecuta esta pestaña y versión publicada.
 *
 * La publicación (.github/workflows/deploy.yml) escribe el commit en la página
 * (`<meta name="compas-build-sha">`) y en `version.json`. La página se carga
 * una vez: si se publica una versión nueva con la pestaña abierta, la pestaña
 * sigue ejecutando la anterior hasta que se recarga.
 */

/** Commit de la versión que ejecuta esta pestaña; vacío fuera de la web publicada. */
export function runningAppVersion(doc: Pick<Document, "querySelector"> | undefined = globalThis.document): string {
  return doc?.querySelector('meta[name="compas-build-sha"]')?.getAttribute("content")?.trim() ?? "";
}

/** Commit publicado ahora mismo, o vacío si no se puede saber. */
export async function fetchPublishedAppVersion(baseUrl: string, fetcher: typeof fetch = fetch): Promise<string> {
  try {
    const response = await fetcher(`${baseUrl}version.json`, { cache: "no-store" });
    if (!response.ok) return "";
    const data: unknown = await response.json();
    const commit = typeof data === "object" && data !== null ? (data as { commit?: unknown }).commit : undefined;
    return typeof commit === "string" ? commit.trim() : "";
  } catch {
    return "";
  }
}

/** Hay una versión publicada distinta de la que se ejecuta. */
export function isNewerAppVersion(running: string, published: string): boolean {
  return Boolean(running && published && running !== published);
}

export const shortVersion = (commit: string) => commit.slice(0, 7);
