import { useEffect, useMemo, useState } from "react";
import type { ActuationTemplate } from "../../domain/agenda/ActuationTemplate";
import { AGENDA_SETTING_LABEL, type AgendaSetting } from "../../domain/agenda/AgendaActuation";
import {
  catalogAmbitos, epvsaCatalogTree, listTemplates, templatePrograms,
} from "../../application/agenda/actuationTemplates";
import { HISTORIC_LINES } from "../../domain/agenda/historicEpvsaStructure";
import { healthResourceOffers } from "../../application/agenda/healthSystemResourceTemplates";

interface Props {
  /** Con entorno: el que la persona elige al añadir; sin él, entra sin asignar. */
  onUse: (template: ActuationTemplate, setting?: AgendaSetting | null) => void;
  onClose: () => void;
  /** Códigos INE del expediente: los recursos sanitarios se ofrecen solo con ficha de Localiza Salud en ellos. */
  ineCodes?: readonly string[];
  municipalityName?: string;
}

const SHOWN = 40;

/** Repositorio de actuaciones-tipo (CONTRACT-ACTUATION-TEMPLATES): buscar, elegir y adaptar. */
export function ActuationTemplatePicker({ onUse, onClose, ineCodes = [], municipalityName = "el municipio" }: Props) {
  const [query, setQuery] = useState("");
  const [program, setProgram] = useState("");
  const [view, setView] = useState<"entornos" | "tree" | "list" | "strategic" | "recursos">("entornos");
  // Vista por entorno y área (15/12/2026): reúne la EPVSA y los demás instrumentos; se carga al abrirla.
  const [byEnv, setByEnv] = useState<typeof import("../../application/agenda/actionTypeCatalog") | null>(null);
  const [envSetting, setEnvSetting] = useState<AgendaSetting>("sanitario");
  useEffect(() => {
    if (view !== "entornos" || byEnv) return;
    let alive = true;
    void import("../../application/agenda/actionTypeCatalog").then((m) => { if (alive) setByEnv(m); });
    return () => { alive = false; };
  }, [view, byEnv]);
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
  const programs = useMemo(() => templatePrograms(), []);
  const found = useMemo(() => listTemplates({ query, program }), [query, program]);
  const shown = found.slice(0, SHOWN);
  const offers = useMemo(() => healthResourceOffers(ineCodes), [ineCodes]);
  const environments = useMemo(() => byEnv ? byEnv.catalogByEnvironment(offers.flatMap((o) => o.templates), query) : [], [byEnv, offers, query]);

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
        Todas reproducen la redacción literal de la EPVSA o de los demás instrumentos estratégicos, con su fuente y su página,
        salvo los recursos sanitarios de orientación comunitaria, que reproducen la ficha de Localiza Salud del municipio.
      </p>
      <div className="agenda-filters" role="group" aria-label="Vista del repositorio">
        <button type="button" aria-pressed={view === "entornos"} onClick={() => setView("entornos")}>Por entorno y área</button>
        <button type="button" aria-pressed={view === "tree"} onClick={() => setView("tree")}>Catálogo EPVSA por línea y programa</button>
        <button type="button" aria-pressed={view === "list"} onClick={() => setView("list")}>Lista de la EPVSA</button>
        <button type="button" aria-pressed={view === "strategic"} onClick={() => setView("strategic")}>Otros instrumentos estratégicos</button>
        <button type="button" aria-pressed={view === "recursos"} onClick={() => setView("recursos")}>Recursos sanitarios de orientación comunitaria</button>
      </div>
      {view === "entornos" ? (
        <EnvironmentCatalog environments={environments} loading={!byEnv} setting={envSetting} onSetting={setEnvSetting}
          query={query} onQuery={setQuery} onUse={onUse} />
      ) : view === "recursos" ? (<>
        <p className="panel-note" role="status">
          Actividades del sistema sanitario público en salud comunitaria que constan como activos en Localiza Salud.
          Se ofrecen solo donde Localiza Salud tiene la ficha del recurso en {municipalityName}, con su texto literal; la medida de los instrumentos estratégicos que lo respalda queda citada.
          {ineCodes.length ? ` Código INE consultado: ${ineCodes.join(", ")}.` : " El expediente no tiene código INE registrado ni descarga estadística con código: no se puede buscar su ficha."}
        </p>
        <div className="agenda-catalog">
          {offers.map(({ resource, templates }) => (
            <details key={resource.key} className="agenda-catalog__line" open>
              <summary><strong>{resource.name}</strong> <small>· {templates.length ? `${templates.length} ficha${templates.length > 1 ? "s" : ""} en ${municipalityName}` : `sin ficha en ${municipalityName}`}</small></summary>
              <p className="agenda-catalog__objectives"><strong>Respaldo:</strong> {resource.supports.map((s) => s.label).join(" · ")}</p>
              {templates.length === 0 ? (
                <p className="panel-note">Localiza Salud no tiene ficha de este recurso en {municipalityName} (consulta del 14/12/2026): no se ofrece como actuación-tipo.</p>
              ) : (
                <ul className="agenda-templates__list">
                  {templates.map((t) => (
                    <li key={t.id} className="agenda-templates__item">
                      <div><strong>{t.name}</strong><small>{t.description}</small><small>{t.population}</small><small>{t.sourceLabel}</small></div>
                      <div className="agenda-templates__actions">
                        <UseButtons template={t} onUse={onUse} />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </details>
          ))}
        </div>
      </>) : (<>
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
                        <UseButtons template={t} onUse={onUse} />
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
            Líneas y objetivos contrastados con el documento de la EPVSA. Cada programa ofrece sus medidas literales, verificadas contra el PDF del programa. Al añadir se abre la ficha para adaptarla; la línea queda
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
                          <div><strong>{t.code}</strong><small>{t.description}</small>
                            <small>{t.sourceLabel}</small></div>
                          <div className="agenda-templates__actions">
                            <UseButtons template={t} onUse={onUse} />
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
              <small>{t.code ? `${t.code} · ` : ""}{t.program ?? ""} · EPVSA, texto literal</small>
              {t.description && <small>{t.description}</small>}
              {t.indicator && <small>Indicador que le atribuía el histórico (solo referencia): {t.indicator}</small>}
              {t.evidenceBase && <small>Base citada por la fuente: {t.evidenceBase}</small>}
            </div>
            <div className="agenda-templates__actions">
              <UseButtons template={t} onUse={onUse} label="Usar y adaptar" />
            </div>
          </li>
        ))}
      </ul>
      </>)}
      </>)}
    </section>
  );
}

