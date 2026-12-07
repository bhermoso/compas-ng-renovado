import { useEffect, useState } from "react";
import { fetchPublishedAppVersion, isNewerAppVersion, runningAppVersion, shortVersion } from "../../application/runtime/appVersion";

/** Cada cuánto se comprueba si hay una versión publicada nueva. */
const CHECK_INTERVAL_MS = 5 * 60 * 1000;

/**
 * Aviso de versión nueva: aparece cuando se ha publicado una versión distinta
 * de la que ejecuta la pestaña. Comprueba al abrir, cada cinco minutos y al
 * volver a la pestaña. Fuera de la web publicada no hace nada.
 */
export function AppVersionNotice() {
  const [published, setPublished] = useState("");
  const running = runningAppVersion();
  useEffect(() => {
    if (!running) return;
    let cancelled = false;
    const check = () => {
      if (document.visibilityState === "hidden") return;
      void fetchPublishedAppVersion(import.meta.env.BASE_URL).then(commit => {
        if (!cancelled && commit) setPublished(commit);
      });
    };
    check();
    const timer = window.setInterval(check, CHECK_INTERVAL_MS);
    document.addEventListener("visibilitychange", check);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, [running]);
  if (!isNewerAppVersion(running, published)) return null;
  return <div className="app-version-notice" role="status">
    <p>Hay una versión nueva de COMPÁS ({shortVersion(published)}). Esta pestaña ejecuta la {shortVersion(running)}. Guarda lo que estés editando y recarga para usarla.</p>
    <button type="button" className="tp-panel__open-btn" onClick={() => window.location.reload()}>Recargar</button>
  </div>;
}

/** Versión en uso, para el pie de página. */
export function AppVersionLabel() {
  const running = runningAppVersion();
  return <span className="app-version-label">{running ? `Versión ${shortVersion(running)}` : "Versión local de desarrollo"}</span>;
}
