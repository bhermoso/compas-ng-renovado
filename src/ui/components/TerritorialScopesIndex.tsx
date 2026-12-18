import "./TerritorialScopesIndex.css";
import {
  ALHAMA_MANCOMUNIDAD, DISTRICT_SOURCE, GRANADA_METROPOLITANO_DISTRICT, GRANADA_METROPOLITANO_MUNICIPALITIES,
  type RelasStatus,
} from "../../domain/territory/granadaMetropolitanoDistrict";

interface Scope { id: string; name: string }

/** Situación RELAS tal como consta en la relación del Distrito. */
function relasLabel(status: RelasStatus): string {
  if (!status.relas) return "Sin adhesión a RELAS";
  return ["RELAS", status.phase && `fase ${status.phase}`,
    status.active === false ? `inactivo${status.inactiveSince ? ` desde ${status.inactiveSince.split("-").reverse().join("/")}` : ""}` : status.active ? "activo" : undefined,
    status.note].filter(Boolean).join(" · ");
}

/**
 * Todos los ámbitos de COMPÁS en la portada, discretos y siempre visibles (decisión del
 * responsable, 18/12/2026). Pulsar un ámbito abre su expediente, como «Cambiar ámbito».
 */
export function TerritorialScopesIndex({ scopes, activeId, onSelect }: {
  scopes: readonly Scope[];
  activeId?: string;
  onSelect: (id: string) => void;
}) {
  const available = new Set(scopes.map(s => s.id));
  const collator = new Intl.Collator("es");
  const district = [
    { id: ALHAMA_MANCOMUNIDAD.id, name: ALHAMA_MANCOMUNIDAD.name, mancomunidad: true,
      title: `Mancomunidad: ${ALHAMA_MANCOMUNIDAD.members.map(m => `${m.name}${m.localEntities?.length ? ` (ELA ${m.localEntities.join(", ")})` : ""}`).join(", ")}. ${relasLabel(ALHAMA_MANCOMUNIDAD.members[0].status)}`,
      relas: ALHAMA_MANCOMUNIDAD.members.some(m => m.status.relas) },
    ...GRANADA_METROPOLITANO_MUNICIPALITIES.map(m => ({ id: m.id, name: m.name, mancomunidad: false,
      title: `INE ${m.ineCode}${m.nucleos?.length ? ` · núcleos: ${m.nucleos.join(", ")}` : ""} · ${relasLabel(m.status)}`, relas: m.status.relas })),
  ].filter(s => available.has(s.id)).sort((a, b) => collator.compare(a.name, b.name));
  const inDistrict = new Set(district.map(s => s.id));
  const others = scopes.filter(s => !inDistrict.has(s.id)).sort((a, b) => collator.compare(a.name, b.name));
  const item = (s: { id: string; name: string; title?: string; relas?: boolean; mancomunidad?: boolean }) => (
    <li key={s.id}>
      <button type="button" className={`tsi__scope${s.id === activeId ? " is-active" : ""}${s.relas ? " is-relas" : ""}`}
        title={s.title} aria-current={s.id === activeId ? "true" : undefined} onClick={() => onSelect(s.id)}>
        {s.name}{s.mancomunidad && <small> · mancomunidad de {ALHAMA_MANCOMUNIDAD.members.length} municipios; ELA {ALHAMA_MANCOMUNIDAD.members.flatMap(m => m.localEntities ?? []).join(" y ")}</small>}
      </button>
    </li>
  );
  return (
    <nav className="tsi" aria-label="Ámbitos de COMPÁS">
      <p className="tsi__head"><strong>{GRANADA_METROPOLITANO_DISTRICT}</strong> · {district.length} ámbitos · <span className="tsi__legend">en azul, adheridos a RELAS</span></p>
      <ul className="tsi__list">{district.map(item)}</ul>
      {others.length > 0 && <>
        <p className="tsi__head">Otros ámbitos</p>
        <ul className="tsi__list">{others.map(item)}</ul>
      </>}
      <p className="tsi__source">{DISTRICT_SOURCE}. Pasa el cursor sobre un ámbito para ver su situación RELAS.</p>
    </nav>
  );
}