/** El entorno de la acción-tipo se elige con el botón: añadirla a su entorno o sin asignar (15/12/2026). */
function UseButtons({ template, onUse, label = "Añadir a agenda" }: { template: ActuationTemplate; onUse: Props["onUse"]; label?: string }) {
  const setting = template.suggestedSetting;
  if (!setting) return <button type="button" onClick={() => onUse(template, null)} aria-label={`${label}: ${template.name}`}>➕ {label}</button>;
  return <>
    <button type="button" onClick={() => onUse(template, setting)} aria-label={`Añadir al ${AGENDA_SETTING_LABEL[setting].toLowerCase()}: ${template.name}`}>➕ Añadir al {AGENDA_SETTING_LABEL[setting].toLowerCase()}</button>
    <button type="button" className="agenda-templates__secondary" onClick={() => onUse(template, null)} aria-label={`Añadir sin asignar entorno: ${template.name}`}>Sin asignar</button>
  </>;
}

/** Catálogo por entorno y área: cuatro entornos y, dentro de cada uno, las áreas temáticas (15/12/2026). */
function EnvironmentCatalog({ environments, loading, setting, onSetting, query, onQuery, onUse }: {
  environments: import("../../application/agenda/actionTypeCatalog").CatalogEnvironment[];
  loading: boolean; setting: AgendaSetting; onSetting: (s: AgendaSetting) => void;
  query: string; onQuery: (q: string) => void; onUse: Props["onUse"];
}) {
  if (loading) return <p className="panel-note" role="status">Cargando el catálogo…</p>;
  const current = environments.find((e) => e.setting === setting) ?? environments[0];
  return <div className="atc">
    <div className="agenda-filters" role="search">
      <label><span className="agenda-sr">Buscar actuaciones-tipo</span>
        <input type="search" value={query} placeholder="Buscar: GRUSE, lactancia, caminos escolares…" onChange={(e) => onQuery(e.target.value)} />
      </label>
    </div>
    <div className="atc__envs" role="tablist" aria-label="Entornos">
      {environments.map((e) => (
        <button key={e.setting} type="button" role="tab" aria-selected={e.setting === current.setting}
          className={`atc__env atc__env--${e.setting}${e.setting === current.setting ? " atc__env--on" : ""}`} onClick={() => onSetting(e.setting)}>
          <span className="atc__env-n">{e.count}</span>
          <span className="atc__env-label">{e.label}</span>
          <span className="atc__env-areas">{e.areas.length} {e.areas.length === 1 ? "área" : "áreas"}</span>
        </button>
      ))}
    </div>
    <div className="atc__areas" role="tabpanel" aria-label={current.label}>
      {current.areas.length === 0 && <p className="panel-note">Ninguna acción-tipo de este entorno coincide con la búsqueda.</p>}
      {current.areas.map((a) => (
        <details key={a.id} className="atc__area" open={!!query}>
          <summary><span className="atc__area-label">{a.label}</span><span className="atc__area-n">{a.templates.length}</span></summary>
          <ul className="agenda-templates__list">
            {a.templates.map((t) => (
              <li key={t.id} className="agenda-templates__item">
                <div><strong>{t.name}</strong><small>{t.sourceLabel}</small></div>
                <div className="agenda-templates__actions"><UseButtons template={t} onUse={onUse} /></div>
              </li>
            ))}
          </ul>
        </details>
      ))}
    </div>
  </div>;
}
