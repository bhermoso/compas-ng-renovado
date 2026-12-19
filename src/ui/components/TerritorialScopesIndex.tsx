import "./TerritorialScopesIndex.css";
import { useEffect, useState } from "react";
import {
  ALHAMA_MANCOMUNIDAD, DISTRICT_SOURCE, GRANADA_METROPOLITANO_DISTRICT, GRANADA_METROPOLITANO_MUNICIPALITIES,
  type RelasStatus,
} from "../../domain/territory/granadaMetropolitanoDistrict";
import {
  ALHAMA_MANCOMUNIDAD_LABEL, ALHAMA_MANCOMUNIDAD_OUTLINE, DISTRICT_MAP_LABEL_SIZE, DISTRICT_MAP_MUNICIPALITIES,
  DISTRICT_MAP_LOCAL_ENTITIES, DISTRICT_MAP_OUTLINE, DISTRICT_MAP_VIEWBOX, GRANADA_CITY_DISTRICTS, GRANADA_CITY_DISTRICT_LABEL_SIZE,
} from "../../domain/territory/granadaMetropolitanoMap";

interface Scope { id: string; name: string }

/** Situación RELAS tal como consta en la relación del Distrito. */
function relasLabel(status: RelasStatus): string {
  if (!status.relas) return "Sin adhesión a RELAS";
  return ["RELAS", status.phase && `fase ${status.phase}`,
    status.active === false ? `inactivo${status.inactiveSince ? ` desde ${status.inactiveSince.split("-").reverse().join("/")}` : ""}` : status.active ? "activo" : undefined,
    status.note].filter(Boolean).join(" · ");
}

type Geo = (typeof DISTRICT_MAP_MUNICIPALITIES)[number];
interface Place extends Geo { scopeId: string; name: string; detail: string; relas: boolean; mancomunidad: boolean }

function places(): Place[] {
  const manc = ALHAMA_MANCOMUNIDAD.members.map(m => ({ ...m, scopeId: ALHAMA_MANCOMUNIDAD.id, mancomunidad: true,
    detail: `Mancomunidad de ${ALHAMA_MANCOMUNIDAD.name}${m.localEntities?.length ? ` · ELA ${m.localEntities.join(", ")}` : ""} · ${relasLabel(m.status)}` }));
  const muni = GRANADA_METROPOLITANO_MUNICIPALITIES.map(m => ({ ...m, scopeId: m.id, mancomunidad: false,
    detail: `${m.nucleos?.length ? `Núcleos: ${m.nucleos.join(", ")} · ` : ""}${relasLabel(m.status)}` }));
  return [...muni, ...manc].flatMap(m => {
    const geo = DISTRICT_MAP_MUNICIPALITIES.find(g => g.ineCode === m.ineCode);
    return geo ? [{ ...geo, scopeId: m.scopeId, name: m.name, detail: m.detail, relas: m.status.relas, mancomunidad: m.mancomunidad }] : [];
  });
}
const PLACES = places();

/**
 * Ámbitos de COMPÁS en la portada (decisiones del responsable, 18/12/2026): arriba, un mapa pequeño
 * del Distrito Sanitario Granada Metropolitano; al pulsarlo, el mapa grande flotante con el nombre de
 * cada municipio y de la mancomunidad. Pulsar un municipio abre su expediente; los 8 de la
 * mancomunidad abren el expediente común.
 */
