import { useMemo, useRef, useState } from "react";
import type { IndicatorWorksheet } from "../../domain/action-plan-catalog/IndicatorWorksheet";
import {
  ACTUATION_STATUSES, ACTUATION_STATUS_LABEL, AGENDA_SETTINGS, AGENDA_SETTING_LABEL,
  type AgendaActuation, type AgendaSetting,
} from "../../domain/agenda/AgendaActuation";
import {
  addManualActuation, buildActuationBoard, duplicateManualActuation,
  moveActuation, readActuation, removeActuation,
  agendaGaps, AGENDA_GAP_LABEL, type AgendaGap,
} from "../../application/agenda/agendaActuations";
import { ActuationFicha } from "./ActuationFicha";
import type { PlanIndicatorOption } from "../../application/action-plan/planIndicatorOptions";
import { ActuationTemplatePicker } from "./ActuationTemplatePicker";
import { agendaToCsv } from "../../application/agenda/agendaCsv";
import { findHistoricAgendas, importHistoricAgenda, type HistoricAgendaSource } from "../../application/agenda/historicAgendaImport";
import { instantiateTemplate } from "../../application/agenda/actuationTemplates";
import "./AgendaBoard.css";
import { ImplementationResources } from "./ImplementationResources";

interface Props {
  /** Lleva a la fase Plan de Acción desde el aviso de plan vacío. */
  onGoToPlan?: () => void;
  municipalityId: string;
  municipalityName: string;
  actuations: readonly AgendaActuation[];
  worksheets: readonly IndicatorWorksheet[];
  /** Indicadores de las líneas adoptadas del Plan: la ficha de la actuación declara a cuál contribuye. */
  planIndicators?: readonly PlanIndicatorOption[];
  onChange: (next: AgendaActuation[]) => void;
  /** Códigos INE del expediente (municipio o municipios de la mancomunidad). */
  ineCodes?: readonly string[];
  /** Abre esta ficha al montar (p. ej. desde la vista de Evaluación). */
  focusId?: string;
}

