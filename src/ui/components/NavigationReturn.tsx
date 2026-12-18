import { useEffect, useState } from "react";
import "./NavigationReturn.css";

/**
 * Volver (CONTRACT-INTERNAL-LINKS §3): al lugar de partida de un salto, con su posición de lectura,
 * y al inicio de la pantalla cuando se ha perdido de vista.
 */
export function NavigationReturn({ originLabel, onBack }: { originLabel?: string; onBack: () => void }) {
  const [farDown, setFarDown] = useState(false);
  useEffect(() => {
    const onScroll = () => setFarDown(window.scrollY > 700);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  if (!originLabel && !farDown) return null;
  return <nav className="nav-return" aria-label="Volver">
    {originLabel && <button type="button" onClick={onBack}>← Volver a {originLabel}</button>}
    {farDown && <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>↑ Volver arriba</button>}
  </nav>;
}
