import { useState } from "react";
import { ProfileDataPages } from "./ProfileDataPages";
import type { ProfileStructure } from "../../application/health-profile/profileStructure";
import type { ExternalHealthProfile, ProfileResult } from "../../domain/health-profile/ExternalHealthProfile";
import {
  comparatorsOf,
  comparisonUnit,
  formatComparisonValue,
  groupRecommendations,
  groupResultsByTopic,
  headlineResults,
  type DashboardTopic,
} from "../../application/health-profile/profileDashboard";
import { omitProposalParagraphs, omitProposals } from "../../application/health-profile/profileChoices";

const sourceLine = (r: ProfileResult) => [r.source, r.page].filter(Boolean).join(", ");
const sourceUrl = (r: ProfileResult) => (r.page.match(/https?:\/\/[^\s;,<>]+/i) ?? r.source.match(/https?:\/\/[^\s;,<>]+/i))?.[0];
/** Unidad para mostrar junto a la cifra: «% de papeletas» se abrevia a «%» (la base figura aparte). */
const displayUnit = (unit: string) => (unit.startsWith("%") ? " %" : unit ? ` ${unit}` : "");

function Headline({ result }: { result: ProfileResult }) {
  return (
    <div className="epd-kpi">
      <span className="epd-kpi__value">{result.value}<small>{displayUnit(result.unit)}</small></span>
      <span className="epd-kpi__label">{result.title}</span>
      <span className="epd-kpi__meta">{result.period}{comparatorsOf(result).map(c => ` · ${c.label}: ${formatComparisonValue(c.value)}${displayUnit(comparisonUnit(result.unit, c.label))}`).join("")}</span>
    </div>
  );
}

function ResultRow({ result, scale }: { result: ProfileResult; scale?: number }) {
  const width = (v: number) => `${scale && scale > 0 ? Math.max(0.5, (v / scale) * 100) : 0}%`;
  const hasBar = result.chartValue !== undefined && result.chartValue >= 0 && !!scale;
  const unit = displayUnit(result.unit);
  const url = sourceUrl(result);
  return (
    <li className="epd-row epd-row--compact">
      <div className="epd-row__single" aria-label={result.title}>
        <strong className="epd-row__title">{result.title}</strong>
        <span className="epd-row__value">{result.value}{unit}</span>
        <span className="epd-row__period">{result.period || "Periodo no declarado"}</span>
        <span className="epd-row__source" title={sourceLine(result)}>{result.source || "Fuente no declarada"}</span>
        <details className="epd-row__details">
          <summary>Detalle</summary>
          <div className="epd-row__details-content">
            <p><strong>Indicador:</strong> {result.title} · <strong>Valor:</strong> {result.value}{unit} · <strong>Periodo:</strong> {result.period || "no declarado"}</p>
            <p><strong>Procedencia:</strong> {sourceLine(result) || "No declarada"}{result.denominator && ` · Base: ${result.denominator}`}</p>
            {url && <p><a href={url} target="_blank" rel="noopener noreferrer">Consultar fuente oficial ↗</a></p>}
            {result.caution && <p><strong>Cautela:</strong> {result.caution}</p>}
            {comparatorsOf(result).length>0 && <p>{comparatorsOf(result).map(c=>`${c.label}: ${formatComparisonValue(c.value)}${displayUnit(comparisonUnit(result.unit, c.label))}`).join(" · ")}</p>}
            {hasBar && (
              <div className="epd-row__bars" title={`${result.title}: ${result.value}${unit}${comparatorsOf(result).map(c => ` · ${c.label}: ${formatComparisonValue(c.value)}${displayUnit(comparisonUnit(result.unit, c.label))}`).join("")}`}>
                <div className="epd-bar"><span>{result.scale || "Municipio"}</span><div className="epd-bar__track"><i style={{ width: width(result.chartValue!) }} /></div></div>
                {comparatorsOf(result).filter(c=>c.value>=0).map((c,i)=><div key={i} className="epd-bar epd-bar--ref"><span>{c.label} · {formatComparisonValue(c.value)}{displayUnit(comparisonUnit(result.unit, c.label))}</span><div className="epd-bar__track"><i style={{ width: width(c.value) }} /></div></div>)}
              </div>
            )}
          </div>
        </details>
      </div>
    </li>
  );
}

function TopicPanel({ topic }: { topic: DashboardTopic }) {
  return (
    <section className="epd-topic" aria-label={topic.topic}>
      <h3>{topic.topic}</h3>
      <ul className="epd-rows">
        {topic.results.map((r) => <ResultRow key={r.id} result={r} scale={topic.scaleByUnit[r.unit]} />)}
      </ul>
    </section>
  );
}