type Column = AgendaSetting | "unassigned";
const COLUMNS: { key: Column; label: string }[] = [
  { key: "unassigned", label: "Sin asignar" },
  ...AGENDA_SETTINGS.map((s) => ({ key: s as Column, label: AGENDA_SETTING_LABEL[s] })),
];
const toSetting = (c: Column): AgendaSetting | null => (c === "unassigned" ? null : c);
const newId = () => `act-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

export function AgendaBoard({ municipalityId, municipalityName, ineCodes, actuations, worksheets, onChange, focusId, onGoToPlan, planIndicators = [] }: Props) {
  // Sin actuaciones todavía, Implantación abre en el catálogo de actuaciones-tipo (13/12/2026).
  const [tab, setTab] = useState<"municipio" | "tipo">(() => actuations.length ? "municipio" : "tipo");
  const [yearFilter, setYearFilter] = useState("");
  const [settingFilter, setSettingFilter] = useState<"" | AgendaSetting>("");
  const [gapFilter, setGapFilter] = useState<"" | AgendaGap>("");
  const planCodes = useMemo(() => planIndicators.map((o) => o.code), [planIndicators]);
  const [openId, setOpenId] = useState<string | undefined>(focusId);
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState("");
  const [dragOver, setDragOver] = useState<Column | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"" | AgendaActuation["tracking"]["status"]>("");
  const [undo, setUndo] = useState<{ list: AgendaActuation[]; name: string } | null>(null);
  const dragId = useRef<string | null>(null);
  const histFile = useRef<HTMLInputElement | null>(null);
  const [histSources, setHistSources] = useState<HistoricAgendaSource[]>([]);
  const [histPick, setHistPick] = useState(0);

  const board = useMemo(() => buildActuationBoard(actuations), [actuations]);
  const opened = actuations.find((a) => a.id === openId);
  const now = () => new Date().toISOString();

  const dropOn = (column: Column, event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragOver(null);
    if (filtering) return;
    const id = dragId.current ?? event.dataTransfer.getData("text/plain");
    dragId.current = null;
    if (!id) return;
    const cards = Array.from(event.currentTarget.querySelectorAll<HTMLElement>("[data-actuation-id]"))
      .filter((el) => el.dataset.actuationId !== id);
    let index = cards.length;
    for (let i = 0; i < cards.length; i += 1) {
      const rect = cards[i].getBoundingClientRect();
      if (event.clientY < rect.top + rect.height / 2) { index = i; break; }
    }
    onChange(moveActuation(actuations, id, toSetting(column), index, now()));
  };

  const card = (a: AgendaActuation) => {
    const r = readActuation(a, worksheets);
    return (
      <article
        key={a.id}
        className={`agenda-card${r.orphan ? " agenda-card--orphan" : ""}${a.tracking.priority ? ` agenda-card--prio-${a.tracking.priority}` : ""}`}
        data-actuation-id={a.id}
        draggable={!filtering}
        onDragStart={(e) => { dragId.current = a.id; e.dataTransfer.setData("text/plain", a.id); e.dataTransfer.effectAllowed = "move"; }}
        onDragEnd={() => { dragId.current = null; setDragOver(null); }}
      >
        <div className="agenda-card__head">
          <button type="button" className="agenda-card__title" onClick={() => setOpenId(a.id)}>{r.name}</button>
          <details className="agenda-menu">
            <summary aria-label={`Más acciones de ${r.name}`}>⋮</summary>
            <div className="agenda-menu__list">
              <button className="accion accion--consulta" type="button" onClick={() => setOpenId(a.id)}>Ver y editar ficha</button>
              {!a.linkedAction && <button type="button" onClick={() => onChange(duplicateManualActuation(actuations, a.id, newId(), now()))}>Duplicar</button>}
              {confirmDelete === a.id ? (
                <>
                  <button type="button" className="agenda-danger accion accion--borrado" onClick={() => { setUndo({ list: [...actuations], name: r.name }); onChange(removeActuation(actuations, a.id)); setConfirmDelete(null); if (openId === a.id) setOpenId(undefined); }}>Eliminar de verdad</button>
                  <button type="button" onClick={() => setConfirmDelete(null)}>Cancelar</button>
                </>
              ) : (
                <button className="accion accion--borrado" type="button" onClick={() => setConfirmDelete(a.id)}>Eliminar</button>
              )}
            </div>
          </details>
        </div>
        <p className="agenda-card__badges">
          {a.identification.program && <span className="agenda-badge agenda-badge--program">{a.identification.program}</span>}
          {a.strategic.line && <span className="agenda-badge agenda-badge--line" title={`Línea de la Estrategia de Promoción de una Vida Saludable en Andalucía (EPVSA), no del Plan de Acción: ${a.strategic.line}`}>{/^LE\d+ · /.test(a.strategic.line) ? `EPVSA ${a.strategic.line.split(" · ")[0]}` : a.strategic.line}</span>}
          {a.identification.quarter && <span className="agenda-badge">{a.identification.quarter === "anual" ? "Todo el año" : a.identification.quarter}{a.identification.year ? ` ${a.identification.year}` : ""}</span>}
          <span className={`agenda-badge agenda-badge--status-${a.tracking.status}`}>{ACTUATION_STATUS_LABEL[a.tracking.status]}</span>
          {a.tracking.priority && <span className={`agenda-badge agenda-badge--prio-${a.tracking.priority}`}>Prioridad {a.tracking.priority}</span>}
          {a.linkedAction && <span className="agenda-badge">Plan de Acción</span>}
          {agendaGaps(a, planCodes).filter((g) => g !== "vinculo").map((g) => <span key={g} className="agenda-badge agenda-badge--gap">{AGENDA_GAP_LABEL[g]}</span>)}
        </p>
        {r.orphan && <p className="agenda-card__warn">Ya no figura en el plan.</p>}
        <label className="agenda-card__setting">
          <span className="agenda-sr">Entorno de {r.name}</span>
          <select value={a.setting ?? ""} onChange={(e) => onChange(moveActuation(actuations, a.id, (e.target.value || null) as AgendaSetting | null, 9999, now()))}>
            <option value="">Sin asignar</option>
            {AGENDA_SETTINGS.map((s) => <option key={s} value={s}>{AGENDA_SETTING_LABEL[s]}</option>)}
          </select>
        </label>
      </article>
    );
  };

  const norm = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const filtering = query.trim() !== "" || statusFilter !== "" || yearFilter !== "" || settingFilter !== "" || gapFilter !== "";
  const matches = (a: AgendaActuation) => {
    if (statusFilter && a.tracking.status !== statusFilter) return false;
    if (yearFilter && String(a.identification.year ?? "") !== yearFilter) return false;
    if (settingFilter && a.setting !== settingFilter) return false;
    if (gapFilter && !agendaGaps(a, planCodes).includes(gapFilter)) return false;
    const q = norm(query.trim());
    if (!q) return true;
    const r = readActuation(a, worksheets);
    return norm([r.name, r.description, r.responsible, r.population, a.identification.program, a.identification.mainTopic].filter(Boolean).join(" ")).includes(q);
  };
  const allItems = (c: Column) => (c === "unassigned" ? board.unassigned : board.columns[c]);
  const boardColumns = COLUMNS.filter((c) => c.key !== "unassigned" || allItems(c.key).length > 0);
  const items = (c: Column) => allItems(c).filter(matches);

  return (
    <section className="workspace-panel agenda">
      <div className="panel-header">
        <div>
          <p className="eyebrow">Implantación · {municipalityName}</p>
          <h2>Agenda anual · {municipalityName} {yearFilter || "2026-2030"}</h2>
        </div>
        <p className="panel-note">
          Registro de trabajo del equipo técnico. Cada actuación pertenece a un entorno que decide una persona:
          arrastra la tarjeta o usa el selector. El sistema no asigna entornos, trimestres ni prioridades.
        </p>
      </div>

      {planIndicators.length === 0 && (
        <div className="agenda-notice" role="note">
          <strong>Aviso: el Plan de Acción no tiene todavía indicadores incorporados.</strong>{" "}
          Puedes consultar la agenda anual y las actuaciones-tipo sin él. Para declarar a qué indicador contribuye cada actuación, incorpora antes los objetivos e indicadores de las líneas adoptadas.
          {onGoToPlan && <> <button type="button" onClick={onGoToPlan}>Ir al Plan de Acción</button></>}
        </div>
      )}

      <ImplementationResources />

      <div className="agenda-tabs" role="tablist" aria-label="Implantación">
        <button type="button" role="tab" aria-selected={tab === "tipo"} className={tab === "tipo" ? "agenda-tabs__tab agenda-tabs__tab--on" : "agenda-tabs__tab"} onClick={() => setTab("tipo")}>Catálogo de actuaciones-tipo · EPVSA y otros instrumentos</button>
        <button type="button" role="tab" aria-selected={tab === "municipio"} className={tab === "municipio" ? "agenda-tabs__tab agenda-tabs__tab--on" : "agenda-tabs__tab"} onClick={() => setTab("municipio")}>Agendas anuales · {municipalityName}</button>
      </div>

      {tab === "tipo" && (
        <ActuationTemplatePicker
          ineCodes={ineCodes}
          municipalityName={municipalityName}
          onClose={() => setTab("municipio")}
          onUse={(template, setting) => {
            const next = instantiateTemplate(actuations, template, { id: newId(), municipalityId, now: now(), setting: setting ?? null });
            onChange(next);
            setTab("municipio");
            setOpenId(next[next.length - 1].id);
            setMessage(`Actuación creada a partir de «${template.name}»${setting ? ` en el ${AGENDA_SETTING_LABEL[setting].toLowerCase()}` : ", sin entorno asignado"}. Adáptala a ${municipalityName}.`);
          }}
        />
      )}

      {tab === "municipio" && (<>
      <div className="agenda-toolbar">
        {creating ? (
          <form className="agenda-new" onSubmit={(e) => {
            e.preventDefault();
            const next = addManualActuation(actuations, { id: newId(), municipalityId, name: newName, now: now() });
            if (next.length === actuations.length) return;
            onChange(next);
            setNewName(""); setCreating(false); setOpenId(next[next.length - 1].id);
          }}>
            <label><span className="agenda-sr">Nombre de la actuación</span>
              <input autoFocus type="text" value={newName} placeholder="Nombre de la actuación" onChange={(e) => setNewName(e.target.value)} />
            </label>
            <button type="submit" disabled={!newName.trim()}>Crear</button>
            <button type="button" onClick={() => { setCreating(false); setNewName(""); }}>Cancelar</button>
          </form>
        ) : (
          <button type="button" className="agenda-primary" onClick={() => setCreating(true)}>Nueva actuación</button>
        )}
        <button type="button" onClick={() => setTab("tipo")}>Desde actuación-tipo</button>
        <button className="accion accion--consulta" type="button" disabled={actuations.length === 0} onClick={() => {
          const blob = new Blob([agendaToCsv(actuations, worksheets)], { type: "text/csv;charset=utf-8" });
          const link = document.createElement("a");
          link.href = URL.createObjectURL(blob);
          link.download = `agenda_${municipalityId}_${now().slice(0, 10)}.csv`;
          document.body.appendChild(link); link.click(); link.remove();
          setTimeout(() => URL.revokeObjectURL(link.href), 1000);
        }}>Exportar CSV</button>
        {(["docx", "pdf"] as const).map((format) => (
          <button className="accion accion--consulta" key={format} type="button" disabled={actuations.length === 0} onClick={async () => {
            setMessage(`Preparando la agenda en ${format === "docx" ? "Word" : "PDF"}…`);
            try {
              const [{ agendaDocumentModel }, { downloadEditorialDocument }] = await Promise.all([
                import("../../application/agenda/agendaDocument"), import("../../application/documents/editorialDownload")]);
              await downloadEditorialDocument(agendaDocumentModel(actuations, worksheets, { id: municipalityId, name: municipalityName }, now()), format);
              setMessage(`Agenda descargada en ${format === "docx" ? "Word" : "PDF"}.`);
            } catch { setMessage("No se pudo preparar el documento de la agenda. Inténtalo de nuevo."); }
          }}>{format === "docx" ? "Descargar en Word" : "Descargar en PDF"}</button>
        ))}
        <button type="button" onClick={() => histFile.current?.click()}>Importar agenda del histórico (.json)</button>
        <input ref={histFile} type="file" accept=".json,application/json" hidden aria-label="Copia .json del COMPÁS histórico" onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file) return;
          void file.text().then((text) => {
            const found = findHistoricAgendas(text);
            if (found.length === 0) { setHistSources([]); setMessage("El fichero no contiene ninguna agenda del COMPÁS histórico (ruta estrategias/…/municipios/…/agendas)."); return; }
            setHistSources(found); setHistPick(0); setMessage(null);
          });
        }} />
        {histSources.length > 0 && (
          <span className="agenda-import">
            <label><span className="agenda-sr">Agenda a importar</span>
              <select value={histPick} onChange={(e) => setHistPick(Number(e.target.value))}>
                {histSources.map((h, i) => <option key={i} value={i}>{(h.municipality || "Agenda del fichero")} · {h.actuations.length} actuaciones</option>)}
              </select>
            </label>
            <button type="button" onClick={() => {
              const src = histSources[histPick];
              const out = importHistoricAgenda(actuations, src.actuations, { municipalityId, now: now(), newId });
              onChange(out.list);
              setHistSources([]);
              setMessage(`${out.report.added} actuaciones importadas del histórico${out.report.skipped ? `; ${out.report.skipped} sin nombre, no importadas` : ""}. ${out.report.unmapped.length ? `Valores que NG no representa (${out.report.unmapped.length}) se han dejado vacíos o pasado a notas.` : ""} Se añaden a las existentes; revisa entornos y datos.`);
            }}>Importar</button>
            <button type="button" onClick={() => setHistSources([])}>Cancelar</button>
          </span>
        )}
      </div>
      <div className="agenda-filters" role="search">
        <label><span className="agenda-sr">Filtrar por año</span>
          <select value={yearFilter} onChange={(e) => setYearFilter(e.target.value)}>
            <option value="">Todos (2026-2030)</option>
            {[2026, 2027, 2028, 2029, 2030].map((y) => <option key={y} value={String(y)}>{y}</option>)}
          </select>
        </label>
        <label><span className="agenda-sr">Filtrar por entorno</span>
          <select value={settingFilter} onChange={(e) => setSettingFilter(e.target.value as typeof settingFilter)}>
            <option value="">Todos los entornos</option>
            {AGENDA_SETTINGS.map((x) => <option key={x} value={x}>{AGENDA_SETTING_LABEL[x]}</option>)}
          </select>
        </label>
        <label><span className="agenda-sr">Buscar actuaciones</span>
          <input type="search" value={query} placeholder="Buscar por nombre, responsable, población…" onChange={(e) => setQuery(e.target.value)} />
        </label>
        <label><span className="agenda-sr">Filtrar por estado</span>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}>
            <option value="">Todos los estados</option>
            {ACTUATION_STATUSES.map((s) => <option key={s} value={s}>{ACTUATION_STATUS_LABEL[s]}</option>)}
          </select>
        </label>
        <span className="agenda-total" role="status">{COLUMNS.reduce((n, c) => n + items(c.key).length, 0)} {COLUMNS.reduce((n, c) => n + items(c.key).length, 0) === 1 ? "actuación" : "actuaciones"}</span>
        {filtering && <button className="accion accion--borrado" type="button" onClick={() => { setQuery(""); setStatusFilter(""); setYearFilter(""); setSettingFilter(""); setGapFilter(""); }}>Quitar filtros</button>}
        {filtering && <span className="panel-note" role="status">{COLUMNS.reduce((n, c) => n + items(c.key).length, 0)} de {actuations.length} actuaciones. Con filtro activo, mueve las tarjetas con el selector de entorno.</span>}
      </div>
      </>)}
      {message && <p role="status" aria-live="polite" className="panel-note">{message}</p>}
      {undo && (
        <p role="status" className="panel-note agenda-undo">
          «{undo.name}» eliminada.{" "}
          <button type="button" onClick={() => { onChange(undo.list); setUndo(null); setMessage("Eliminación deshecha."); }}>Deshacer</button>{" "}
          <button className="accion accion--borrado" type="button" onClick={() => setUndo(null)}>Descartar aviso</button>
        </p>
      )}

      {tab === "municipio" && (<>
      {/* Una columna por entorno (15/12/2026). «Sin asignar» solo aparece si alguna actuación está sin
          entorno; el tablero desplaza dentro de su marco para que el rótulo de cada columna quede a la vista. */}
      {(() => {
        // Agenda y no catálogo (15/12/2026): cuántas actuaciones vivas no tienen vínculo, responsable o fecha.
        const counts = (["vinculo", "responsable", "fecha"] as const).map((g) => [g, actuations.filter((a) => agendaGaps(a, planCodes).includes(g)).length] as const);
        if (!counts.some(([, n]) => n)) return null;
        return <div className="agenda-gaps" role="group" aria-label="Actuaciones por concretar">
          <span className="agenda-gaps__title">Por concretar</span>
          {counts.map(([g, n]) => n > 0 && (
            <button key={g} type="button" aria-pressed={gapFilter === g} onClick={() => setGapFilter(gapFilter === g ? "" : g)}>
              <strong>{n}</strong> {AGENDA_GAP_LABEL[g].toLowerCase()}
            </button>
          ))}
        </div>;
      })()}
      <div className="agenda-board" style={{ gridTemplateColumns: `repeat(${boardColumns.length}, minmax(190px, 1fr))` }}>
        {boardColumns.map(({ key, label }) => (
          <div
            key={key}
            className={`agenda-column agenda-column--${key}${dragOver === key ? " agenda-column--over" : ""}`}
            onDragOver={(e) => { e.preventDefault(); setDragOver(key); }}
            onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragOver(null); }}
            onDrop={(e) => dropOn(key, e)}
          >
            <header><h3>{label}</h3><span className="agenda-count">{filtering ? `${items(key).length}/${allItems(key).length}` : items(key).length}</span></header>
            <div className="agenda-column__body">
              {items(key).length === 0 && <p className="agenda-empty">{filtering && allItems(key).length > 0 ? "Ninguna coincide con el filtro" : "Sin actuaciones. Arrastra aquí una tarjeta o crea una nueva."}</p>}
              {items(key).map(card)}
            </div>
          </div>
        ))}
      </div>

      <details className="agenda-timeline">
        <summary>Vista cronológica</summary>
        {(() => {
          const rows = COLUMNS.flatMap((c) => items(c.key));
          const keyOf = (a: AgendaActuation) => (a.identification.year ? `${a.identification.year} · ${a.identification.quarter === "anual" ? "Todo el año" : a.identification.quarter ?? "sin trimestre"}` : "Sin fecha");
          const groups = new Map<string, AgendaActuation[]>();
          rows.forEach((a) => groups.set(keyOf(a), [...(groups.get(keyOf(a)) ?? []), a]));
          const keys = [...groups.keys()].sort((x, y) => (x === "Sin fecha" ? 1 : y === "Sin fecha" ? -1 : x.localeCompare(y)));
          if (keys.length === 0) return <p className="agenda-empty">No hay actuaciones que mostrar.</p>;
          return keys.map((k) => (
            <section key={k} className="agenda-timeline__group">
              <h4>{k} <span className="agenda-count">{groups.get(k)!.length}</span></h4>
              <ul>
                {groups.get(k)!.map((a) => (
                  <li key={a.id}>
                    <button type="button" className="agenda-timeline__item" onClick={() => setOpenId(a.id)}>{readActuation(a, worksheets).name}</button>
                    <span className="agenda-count">{a.setting ? AGENDA_SETTING_LABEL[a.setting] : "Sin asignar"} · {ACTUATION_STATUS_LABEL[a.tracking.status]}</span>
                  </li>
                ))}
              </ul>
            </section>
          ));
        })()}
      </details>
      </>)}

      {opened && (
        <ActuationFicha
          key={opened.id}
          actuation={opened}
          worksheets={worksheets}
          planIndicators={planIndicators}
          onClose={() => setOpenId(undefined)}
          onSave={(next) => {
            const moved = next.setting !== opened.setting;
            let list = actuations.map((a) => (a.id === next.id ? { ...next, setting: opened.setting, order: opened.order, updatedAt: now() } : a));
            if (moved) list = moveActuation(list, next.id, next.setting, 9999, now());
            onChange(list);
            setMessage("Ficha guardada.");
          }}
        />
      )}
    </section>
  );
}
