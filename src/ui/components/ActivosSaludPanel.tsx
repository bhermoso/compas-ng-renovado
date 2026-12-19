import "./ActivosSaludPanel.css";
import { useState } from "react";
import { DocumentReference } from "./Documentation";
import { AssetParticipationCheckForm, type ParticipationCheckInput } from "./AssetParticipationCheckForm";
import { LocalizaAssetPreview } from "./LocalizaAssetPreview";
import type { MunicipalDocumentRepository } from "../../domain/repository";
import type { EvidenceAtom } from "../../domain/evidence";
import { readLocalizaAssets, participationCounts, PARTICIPATION_LABELS } from "../../application/localiza-assets";
import { assetEntriesOfDocument } from "../../application/evidence-pipeline/DocumentToEvidencePipeline";

interface ActivosSaludPanelProps {
  repository: MunicipalDocumentRepository;
  onDeleteDocument?: (documentId: string) => void;
  /** Cambia el título de una fuente de activos (por ejemplo, para no llamar «activos validados» a un listado de recursos). */
  onRenameDocument?: (documentId: string, title: string) => void;
  /** Átomos del expediente: permiten leer cada activo de Localiza por separado. */
  atoms?: ReadonlyArray<EvidenceAtom>;
  authorName?: string;
  onParticipationCheck?: (input: ParticipationCheckInput) => void;
}