export function TerritorialScopesIndex({ scopes, activeId, onSelect }: {
  scopes: readonly Scope[];
  activeId?: string;
  onSelect: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const available = new Set(scopes.map(s => s.id));
  const onMap = PLACES.filter(p => available.has(p.scopeId));
  const mapped = new Set(onMap.map(p => p.scopeId));
  const others = scopes.filter(s => !mapped.has(s.id)).sort((a, b) => a.name.localeCompare(b.name, "es"));
  const active = onMap.find(p => p.scopeId === activeId);
  return (
    <nav className="tsi" aria-label={`Ámbitos de COMPÁS · ${GRANADA_METROPOLITANO_DISTRICT}`}>
      <button type="button" className="tsi__thumb" onClick={() => setOpen(true)} aria-haspopup="dialog"
        title={`Abrir el mapa del ${GRANADA_METROPOLITANO_DISTRICT}`}>
        <svg viewBox={DISTRICT_MAP_VIEWBOX} aria-hidden="true">
          <path className="tsi__outline" d={DISTRICT_MAP_OUTLINE} />
          <path className="tsi__manc" d={ALHAMA_MANCOMUNIDAD_OUTLINE} />
          {onMap.map(p => <circle key={p.ineCode} className={`tsi__pin${p.relas ? " is-relas" : ""}${p.scopeId === activeId ? " is-active" : ""}`} cx={p.x} cy={p.y} r={p.scopeId === activeId ? 14 : 8} />)}
        </svg>
      </button>
      <div className="tsi__side">
        <p className="tsi__caption">{GRANADA_METROPOLITANO_DISTRICT}</p>
        <p className="tsi__info">{active ? <><strong>{active.name}</strong> · {active.detail}</> : "Elige un municipio en el mapa."}</p>
        <p><button type="button" className="tsi__open accion accion--consulta" onClick={() => setOpen(true)}>Ver el mapa con todos los municipios</button></p>
        {others.length > 0 && <p className="tsi__others">{others.map(s =>
          <button key={s.id} type="button" className={`tsi__scope${s.id === activeId ? " is-active" : ""}`} onClick={() => onSelect(s.id)}>{s.name}</button>)}</p>}
      </div>
      {open && <DistrictMapDialog scopes={scopes} activeId={activeId} onSelect={onSelect} onClose={() => setOpen(false)} />}
    </nav>
  );
}

/** Mapa grande flotante del Distrito con el nombre de cada municipio y de la mancomunidad. */
export function DistrictMapDialog({ scopes, activeId, onSelect, onClose }: {
  scopes: readonly Scope[];
  activeId?: string;
  onSelect: (id: string) => void;
  onClose: () => void;
}) {
  const [hover, setHover] = useState<Place | undefined>();
  const available = new Set(scopes.map(s => s.id));
  const onMap = PLACES.filter(p => available.has(p.scopeId));
  const shown = hover ?? onMap.find(p => p.scopeId === activeId);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  const choose = (id: string) => { onClose(); onSelect(id); };
  const isOn = (p: Place) => p.scopeId === activeId || (hover !== undefined && p.scopeId === hover.scopeId);
  return (
    <div className="tsi__overlay" onClick={() => onClose()}>
      <div className="tsi__panel" role="dialog" aria-modal="true" aria-label={`Mapa del ${GRANADA_METROPOLITANO_DISTRICT}`} onClick={e => e.stopPropagation()}>
        <header className="tsi__panel-head">
          <div>
            <h2>{GRANADA_METROPOLITANO_DISTRICT}</h2>
            <p className="tsi__info">{shown ? <><strong>{shown.name}</strong> · {shown.detail}</> : "Pulsa un municipio para abrir su expediente."}</p>
          </div>
          <button type="button" className="tsi__close" onClick={() => onClose()} autoFocus>Cerrar</button>
        </header>
        <div className="tsi__scroll">
        <svg className="tsi__map" viewBox={DISTRICT_MAP_VIEWBOX} onMouseLeave={() => setHover(undefined)}>
          {onMap.map(p => <path key={"a" + p.ineCode} className={`tsi__area${p.mancomunidad ? " is-manc" : ""}${isOn(p) ? " is-on" : ""}`} d={p.d}
            onMouseEnter={() => setHover(p)} onClick={() => choose(p.scopeId)} />)}
          {/* Distritos municipales de Granada capital (Geogranada): abren el expediente de Granada. */}
          {available.has("granada") && GRANADA_CITY_DISTRICTS.map(d => <path key={"d" + d.name} className="tsi__distrito" d={d.d}
            onMouseEnter={() => setHover(onMap.find(p => p.scopeId === "granada"))} onClick={() => choose("granada")}><title>{`Granada · distrito ${d.name}`}</title></path>)}
          <path className="tsi__manc" d={ALHAMA_MANCOMUNIDAD_OUTLINE} />
          <path className="tsi__outline" d={DISTRICT_MAP_OUTLINE} />
          {onMap.filter(p => p.leader).map(p => <line key={"l" + p.ineCode} className="tsi__leader" x1={p.x} y1={p.y} x2={p.lx} y2={p.ly - DISTRICT_MAP_LABEL_SIZE * 0.35} />)}
          {onMap.map(p => (
            <g key={p.ineCode} role="button" tabIndex={0} aria-label={`${p.name}. ${p.detail}`}
              aria-current={p.scopeId === activeId ? "true" : undefined}
              className={`tsi__place${p.relas ? " is-relas" : ""}${isOn(p) ? " is-on" : ""}`}
              onMouseEnter={() => setHover(p)} onFocus={() => setHover(p)}
              onClick={() => choose(p.scopeId)}
              onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(p.scopeId); } }}>
              <circle cx={p.x} cy={p.y} r={3.6} />
              <text x={p.lx} y={p.ly} textAnchor={p.anchor} fontSize={DISTRICT_MAP_LABEL_SIZE}>{p.name}</text>
            </g>
          ))}
          {available.has("granada") && GRANADA_CITY_DISTRICTS.map(d => <text key={"dt" + d.name} className="tsi__distrito-label" x={d.x} y={d.y + GRANADA_CITY_DISTRICT_LABEL_SIZE * 0.35}
            textAnchor="middle" fontSize={GRANADA_CITY_DISTRICT_LABEL_SIZE}>{d.name}</text>)}
          {DISTRICT_MAP_LOCAL_ENTITIES.map(e => { const parent = onMap.find(p => p.ineCode === e.parentIneCode); return (
            <g key={e.name} className="tsi__ela" role="button" tabIndex={0} aria-label={`${e.name}, entidad local autónoma de ${parent?.name ?? ""}`}
              onClick={() => parent && choose(parent.scopeId)}
              onKeyDown={ev => { if (parent && (ev.key === "Enter" || ev.key === " ")) { ev.preventDefault(); choose(parent.scopeId); } }}>
              <rect x={e.x - 3} y={e.y - 3} width={6} height={6} transform={`rotate(45 ${e.x} ${e.y})`} />
              <text x={e.lx} y={e.ly} textAnchor={e.anchor} fontSize={DISTRICT_MAP_LABEL_SIZE - 1}>{e.name} (ELA)</text>
            </g>); })}
          <text className="tsi__manc-label" x={ALHAMA_MANCOMUNIDAD_LABEL.x} y={ALHAMA_MANCOMUNIDAD_LABEL.y} textAnchor="middle">Mancomunidad de {ALHAMA_MANCOMUNIDAD.name}</text>
        </svg>
        </div>
        <footer className="tsi__panel-foot">
          <span><span className="tsi__key is-relas" /> RELAS <span className="tsi__key" /> sin adhesión · línea discontinua: mancomunidad ({ALHAMA_MANCOMUNIDAD.members.length} municipios; ELA {ALHAMA_MANCOMUNIDAD.members.flatMap(m => m.localEntities ?? []).join(" y ")})</span>
          <span>Fuentes: {DISTRICT_SOURCE}; contornos municipales IGN (CC BY 4.0); distritos municipales de Granada: Ayuntamiento de Granada, IDE Geogranada (2004).</span>
        </footer>
      </div>
    </div>
  );
}
