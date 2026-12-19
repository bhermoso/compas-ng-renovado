import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { PlanDocument } from "../../domain/action-plan-catalog/PlanDocument";
import type { IndicatorWorksheet } from "../../domain/action-plan-catalog/IndicatorWorksheet";
import type { EvaluationRound } from "../../domain/evaluation";
import { buildCompactDashboard, DASHBOARD_TITLE, DASHBOARD_NOTE } from "../../application/evaluation/compactDashboard";
import "./CompactDashboard.css";

export function CompactDashboard({plan, worksheets = [], rounds = [], municipalityName}: {
  plan: PlanDocument; worksheets?: readonly IndicatorWorksheet[]; rounds?: readonly EvaluationRound[]; municipalityName: string;
}) {
  const [page,setPage] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const dashboard = useMemo(() => buildCompactDashboard(plan,worksheets,rounds,new Date().toISOString()), [plan,worksheets,rounds]);
  const maxPage = Math.max(0,Math.ceil(dashboard.rows.length / 8)-1);
  const shown = Math.min(page,maxPage);
  const rows = dashboard.rows.slice(shown*8,shown*8+8);
  const groups = [...new Set(rows.map(r => r.line))].map(line => ({line,rows:rows.filter(r=>r.line===line)}));
  // En otros municipios con una sola línea extensa, dividir en dos columnas sin ocultar indicadores.
  const columns = groups.length === 1 && rows.length > 4 ? [{...groups[0],rows:rows.slice(0,4)}, {...groups[0],rows:rows.slice(4)}] : groups;
  useEffect(() => {setPage(0)},[plan.generatedAt]);
  if(!dashboard.rows.length) return null;
  return <div className="compact-cmi-launch">
    <button className="primary-button accion accion--consulta" type="button" onClick={()=>dialog.current?.showModal()}>Ver cuadro de mando · {dashboard.rows.length} indicadores</button>
    <dialog ref={dialog} className="compact-cmi" aria-labelledby={titleId}>
      <header className="compact-cmi__header">
        <div><h2 id={titleId}>{DASHBOARD_TITLE} · {municipalityName}</h2><p>{dashboard.caption} · {dashboard.rows.length} indicadores</p></div>
        <button type="button" onClick={()=>dialog.current?.close()} aria-label="Cerrar cuadro de mando">Cerrar ×</button>
      </header>
      <div className="compact-cmi__grid">
        {columns.map(({line,rows:items},i)=><section className="compact-cmi__line" key={line+i}>
          <h3>{line}</h3>
          <div className="compact-cmi__labels"><span>Indicador</span><span>Base</span><span>Último</span><span>Estado</span></div>
          {items.map(row=><div className="compact-cmi__row" key={row.code}>
            <div className="compact-cmi__indicator"><small>{row.code} · {row.block}</small><strong>{row.indicator}</strong></div>
            <span className="compact-cmi__value">{row.baseline}</span>
            <span className="compact-cmi__value">{row.latest}{row.change!=="—" && <small className="compact-cmi__change">Δ {row.change}</small>}</span>
            <span className={`compact-cmi__state compact-cmi__state--${row.status ?? "pending"}`}>{row.state}</span>
          </div>)}
        </section>)}
      </div>
      <footer className="compact-cmi__footer">
        <small>{DASHBOARD_NOTE}</small>
        {maxPage>0 && <nav aria-label="Páginas de indicadores"><button type="button" disabled={shown===0} onClick={()=>setPage(shown-1)}>Anterior</button> <span>{shown+1} de {maxPage+1}</span> <button type="button" disabled={shown===maxPage} onClick={()=>setPage(shown+1)}>Siguiente</button></nav>}
      </footer>
    </dialog>
  </div>;
}
