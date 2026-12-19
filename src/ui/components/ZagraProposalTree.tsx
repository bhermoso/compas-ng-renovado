import { formatZagraSelection, initialZagraSelection, ZAGRA_PROPOSAL_LINES } from "../../application/process/zagraMeetingPresentation";
import { ZAGRA_STRATEGIC_NOTE, ZAGRA_STRATEGIC_OBJECTIVE } from "../../domain/action-plan-catalog/ZagraApprovedPlanDefinition";
import "./ZagraProposalTree.css";
import { LinkedProfileText } from "./ObjectLink";
import { ImplementationResources } from "./ImplementationResources";

export function downloadZagraSelection(selection: ReadonlySet<string>, confirmed = false) {
  const url = URL.createObjectURL(new Blob([formatZagraSelection(selection, confirmed)], { type: "text/markdown;charset=utf-8" }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = confirmed ? "Zagra-plan-aprobado-2026-12-17.md" : "Zagra-seleccion-grupo-motor-2026-12-17.md";
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Propuesta previa al acuerdo, no modifica los módulos ni los documentos del expediente. */
export function ZagraProposalTree({ selection: draftSelection, onChange, confirmed = false, registered = false }: { selection: ReadonlySet<string>; onChange: (selection: Set<string>) => void; confirmed?: boolean; registered?: boolean }) {
  const selection = confirmed ? initialZagraSelection() : draftSelection;
  const generals = ZAGRA_PROPOSAL_LINES.flatMap(line => line.blocks);
  const specifics = generals.flatMap(block => block.objectives);
  return <section className="zpt" aria-label={confirmed ? "Plan de acción aprobado de Zagra" : "Propuesta del Plan de Acción de Zagra"}>
    <header className="zpt__header">
      <div><h2>{confirmed ? "Plan de acción aprobado · Zagra" : "Propuesta de Plan de Acción · Zagra"}</h2><p>Grupo Motor · 17 de diciembre de 2026</p></div>
      {!registered && <button type="button" className="primary-button accion accion--consulta" onClick={() => downloadZagraSelection(selection, confirmed)}>{confirmed ? "Descargar estructura aprobada" : "Descargar propuesta y selección"}</button>}
    </header>
    <div className="zpt__stats" aria-label="Estructura de la propuesta"><span><b>1</b> objetivo estratégico</span><span><b>{ZAGRA_PROPOSAL_LINES.length}</b> líneas</span><span><b>{generals.length}</b> objetivos generales</span><span><b>{specifics.filter(item => selection.has(item.code)).length}/{specifics.length}</b> específicos seleccionados</span><span><b>{specifics.filter(item => item.indicator).length}</b> indicadores oficiales</span></div>
    <p className="zpt__note">{confirmed ? (registered ? "Acuerdo del Grupo Motor del 17/12/2026 registrado y validado técnicamente. Pendiente incorporar el acta. La selección aprobada no se modifica aquí." : "Acuerdo confirmado del Grupo Motor del 17/12/2026. Pendientes el registro formal en COMPÁS y la incorporación del acta. La selección aprobada no se modifica aquí.") : "Propuesta técnica pendiente de acuerdo. Las marcas son de trabajo: no modifican el Plan registrado."} Los enunciados reproducen literalmente sus marcos de procedencia; su aplicación se limita a Zagra.</p>
    <div className="zpt__strategic"><span className="zpt__level">Objetivo estratégico · meta del Plan</span><strong>{ZAGRA_STRATEGIC_OBJECTIVE}</strong><small>{ZAGRA_STRATEGIC_NOTE}</small></div>
    {ZAGRA_PROPOSAL_LINES.map((line, li) => <details className="zpt__line" key={line.line} open>
      <summary><span className="zpt__level">Línea {li + 1}</span><strong>{line.line}</strong></summary>
      <div className="zpt__branches">
        {line.blocks.map((block, gi) => <details className="zpt__general" key={block.title} open>
          <summary><span className="zpt__level">Objetivo general {li + 1}.{gi + 1}</span><strong>{block.generalObjective}</strong></summary>
          <div className="zpt__general-context"><b>Marco de procedencia:</b> {block.generalSource}<br/><b>Fundamento en el Perfil:</b> <LinkedProfileText text={block.basis} /></div>
          {block.title === "Soledad no deseada" && <ImplementationResources theme={block.title} />}
          <div className="zpt__objectives">
            {block.objectives.map((item, si) => <article className={`zpt__objective${selection.has(item.code) ? " is-selected" : ""}`} key={item.code}>
              <header className="zpt__objective-header">
                <label><input type="checkbox" disabled={confirmed} checked={selection.has(item.code)} onChange={event => {
                  const next = new Set(selection); if (event.target.checked) next.add(item.code); else next.delete(item.code); onChange(next);
                }}/><span>Objetivo específico {li + 1}.{gi + 1}.{si + 1} <small> · {item.code}</small></span></label>
                <h3>{item.title}</h3>
                <p><b>Marco de procedencia del objetivo literal:</b> {item.source}</p>
                <p><b>Ámbito de aplicación local:</b> {item.localScope}</p>
              </header>
              {item.indicator && <div className="zpt__indicator">
                <h4>Indicador</h4>
                <strong>{item.indicator.title}</strong>
                <dl><dt>Documento de procedencia</dt><dd>{item.indicator.source}</dd><dt>Fuente de medición y comparación</dt><dd>{item.indicator.comparison}</dd><dt>Alcance y limitaciones</dt><dd>{item.indicator.caution}</dd></dl>
              </div>}
              {item.catalogChange && !registered && <p className="zpt__pending">Pareja oficial para actualizar el catálogo del Plan; pendiente de registro formal.</p>}
            </article>)}
          </div>
        </details>)}
      </div>
    </details>)}
    <p className="zpt__note">La primera medición comparable se realizará durante la implantación. No se asignan valores basales ni metas sin datos y decisión del Grupo Motor.</p>
  </section>;
}
