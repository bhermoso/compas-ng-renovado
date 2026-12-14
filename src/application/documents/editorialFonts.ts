/**
 * Tipografía de los documentos: Inter (SIL Open Font License, src/assets/fonts/OFL.txt), reducida a
 * los caracteres latinos. Se descarga solo al exportar, para no pesar en la carga de la aplicación.
 */
import regularUrl from "../../assets/fonts/Inter_400Regular.ttf?url";
import italicUrl from "../../assets/fonts/Inter_400Regular_Italic.ttf?url";
import semiboldUrl from "../../assets/fonts/Inter_600SemiBold.ttf?url";
import boldUrl from "../../assets/fonts/Inter_700Bold.ttf?url";
import regularFullUrl from "../../assets/fonts/Inter_400Regular_full.ttf?url";

export interface EditorialFonts {
  regular: Uint8Array;
  italic: Uint8Array;
  semibold: Uint8Array;
  bold: Uint8Array;
  /** Fuente completa para incrustar en Word: Word y LibreOffice no muestran bien la reducida. */
  regularFull?: Uint8Array;
}

let cache: Promise<EditorialFonts | undefined> | undefined;

/** Fuentes del documento; sin ellas (sin red o en pruebas), los documentos usan las fuentes estándar. */
export function loadEditorialFonts(): Promise<EditorialFonts | undefined> {
  cache ??= (async () => {
    try {
      const get = async (url: string) => new Uint8Array(await (await fetch(url)).arrayBuffer());
      const [regular, italic, semibold, bold, regularFull] = await Promise.all(
        [regularUrl, italicUrl, semiboldUrl, boldUrl, regularFullUrl].map(get));
      return { regular, italic, semibold, bold, regularFull };
    } catch {
      cache = undefined;
      return undefined;
    }
  })();
  return cache;
}

export function toBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  return btoa(binary);
}