export function ActivosSaludPanel({ repository, onDeleteDocument, onRenameDocument, atoms = [], authorName = "", onParticipationCheck }: ActivosSaludPanelProps) {
  const [showList, setShowList] = useState(false);
  const [renaming, setRenaming] = useState<{ id: string; title: string } | null>(null);

  const assetDocs = repository.documents.filter(
    (d) => (d.kind === "community-asset" || d.kind === "localiza-salud") && d.status !== "archived" && d.status !== "rejected"
  );
  const assetNames = assetDocs.flatMap(assetEntriesOfDocument);
  const localizaDocs = assetDocs.filter(d => d.kind === "localiza-salud");
  const reading = readLocalizaAssets(atoms.filter(a => localizaDocs.some(d => d.id === a.provenance?.documentId)), repository.assetValidations, repository.assetParticipationChecks);
  const counts = participationCounts(reading.records);

  return (
    <section className="workspace-panel activos-panel">
      <div className="panel-header">
        <div>
          <p className="eyebrow">Diagnóstico territorial</p>
          <h2>Recursos y activos para la salud</h2>
        </div>
        <p className="panel-note">
          La identificación participativa acreditada en la ficha distingue el activo comunitario del recurso. La validación documental y la validación de conexiones son independientes.
        </p>
      </div>

      <LocalizaAssetPreview repository={repository} />

      {assetDocs.some((d) => d.kind === "localiza-salud") && (
        <p className="study-institutional-note">
          Cargar un listado de Localiza Salud no acredita por sí mismo la identificación participativa. Las declaraciones anteriores se conservan como antecedentes y requieren cotejo con las fichas.
          En ámbitos inframunicipales —distritos o barrios—, los recursos identificados pueden pertenecer
          al ámbito o a su entorno funcional y requieren validación territorial antes de ser
          interpretados como activos propios del ámbito.
        </p>
      )}
      {assetNames.length === 0 ? (
        <p className="empty-state">
          No se han incorporado activos comunitarios para la salud.
          Pueden registrarse a través de Localiza Salud u otras fuentes de inventario comunitario.
        </p>
      ) : (
        <div className="activos-body">
          <div className="activos-summary">
            <span className="activos-summary__count">
              <strong>{counts.total}</strong> registros estructurados de Localiza · <strong>{counts.activos}</strong> activos identificados participativamente · {counts.recursos} recursos no identificados participativamente · {counts.sinConstancia} sin constancia · {reading.unstructured.length} filas sin estructura reconocida
            </span>
            <button
              type="button"
              className="activos-summary__toggle"
              onClick={() => setShowList((v) => !v)}
              aria-expanded={showList}
            >
              {showList ? "Ocultar recursos ▲" : "Ver recursos ▾"}
            </button>
          </div>

          {showList && (
            <ul className="activos-list">
              {assetNames.slice(0, 12).map((name, i) => (
                <li key={i} className="activos-list__item">{name}</li>
              ))}
              {assetNames.length > 12 && (
                <li className="activos-list__more">
                  y {assetNames.length - 12} más…
                </li>
              )}
            </ul>
          )}

          {reading.records.length > 0 && (() => {
            // Dos registros (decisión del responsable, 19/12/2026): activo es el recurso o la actividad
            // con la casilla «identificado de forma participativa»; sin ella, es un recurso.
            const activeResources = reading.records.filter(r => r.identificacionParticipativa === "si");
            const activeActivities = reading.records.flatMap(r => (r.actividadesCotejadas?.actividades ?? [])
              .filter(a => a.identificacion_participativa === "si").map(a => ({ record: r, nombre: a.nombre })));
            const resources = reading.records.filter(r => r.identificacionParticipativa !== "si");
            const pending = resources.filter(r => !r.cotejoParticipativo).length;
            const link = (r: typeof reading.records[number]) => {
              const url = r.cotejoParticipativo?.sourceUrl ?? r.enlace;
              return url && /^https:\/\//.test(url) ? <> · <a href={url} target="_blank" rel="noreferrer">ficha</a></> : null;
            };
            return <div className="activos-split">
              <div className="activos-split__figures" role="group" aria-label="Activos y recursos">
                <p className="activos-split__figure activos-split__figure--asset"><strong>{activeResources.length + activeActivities.length}</strong> activos<span>identificados de forma participativa</span></p>
                <p className="activos-split__figure"><strong>{resources.length}</strong> recursos<span>sin la marca participativa{pending ? ` · ${pending} sin cotejar` : ""}</span></p>
              </div>
              {resources.length > 0 && <p className="activos-split__gap">Por cada activo hay {((resources.length) / Math.max(1, activeResources.length + activeActivities.length)).toFixed(1).replace(".", ",")} recursos sin identificar de forma participativa: el mapeo y la recomendación de activos es trabajo del Plan de Acción.</p>}
              <details className="activos-split__list" open>
                <summary>Activos ({activeResources.length + activeActivities.length})</summary>
                {activeResources.length + activeActivities.length === 0 ? <p className="empty-state">Ningún recurso ni actividad consta identificado de forma participativa.</p> : <ul className="activos-list">
                  {activeResources.map(r => <li key={r.atomId} className="activos-list__item"><strong>{r.nombre}</strong>{r.tematicas.length > 0 && <> · {r.tematicas.join(", ")}</>}{link(r)}</li>)}
                  {activeActivities.map(a => <li key={a.record.atomId + a.nombre} className="activos-list__item"><strong>{a.nombre}</strong> · actividad de {a.record.nombre}{link(a.record)}</li>)}
                </ul>}
              </details>
              <details className="activos-split__list">
                <summary>Recursos ({resources.length})</summary>
                <ul className="activos-list">{resources.map(r => <li key={r.atomId} className="activos-list__item">{r.nombre} · {PARTICIPATION_LABELS[r.identificacionParticipativa]}{link(r)}</li>)}</ul>
              </details>
            </div>;
          })()}

          <details className="activos-split__detail"><summary>Fichas, cotejos y fuentes</summary>
          {assetDocs.map((doc) => {
            const structured = doc.kind === "localiza-salud" ? readLocalizaAssets(
              atoms.filter((a) => a.provenance?.documentId === doc.id),
              repository.assetValidations, repository.assetParticipationChecks
            ).records : [];
            return (
            <div key={doc.id} className="activos-source">
              {structured.length > 0 && (
                <ul className="activos-list">
                  {structured.map((r) => (
                    <li key={r.atomId} className="activos-list__item">
                      <strong>{r.nombre}</strong>
                      {" · "}
                      {PARTICIPATION_LABELS[r.identificacionParticipativa]}
                      {r.validacion && <> · Declaración documental conservada: {r.validacion.criterios}</>}
                      {r.enlace && /^https:\/\//.test(r.enlace) && <> · <a href={r.enlace} target="_blank" rel="noreferrer">Ficha de origen</a></>}
                      {r.cotejoParticipativo && <> · Cotejado el {r.cotejoParticipativo.checkedOn} por {r.cotejoParticipativo.declaredBy}</>}
                      {r.actividadesCotejadas && <details><summary>Actividades de la ficha ({r.actividadesCotejadas.actividades?.length ?? 0}) · consulta {r.actividadesCotejadas.checkedOn}</summary>
                        <ul>{r.actividadesCotejadas.actividades?.map(a=><li key={a.orden_en_ficha}>{a.nombre} · {PARTICIPATION_LABELS[a.identificacion_participativa]}</li>)}</ul>
                        <p className="panel-note">La identificación de una actividad no modifica la del recurso. La posición en esta consulta no es un identificador estable.</p>
                      </details>}
                      {r.tematicas.length > 0 && <> · Temáticas: {r.tematicas.join(", ")}</>}
                      {r.poblacionDestinataria.length > 0 && <> · Población: {r.poblacionDestinataria.join(", ")}</>}
                      {onParticipationCheck && <AssetParticipationCheckForm record={r} documentId={doc.id} authorName={authorName} onSave={onParticipationCheck} />}
                    </li>
                  ))}
                </ul>
              )}
              {renaming?.id === doc.id ? (
                <span className="activos-source__label">
                  <label>
                    Título de la fuente
                    <input
                      type="text"
                      value={renaming.title}
                      onChange={(e) => setRenaming({ id: doc.id, title: e.target.value })}
                    />
                  </label>
                  <button className="accion accion--edicion"
                    type="button"
                    disabled={renaming.title.trim() === "" || renaming.title.trim() === doc.title}
                    onClick={() => { onRenameDocument?.(doc.id, renaming.title); setRenaming(null); }}
                  >
                    Guardar título
                  </button>
                  <button type="button" onClick={() => setRenaming(null)}>Cancelar</button>
                </span>
              ) : (
                <span className="activos-source__label">
                  Fuente: <DocumentReference documentId={doc.id}>{doc.title}</DocumentReference>
                  {onRenameDocument && (
                    <>
                      {" "}
                      <button type="button" className="activos-source__rename" onClick={() => setRenaming({ id: doc.id, title: doc.title })}>
                        Cambiar título
                      </button>
                    </>
                  )}
                </span>
              )}
              {onDeleteDocument && (
                <button
                  type="button"
                  className="activos-source__delete accion accion--borrado"
                  onClick={() => {
                    if (
                      window.confirm(
                        `¿Eliminar los activos de «${doc.title}»?\nSe borrarán también sus evidencias derivadas.`
                      )
                    ) {
                      onDeleteDocument(doc.id);
                    }
                  }}
                >
                  Eliminar
                </button>
              )}
            </div>
            );
          })}
          </details>
        </div>
      )}
    </section>
  );
}