const RECO_HINT: Record<string, string> = {
  Conocer: "Recuperar los datos que faltan",
  Contrastar: "Preguntar a quien lo vive",
  Abordar: "Empezar a actuar donde hay fundamento",
  Otras: "Propuestas del perfil",
};

/** Vista «Resultados» del perfil externo: lectura, conclusiones, datos y recomendaciones. */
export function ProfileResultsDashboard({ profile, municipalityName, onAddResults, structure: stored, onOpenReader, pdfUrl, pdfName, discarded, omitted }: {
  profile: ExternalHealthProfile;
  /** Propuestas descartadas en una revisión en borrador: se rotulan. */
  discarded?: ReadonlySet<string>;
  /** Propuestas que la versión institucional omite (revisión validada). */
  omitted?: ReadonlySet<string>;
  municipalityName: string;
  onAddResults?: () => void;
  /** Estructura reconocida en el texto del perfil: suple lo que el paquete no trae. */
  structure?: ProfileStructure;
  /** Abre el lector en un ancla (conclusión, recomendación o apartado). */
  onOpenReader?: (anchor?: string) => void;
  /** PDF original del Perfil, para la descarga del documento completo. */
  pdfUrl?: string;
  pdfName?: string;
}) {
  const structure = stored && omitted?.size ? omitProposals(stored, omitted) : stored;
  const isOmitted = (text: string, id?: string) => !!omitted?.size && omitted.has(id ?? /^([CR]\d+)\./.exec(text.trim())?.[1] ?? "");
  const topics = groupResultsByTopic(profile.results);
  const [topicFilter, setTopicFilter] = useState("Todos");
  const visibleTopics = topicFilter === "Todos" ? topics : topics.filter((t) => t.topic === topicFilter);
  const headlines = headlineResults(profile.results);
  const findings = stored?.conclusions.length
    ? (structure?.conclusions ?? []).map((c) => `${c.id}. ${c.title}`)
    : profile.findings.filter(Boolean).filter((f) => !isOmitted(f));
  const areas = stored?.recommendations.length
    ? (structure?.recommendations ?? []).map((r) => ({
        id: r.id,
        title: `${r.id}. ${r.text}`,
        rationale: [r.type, r.derivesFrom ? `Deriva de ${r.derivesFrom}` : ""].filter(Boolean).join(" · "),
      })) : profile.areas.filter((a) => !isOmitted(a.title, a.id));
  const recommendations = groupRecommendations(areas);
  const ownSummary = profile.summary.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const summary = structure?.summary.length ? structure.summary : ownSummary;
  const figures = headlines.length === 0 ? structure?.keyFigures ?? [] : [];
  const recoCounts = recommendations.filter((g) => g.type !== "Otras").map((g) => `${g.items.length} ${g.type}`);
  const metrics = [
    findings.length ? `${findings.length} conclusiones` : "",
    areas.length ? `${areas.length} recomendaciones${recoCounts.length ? ` (${recoCounts.join(" · ")})` : ""}` : "",
    structure?.references.length ? `${structure.references.length} referencias` : "",
    structure?.pages ? `${structure.pages} páginas` : "",
  ].filter(Boolean);

  const pages = structure?.dataPages;
  return (
    <div className="epd">
      {pages ? (
        <>
          <ProfileDataPages pages={pages} results={profile.results} municipalityName={municipalityName} title={profile.title} period={profile.period} metrics={metrics} pdfUrl={pdfUrl} pdfName={pdfName} interpretation={structure} />
          {structure && structure.overallReading.length > 0 && (
            <section className="epd-reading">
              <p className="ep-eyebrow">Lectura de conjunto</p>
              <h2>Qué concluye el perfil</h2>
              {structure.overallReading.map((p, i) => <p key={i}>{p}</p>)}
              {onOpenReader && <button type="button" className="epd-reading__more" onClick={() => onOpenReader()}>Leer el perfil completo</button>}
            </section>
          )}
        </>
      ) : (
      <>
      {(headlines.length > 0 || figures.length > 0) && (
        <section className="epd-hero" aria-label={`${municipalityName} en cifras`}>
          <p className="ep-eyebrow">{municipalityName} en cifras</p>
          <div className="epd-kpis">
            {headlines.map((r) => <Headline key={r.id} result={r} />)}
            {figures.map((f, i) => (
              <div key={i} className="epd-kpi">
                <span className="epd-kpi__value">{f.value}<small>{f.unit ? ` ${f.unit}` : ""}</small></span>
                <span className="epd-kpi__label">{(() => { const label = f.sentence.replace(/\s*\[[^\]]+\]/g, ""); return label.length > 140 ? `${label.slice(0, 137).trimEnd()}…` : label; })()}</span>
                {f.citation && <span className="epd-kpi__meta">{f.citation}</span>}
              </div>
            ))}
          </div>
          {figures.length > 0 && <p className="epd-hero__note">Cifras tal como aparecen en el resumen del perfil, con su cita.</p>}
          {metrics.length > 0 && <p className="epd-metrics">{metrics.join(" · ")}</p>}
        </section>
      )}

      <section className="epd-reading">
        <p className="ep-eyebrow">Lectura de conjunto</p>
        <h2>Qué nos dice el perfil</h2>
        {summary.length ? summary.map((p, i) => <p key={i}>{p}</p>) : <p>El documento está disponible. Su síntesis todavía no se ha incorporado.</p>}
        {onOpenReader && structure && structure.sections.length > 1 && <button type="button" className="epd-reading__more" onClick={() => onOpenReader()}>Leer el perfil completo</button>}
      </section>

      <section className="epd-data">
        <div className="epd-data__head">
          <div><p className="ep-eyebrow">Datos con contexto</p><h2>Resultados del perfil</h2></div>
          {topics.length > 1 && (
            <div className="epd-filters" role="group" aria-label="Filtrar resultados por tema">
              {["Todos", ...topics.map((t) => t.topic)].map((t) => (
                <button key={t} type="button" aria-pressed={topicFilter === t} onClick={() => setTopicFilter(t)}>{t}</button>
              ))}
            </div>
          )}
        </div>
        {topics.length ? (
          <><div className="epd-topics epd-screen-topics">{visibleTopics.map((t) => <TopicPanel key={t.topic} topic={t} />)}</div><div className="epd-topics epd-print-topics">{topics.map((t) => <TopicPanel key={t.topic} topic={t} />)}</div></>
        ) : figures.length > 0 ? (
          <div className="ep-pending"><h3>Este perfil no trae paquete de indicadores</h3><p>Las cifras destacadas proceden del resumen del documento. Para gráficos comparativos con fuente, ámbito y periodo, incorpora el paquete de resultados o añade los indicadores al editar una revisión. No se generan gráficos a partir del texto.</p>{onAddResults && <button type="button" onClick={onAddResults}>Incorporar resultados</button>}</div>
        ) : (
          <div className="ep-pending"><h3>La presentación de resultados está pendiente</h3><p>El perfil se ha conservado completo. Incorpora el paquete de resultados preparado fuera de COMPÁS o añade sus indicadores al editar una revisión. No se han inventado gráficos a partir del texto.</p>{onAddResults && <button type="button" onClick={onAddResults}>Incorporar resultados</button>}</div>
        )}
      </section>
      </>
      )}

      {structure && structure.conclusions.length > 0 && (
        <section className="epd-trace" aria-label="Trazabilidad entre indicadores, conclusiones y recomendaciones">
          <div className="epd-trace__intro"><p className="ep-eyebrow">TRAZABILIDAD DOCUMENTAL</p>
            <h2>De la evidencia a las propuestas</h2>
            <p>Se muestran únicamente las relaciones explícitas del documento. Cuando no consta un vínculo, queda señalado como no documentado; no se deduce por palabras coincidentes.</p>
          </div>
          <div className="epd-trace__list">{structure.conclusions.map(c=>{
            const direct = structure.recommendations.filter(r=>
              (r.derivesFrom?.match(/C\d+/g) ?? ([] as string[])).includes(c.id) ||
              (c.leadsTo?.match(/R\d+/g) ?? ([] as string[])).includes(r.id));
            const linkedResults = profile.results.filter(r=>r.supportsConclusions?.includes(c.id));
            return <article className="epd-trace__item" key={c.id}>
              <h3>{c.id} · {c.title}</h3>
              <div className="epd-trace__columns">
                <div className="epd-trace__print-indicators"><h4>Indicadores vinculados</h4>
                  {linkedResults.length?<ul>{linkedResults.map(r=><li key={r.id}><strong>{r.title}</strong><span>{r.value}{displayUnit(r.unit)} · {r.period}</span><small>{[r.source,r.page].filter(Boolean).join(" · ")}</small></li>)}</ul>:<p className="epd-trace__missing">No consta relación explícita con un indicador identificado.</p>}
                </div>
                <div><h4>Conclusión documental</h4>{c.body.map((p,i)=><p key={i}>{p}</p>)}{onOpenReader&&<button className="accion accion--consulta" type="button" onClick={()=>onOpenReader(`epr-${c.id}`)}>Consultar {c.id} en el documento</button>}</div>
                <div><h4>Recomendaciones relacionadas</h4>
                  {direct.length?<ul>{direct.map(r=><li key={r.id}><strong>{r.id} · {r.type??"Sin tipo declarado"}</strong><span>{r.text}</span></li>)}</ul>:<p className="epd-trace__missing">No consta recomendación vinculada expresamente.</p>}
                </div>
              </div>
              <div className="epd-trace__screen-indicators">
                {linkedResults.length ? <details>
                  <summary>Indicadores vinculados ({linkedResults.length})</summary>
                  <div className="epd-trace__table-wrap">
                    <table aria-label={`Indicadores vinculados a ${c.id}`}>
                      <thead><tr><th scope="col">Indicador</th><th scope="col">Valor</th><th scope="col">Periodo</th><th scope="col">Fuente</th></tr></thead>
                      <tbody>{linkedResults.map(r => <tr key={r.id}>
                        <th scope="row">{r.title}</th>
                        <td>{r.value}{displayUnit(r.unit)}</td>
                        <td>{r.period || "—"}</td>
                        <td>{[r.source, r.page].filter(Boolean).join(" · ") || "—"}</td>
                      </tr>)}</tbody>
                    </table>
                  </div>
                </details> : <p className="epd-trace__missing">No consta relación explícita con un indicador identificado.</p>}
              </div>
            </article>;
          })}</div>
        </section>
      )}
      {findings.length > 0 && (
        <section className="epd-findings">
          <p className="ep-eyebrow">Conclusiones</p>
          <h2>Lo que concluye el perfil</h2>
          <ol>
            {findings.map((f, i) => {
              const match = /^(C\d+)\.\s*(.*)$/.exec(f);
              const id = match?.[1] ?? `C${i + 1}`;
              const content = <><span className="epd-findings__id">{id}</span><span>{match?.[2] ?? f}{discarded?.has(id) && <small className="epr-discarded__label">Descartada por el equipo técnico</small>}</span></>;
              return <li key={i} className={discarded?.has(id) ? "epr-discarded" : undefined}>{onOpenReader && structure?.conclusions.some((c) => c.id === id)
                ? <button type="button" className="epd-findings__open" onClick={() => onOpenReader(`epr-${id}`)} aria-label={`Leer ${id} en el documento`}>{content}</button>
                : content}</li>;
            })}
          </ol>
        </section>
      )}


      {recommendations.length > 0 && (
        <section className="epd-recos">
          <p className="ep-eyebrow">Recomendaciones del perfil</p>
          <h2>Qué propone hacer a continuación</h2>
          <p className="epd-recos__note">Propuestas para que el equipo técnico elija, corrija o descarte. La priorización corresponde al Grupo Motor y las actuaciones, a las agendas anuales de implantación.</p>
          <div className="epd-recos__groups">
            {recommendations.map((g) => (
              <div key={g.type} className={`epd-recos__group epd-recos__group--${g.type.toLowerCase()}`}>
                <h3>{g.type}<span>{RECO_HINT[g.type]}</span></h3>
                <ul>
                  {g.items.map((item) => (
                    <li key={item.id} className={discarded?.has(item.id) ? "epr-discarded" : undefined}>
                      <strong>{item.id}</strong>
                      <span>{item.text.replace(new RegExp(`^${item.id}\\.\\s*`), "")}</span>
                      {item.derivesFrom && <small>Deriva de {item.derivesFrom}</small>}
                      {discarded?.has(item.id) && <small className="epr-discarded__label">Descartada por el equipo técnico</small>}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {profile.text.trim().length > 0 && (
        <section className="epd-full-document pdp-print-only" aria-label="Documento íntegro incorporado al perfil">
          <header><p className="ep-eyebrow">DOCUMENTO FUENTE · TRANSCRIPCIÓN DISPONIBLE</p><h2>Texto completo del perfil incorporado</h2>
          <p>Se reproduce el texto guardado en esta revisión{omitted?.size ? ", sin las propuestas que el equipo técnico descartó" : ""}. Los archivos originales adjuntos se conservan independientemente.</p></header>
          {omitProposalParagraphs(profile.text.split(/\n\s*\n/).filter(Boolean), omitted ?? new Set()).map((p,i)=><p key={i}>{p}</p>)}
        </section>
      )}
      {profile.limitations.filter(Boolean).length > 0 && (
        <section className="epd-howto">
          <h3>Cómo leer estos resultados</h3>
          <ul>{profile.limitations.filter(Boolean).map((l, i) => <li key={i}>{l}</li>)}</ul>
        </section>
      )}
    </div>
  );
}
