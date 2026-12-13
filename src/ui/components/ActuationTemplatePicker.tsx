import { useEffect, useMemo, useState } from "react";
import type { ActuationTemplate } from "../../domain/agenda/ActuationTemplate";
import {
  catalogAmbitos, epvsaCatalogTree, listTemplates, templatePrograms,
} from "../../application/agenda/actuationTemplates";
import { HISTORIC_LINES } from "../../domain/agenda/historicEpvsaStructure";

interface Props {
  own: readonly ActuationTemplate[];
  onUse: (template: ActuationTemplate) => void;
  onRemoveOwn: (id: string) => void;
  onClose: () => void;
}

const SHOWN = 40;

/** Repositorio de actuaciones-tipo (CONTRACT-ACTUATION-TEMPLATES): buscar, elegir y adaptar. */
export function ActuationTemplatePicker({ own, onUse, onRemoveOwn, onClose }: Props) {
  const [query, setQuery] = useState("");
  const [program, setProgram] = useState("");
  const [origin, setOrigin] = useState<"" | "historico" | "propia" | "epvsa">("");
  const [confirmRemove, setConfirmRemove] = useState<string | null>(null);
  const [view, setView] = useState<"tree" | "list" | "strategic">("tree");
  // Otros instrumentos estratégicos: módulo aparte, cargado al abrir su vista.
  const [strategic, setStrategic] = useState<typeof import("../../application/agenda/strategicActionTemplates") | null>(null);
  const [instrument, setInstrument] = useState("");
  useEffect(() => {
    if (view !== "strategic" || strategic) return;
    let alive = true;
    void import("../../application/agenda/strategicActionTemplates").then((m) => { if (alive) setStrategic(m); });
    return () => { alive = false; };
  }, [view, strategic]);
  const groups = useMemo(() => strategic ? strategic.strategicTemplateGroups({ query, instrument }) : [], [strategic, query, instrument]);
  const [lineCode, setLineCode] = useState("");
  const [ambito, setAmbito] = useState("");
  const [programCode, setProgramCode] = useState("");
  const tree = useMemo(() => epvsaCatalogTree({ query, lineCode, ambito, programCode }), [query, lineCode, ambito, programCode]);
  const treeCount = tree.reduce((n, l) => n + l.programs.reduce((m, p) => m + p.templates.length, 0), 0);
  const treePrograms = useMemo(() => epvsaCatalogTree({}).flatMap((l) => l.programs.map((p) => ({ code: p.code, label: `${p.code} · ${p.shortName}` }))), []);
  const programs = useMemo(() => templatePrograms(own), [own]);
  const found = useMemo(() => listTemplates(own, { query, program, origin }), [own, query, program, origin]);
  const shown = found.slice(0, SHOWN);

  return (
    <section className="agenda-templates" aria-label="Repositorio de actuaciones-tipo">
      <header className="agenda-templates__header">
        <div>
          <p className="eyebrow">Repositorio</p>
          <h3>Actuaciones-tipo</h3>
        </div>
        <button type="button" onClick={onClose}>Cerrar</button>
      </header>
      <p className="panel-note">
        Elige una actuación-tipo para crear tu actuación a partir de ella y adáptala a tu municipio. La plantilla no cambia.
        Solo se ofrecen como actuaciones-tipo las intervenciones concretas que un municipio o su centro de salud pueden poner en marcha: un formato reconocible (taller, grupo, ruta, campaña, consulta, curso…) o un programa con nombre propio, de ámbito local o comunitario.
        Las de la EPVSA y de los demás instrumentos reproducen su texto literal, con su fuente y su página.
        El catálogo heredado del histórico no está verificado contra la EPVSA; las propias las crea el equipo desde la ficha de una actuación.
      </p>
      <div className="agenda-filters" role="group" aria-label="Vista del repositorio">
        <button type="button" aria-pressed={view === "tree"} onClick={() => setView("tree")}>Catálogo EPVSA por línea y programa</button>
        <button type="button" aria-pressed={view === "list"} onClick={() => setView("list")}>Lista (incluye fichas completas y propias)</button>
        <button type="button" aria-pressed={view === "strategic"} onClick={() => setView("strategic")}>Otros instrumentos estratégicos</button>
      </div>
      <div className="agenda-filters" role="search">
        <label><span className="agenda-sr">Buscar actuaciones-tipo</span>
          <input type="search" value={query} placeholder="Buscar: GRUSE, Puntos Vuela, taller…" onChange={(e) => setQuery(e.target.value)} />
        </label>
        {view === "strategic" ? (
          <label><span className="agenda-sr">Filtrar por instrumento</span>
            <select value={instrument} onChange={(e) => setInstrument(e.target.value)}>
              <option value="">Todos los instrumentos</option>
              {(strategic?.strategicInstrumentOptions() ?? []).map((i) => <option key={i.id} value={i.id}>{i.title}</option>)}
            </select>
          </label>
        ) : view === "list" ? (<>
          <label><span className="agenda-sr">Filtrar por programa</span>
            <select value={program} onChange={(e) => setProgram(e.target.value)}>
              <option value="">Todos los programas</option>
              {programs.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </label>
          <label><span className="agenda-sr">Filtrar por origen</span>
            <select value={origin} onChange={(e) => setOrigin(e.target.value as typeof origin)}>
              <option value="">Todas</option>
              <option value="epvsa">EPVSA, texto literal</option>
              <option value="propia">Propias</option>
              <option value="historico">Heredadas del histórico</option>
            </select>
          </label>
        </>) : (<>
          <label><span className="agenda-sr">Filtrar por línea estratégica</span>
            <select value={lineCode} onChange={(e) => setLineCode(e.target.value)}>
              <option value="">Todas las líneas</option>
              {HISTORIC_LINES.map((l) => <option key={l.code} value={l.code}>{l.code} · {l.name.length > 60 ? `${l.name.slice(0, 60)}…` : l.name}</option>)}
            </select>
          </label>
          <label><span className="agenda-sr">Filtrar por ámbito</span>
            <select value={ambito} onChange={(e) => setAmbito(e.target.value)}>
              <option value="">Todos los ámbitos</option>
              {catalogAmbitos().map((a) => <option key={a} value={a}>{a}</option>)}
            </select>
          </label>
          <label><span className="agenda-sr">Filtrar por programa del catálogo</span>
            <select value={programCode} onChange={(e) => setProgramCode(e.target.value)}>
              <option value="">Todos los programas</option>
              {treePrograms.map((p) => <option key={p.code} value={p.code}>{p.label}</option>)}
            </select>
          </label>
        </>)}
      </div>
      {view === "strategic" ? (
        !strategic ? <p className="panel-note" role="status">Cargando las acciones de los instrumentos estratégicos…</p> : <>
          <p className="panel-note" role="status">
            {groups.reduce((n, g) => n + g.templates.length, 0)} acciones-tipo de {groups.length} instrumentos, en su redacción literal, con su código, su página y el lugar que ocupan en la fuente.
            Lo que estos instrumentos formulan como objetivo u orientación, o corresponde a la planificación de la Consejería, el SAS o el Ministerio, no se ofrece aquí.
          </p>
          <div className="agenda-catalog">
            {groups.map((g) => (
              <details key={g.id} className="agenda-catalog__line" open={!!(query || instrument)}>
                <summary><strong>{g.title}</strong> <small>· ámbito {g.scope} · {g.templates.length} acciones</small></summary>
                <ul className="agenda-templates__list">
                  {g.templates.map((t) => (
                    <li key={t.id} className="agenda-templates__item">
                      <div>{t.code && <strong>{t.code}</strong>}<small style={{ whiteSpace: "pre-line" }}>{t.description}</small><small>{t.sourceLabel}</small></div>
                      <div className="agenda-templates__actions">
                        <button type="button" onClick={() => onUse(t)} aria-label={`Añadir a agenda: ${t.name}`}>➕ Añadir a agenda</button>
                      </div>
                    </li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
        </>
      ) : view === "tree" ? (
        <>
          <p className="panel-note" role="status">
            {treeCount} actuaciones-tipo del catálogo EPVSA en {tree.reduce((n, l) => n + l.programs.length, 0)} programas.
            Líneas y objetivos contrastados con el documento de la EPVSA. En cada programa van primero sus medidas literales, verificadas contra el PDF del programa, y después las actuaciones heredadas del histórico, no verificadas. Al añadir se abre la ficha para adaptarla; la línea queda
            indicada y el objetivo lo eliges tú.
          </p>
          <div className="agenda-catalog">
            {tree.map((line) => (
              <details key={line.code} className="agenda-catalog__line" open={!!(query || lineCode || ambito || programCode)}>
                <summary>
                  <strong>{line.code}</strong> {line.name} <small>· {line.programs.length} programas</small>
                </summary>
                <p className="agenda-catalog__objectives">
                  <strong>Objetivos estratégicos:</strong> {line.objectives.map((o) => o.code).join(" · ")}
                </p>
                {line.programs.map((prog) => (
                  <details key={prog.code} className="agenda-catalog__program" open={!!(query || programCode)}>
                    <summary>
                      <strong>{prog.code}</strong> {prog.shortName} <small>· {prog.ambito} · {prog.templates.length} actuaciones-tipo</small>
                    </summary>
                    <p className="agenda-catalog__objectives"><strong>Nombre completo:</strong> {prog.name}</p>
                    <p className="agenda-catalog__objectives">
                      <strong>Objetivos estratégicos vinculados:</strong> {prog.objectiveCodes.join(", ") || "sin vínculo en la fuente"}
                    </p>
                    <ul className="agenda-templates__list">
                      {prog.templates.map((t) => (
                        <li key={t.id} className="agenda-templates__item">
                          <div><strong>{t.code}</strong><small>{t.origin === "epvsa" ? t.description : t.name}</small>
                            <small>{t.origin === "epvsa" ? t.sourceLabel : "Heredada del histórico, no verificada"}</small></div>
                          <div className="agenda-templates__actions">
                            <button type="button" onClick={() => onUse(t)} aria-label={`Añadir a agenda: ${t.name}`}>➕ Añadir a agenda</button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </details>
                ))}
              </details>
            ))}
          </div>
        </>
      ) : (<>
      <p className="panel-note" role="status">{found.length} actuaciones-tipo{found.length > SHOWN ? `; se muestran las ${SHOWN} primeras, afina la búsqueda` : ""}.</p>
      <ul className="agenda-templates__list">
        {shown.map((t) => (
          <li key={t.id} className="agenda-templates__item">
            <div>
              <strong>{t.name}</strong>
              <small>{t.code ? `${t.code} · ` : ""}{t.program ?? ""}{t.origin === "propia" ? " · propia" : t.origin === "epvsa" ? " · EPVSA, texto literal" : " · heredada del histórico"}</small>
              {t.description && <small>{t.description}</small>}
              {t.indicator && <small>Indicador que le atribuía el histórico (solo referencia): {t.indicator}</small>}
              {t.evidenceBase && <small>Base citada por la fuente: {t.evidenceBase}</small>}
            </div>
            <div className="agenda-templates__actions">
              <button type="button" onClick={() => onUse(t)}>Usar y adaptar</button>
              {t.origin === "propia" && (confirmRemove === t.id
                ? <><button type="button" className="agenda-danger" onClick={() => { onRemoveOwn(t.id); setConfirmRemove(null); }}>Eliminar de verdad</button><button type="button" onClick={() => setConfirmRemove(null)}>Cancelar</button></>
                : <button type="button" onClick={() => setConfirmRemove(t.id)}>Eliminar</button>)}
            </div>
          </li>
        ))}
      </ul>
      </>)}
    </section>
  );
}
