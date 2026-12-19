import type { ExternalHealthProfile } from "../../domain/health-profile/ExternalHealthProfile";
import type { ProfileStructure } from "../../application/health-profile/profileStructure";
import { recommendationParts } from "../../application/health-profile/profileStructure";
import { conclusionIndicators, formatGeo, productDomains, recommendationsOf, usedGeoColumns } from "../../application/health-profile/profileProducts";
import { headlineResults } from "../../application/health-profile/profileDashboard";
import "./ProfileProducts.css";

const unitOf = (u: string) => (u.startsWith("%") ? "%" : u);
const TYPES = ["Conocer", "Contrastar", "Abordar"] as const;

/**
 * Perfil compacto: el Perfil validado en tablas densas, para leer de un vistazo e imprimir en pocas páginas.
 * Mismo contenido que el documento (Art. 17 bis); el desarrollo y la evidencia completa siguen en él.
 */
export function ProfileCompactView({ profile, structure, municipalityName, omitted, onPrint }: {
  profile: ExternalHealthProfile; structure?: ProfileStructure; municipalityName: string; omitted?: ReadonlySet<string>; onPrint?: () => void;
}) {
  const { domains, notes } = productDomains(profile.results);
  const geo = usedGeoColumns(domains);
  const headlines = headlineResults(profile.results, 6);
  const conclusions = (structure?.conclusions ?? []).filter(c => !omitted?.has(c.id));
  const recommendations = (structure?.recommendations ?? []).filter(r => !omitted?.has(r.id));
  const byType = TYPES.map(t => ({ type: t, items: recommendations.filter(r => r.type === t) }));
  const untyped = recommendations.filter(r => !r.type);
  const validated = profile.status === "validated";
  const total = domains.reduce((n, d) => n + d.rows.length, 0);

  return <article className="pp pp-compact pp-print-root" aria-label={`Perfil compacto de ${municipalityName}`}>
    <header className="pp-head">
      <div>
        <p className="pp-eyebrow">Perfil de Salud Local · versión compacta</p>
        <h2>{municipalityName}</h2>
        <p className="pp-meta">{profile.title}{validated ? ` · validado${profile.validatedBy ? ` por ${profile.validatedBy}` : ""}` : " · en revisión"}</p>
      </div>
      {onPrint && <button type="button" className="pp-print accion accion--consulta" onClick={onPrint}>Imprimir o guardar en PDF</button>}
    </header>

    {headlines.length > 0 && <dl className="pp-strip">
      {headlines.map(r => <div key={r.id}><dt>{r.title}</dt><dd>{r.value}<small> {unitOf(r.unit)}</small></dd><dd className="pp-strip__period">{r.period}</dd></div>)}
    </dl>}

    <section className="pp-block">
      <h3>Indicadores <small>{total} · {domains.length} ámbitos · comparación tal como la publica cada fuente</small></h3>
      <div className="pp-table-wrap">
        <table className="pp-table">
          <thead><tr>
            <th scope="col">Indicador</th><th scope="col" className="pp-num">{municipalityName}</th>
            {geo.map(g => <th key={g.id} scope="col" className="pp-num">{g.label}</th>)}
            <th scope="col">Unidad</th><th scope="col">Periodo</th><th scope="col">Fuente</th>
          </tr></thead>
          {domains.map(d => <tbody key={d.id}>
            <tr className="pp-group"><th colSpan={5 + geo.length} scope="colgroup">{d.label}</th></tr>
            {d.rows.map(row => <tr key={row.result.id}>
              <th scope="row">{row.result.title}{row.note && <sup className="pp-note-ref" title={notes[row.note - 1]}>{row.note}</sup>}</th>
              <td className="pp-num pp-own">{row.result.value}</td>
              {geo.map(g => <td key={g.id} className="pp-num">{formatGeo(row.geo[g.id])}</td>)}
              <td className="pp-unit">{unitOf(row.result.unit)}</td>
              <td className="pp-period">{row.result.period}</td>
              <td className="pp-source" title={[row.result.source, row.result.page].filter(Boolean).join(", ")}>{row.sourceShort}</td>
            </tr>)}
          </tbody>)}
        </table>
      </div>
    </section>

    {conclusions.length > 0 && <section className="pp-block">
      <h3>Conclusiones <small>{conclusions.length}</small></h3>
      <table className="pp-table pp-table--text">
        <thead><tr><th scope="col">Nº</th><th scope="col">Conclusión</th><th scope="col">Indicadores en que se apoya</th><th scope="col">Lleva a</th></tr></thead>
        <tbody>{conclusions.map(c => {
          const ind = conclusionIndicators(profile.results, c.id);
          const recs = structure ? recommendationsOf(structure, c.id) : [];
          return <tr key={c.id} id={`pp-${c.id}`}>
            <th scope="row" className="pp-id">{c.id}</th>
            <td>{c.title.replace(/^C\d+\.?\s*/, "")}</td>
            <td className="pp-small">{ind.length ? ind.map(r => `${r.title} (${r.value}${r.unit ? ` ${unitOf(r.unit)}` : ""})`).join(" · ") : "—"}</td>
            <td className="pp-small">{recs.join(", ") || "—"}</td>
          </tr>;
        })}</tbody>
      </table>
    </section>}

    {recommendations.length > 0 && <section className="pp-block">
      <h3>Recomendaciones <small>{recommendations.length}</small></h3>
      <div className="pp-recs">
        {[...byType, ...(untyped.length ? [{ type: "Otras" as const, items: untyped }] : [])].filter(g => g.items.length).map(g => <div key={g.type} className={`pp-recs__col pp-recs__col--${g.type.toLowerCase()}`}>
          <h4>{g.type} <small>{g.items.length}</small></h4>
          <ol>{g.items.map(r => { const parts = recommendationParts(r); return <li key={r.id}><b>{r.id}</b> {(parts.title ?? parts.body).replace(/^R\d+\.?\s*/, "")}{r.derivesFrom && <small> · de {r.derivesFrom}</small>}</li>; })}</ol>
        </div>)}
      </div>
    </section>}

    {notes.length > 0 && <section className="pp-block pp-notes">
      <h3>Notas del Perfil</h3>
      <ol>{notes.map((n, i) => <li key={i}>{n}</li>)}</ol>
    </section>}
    <p className="pp-foot">Versión compacta del {profile.title}. El documento completo contiene la lectura de conjunto, el desarrollo de cada conclusión y la evidencia.</p>
  </article>;
}
