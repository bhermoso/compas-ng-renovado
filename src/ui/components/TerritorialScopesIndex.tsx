import "./TerritorialScopesIndex.css";
import { useState } from "react";
import {
  ALHAMA_MANCOMUNIDAD, DISTRICT_SOURCE, GRANADA_METROPOLITANO_DISTRICT, GRANADA_METROPOLITANO_MUNICIPALITIES,
  type RelasStatus,
} from "../../domain/territory/granadaMetropolitanoDistrict";
import {
  ALHAMA_MANCOMUNIDAD_OUTLINE, DISTRICT_MAP_MUNICIPALITIES, DISTRICT_MAP_OUTLINE, DISTRICT_MAP_VIEWBOX,
} from "../../domain/territory/granadaMetropolitanoMap";

interface Scope { id: string; name: string }

/** Situación RELAS tal como consta en la relación del Distrito. */
function relasLabel(status: RelasStatus): string {
  if (!status.relas) return "Sin adhesión a RELAS";
  return ["RELAS", status.phase && `fase ${status.phase}`,
    status.active === false ? `inactivo${status.inactiveSince ? ` desde ${status.inactiveSince.split("-").reverse().join("/")}` : ""}` : status.active ? "activo" : undefined,
    status.note].filter(Boolean).join(" · ");
}

interface Place { ineCode: string; scopeId: string; name: string; detail: string; relas: boolean; d: string; x: number; y: number }

function places(): Place[] {
  const manc = ALHAMA_MANCOMUNIDAD.members.map(m => ({ ...m, scopeId: ALHAMA_MANCOMUNIDAD.id,
    detail: `Mancomunidad de ${ALHAMA_MANCOMUNIDAD.name}${m.localEntities?.length ? ` · ELA ${m.localEntities.join(", ")}` : ""} · ${relasLabel(m.status)}` }));
  const muni = GRANADA_METROPOLITANO_MUNICIPALITIES.map(m => ({ ...m, scopeId: m.id,
    detail: `${m.nucleos?.length ? `Núcleos: ${m.nucleos.join(", ")} · ` : ""}${relasLabel(m.status)}` }));
  return [...muni, ...manc].flatMap(m => {
    const geo = DISTRICT_MAP_MUNICIPALITIES.find(g => g.ineCode === m.ineCode);
    return geo ? [{ scopeId: m.scopeId, name: m.name, detail: m.detail, relas: m.status.relas, ...geo }] : [];
  });
}
const PLACES = places();

/**
 * Ámbitos de COMPÁS en la portada, arriba y sobre el mapa del Distrito Sanitario Granada
 * Metropolitano (decisión del responsable, 18/12/2026): un pequeño botón por municipio, en su
 * lugar. Los de la mancomunidad abren su expediente común. Pulsar abre el expediente.
 */
export function TerritorialScopesIndex({ scopes, activeId, onSelect }: {
  scopes: readonly Scope[];
  activeId?: string;
  onSelect: (id: string) => void;
}) {
  const [hover, setHover] = useState<Place | undefined>();
  const available = new Set(scopes.map(s => s.id));
  const onMap = PLACES.filter(p => available.has(p.scopeId));
  const mapped = new Set(onMap.map(p => p.scopeId));
  const others = scopes.filter(s => !mapped.has(s.id)).sort((a, b) => a.name.localeCompare(b.name, "es"));
  const active = onMap.filter(p => p.scopeId === activeId);
  const shown = hover ?? active[0];
  const labelled = [...new Map([...active, ...(hover ? [hover] : [])].map(p => [p.ineCode, p])).values()];
  return (
    <nav className="tsi" aria-label={`Ámbitos de COMPÁS · ${GRANADA_METROPOLITANO_DISTRICT}`}>
      <svg className="tsi__map" viewBox={DISTRICT_MAP_VIEWBOX} role="group" aria-label={`Mapa del ${GRANADA_METROPOLITANO_DISTRICT}`}
        onMouseLeave={() => setHover(undefined)}>
        {onMap.map(p => <path key={"a" + p.ineCode} className={`tsi__area${p.scopeId === activeId ? " is-active" : ""}`} d={p.d}
          onMouseEnter={() => setHover(p)} onClick={() => onSelect(p.scopeId)} />)}
        <path className="tsi__manc" d={ALHAMA_MANCOMUNIDAD_OUTLINE} />
        <path className="tsi__outline" d={DISTRICT_MAP_OUTLINE} />
        {onMap.map(p => (
          <g key={p.ineCode} role="button" tabIndex={0} aria-label={`${p.name}. ${p.detail}`}
            aria-current={p.scopeId === activeId ? "true" : undefined}
            className={`tsi__dot${p.relas ? " is-relas" : ""}${p.scopeId === activeId ? " is-active" : ""}`}
            onMouseEnter={() => setHover(p)} onFocus={() => setHover(p)} onBlur={() => setHover(undefined)}
            onClick={() => onSelect(p.scopeId)}
            onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelect(p.scopeId); } }}>
            <circle cx={p.x} cy={p.y} r={7} className="tsi__hit" />
            <circle cx={p.x} cy={p.y} r={3.2} />
            <title>{`${p.name} · ${p.detail}`}</title>
          </g>
        ))}
        {labelled.map(p => <text key={"t" + p.ineCode} className="tsi__label" x={p.x + 6} y={p.y + 4}>{p.name}</text>)}
      </svg>
      <div className="tsi__side">
        <p className="tsi__caption">{GRANADA_METROPOLITANO_DISTRICT}</p>
        <p className="tsi__info">{shown ? <><strong>{shown.name}</strong> · {shown.detail}</> : "Pulsa un municipio para abrir su expediente."}</p>
        <p className="tsi__legend"><span className="tsi__key is-relas" /> RELAS <span className="tsi__key" /> sin adhesión · línea discontinua: mancomunidad</p>
        {others.length > 0 && <p className="tsi__others">{others.map(s =>
          <button key={s.id} type="button" className={`tsi__scope${s.id === activeId ? " is-active" : ""}`} onClick={() => onSelect(s.id)}>{s.name}</button>)}</p>}
        <p className="tsi__source" title={`${DISTRICT_SOURCE}. Contornos: IGN, CC BY 4.0.`}>Fuente: Informe Semestral RELAS 2026 · contornos IGN</p>
      </div>
    </nav>
  );
}
