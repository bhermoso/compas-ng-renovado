import type { ExternalHealthProfile, ProfileResult } from "../../domain/health-profile/ExternalHealthProfile";
import type { ProfileStructure } from "../../application/health-profile/profileStructure";
import { recommendationParts } from "../../application/health-profile/profileStructure";
import { comparableForChart, GEO_COLUMNS, plotValue, recommendationsOf } from "../../application/health-profile/profileProducts";
import { comparatorsOf, formatComparisonValue, headlineResults } from "../../application/health-profile/profileDashboard";
import "./ProfileProducts.css";

const unitOf = (u: string) => (u.startsWith("%") ? "%" : u);
const GEO_MARK: Record<string, string> = { distrito: "D", provincia: "P", andalucia: "A", espana: "E" };
const TYPES = [
  { type: "Conocer", lead: "Saber más" },
  { type: "Contrastar", lead: "Preguntar a quien lo vive" },
  { type: "Abordar", lead: "Actuar" },
] as const;

/** Una fila del gráfico de puntos: el municipio frente a sus comparadores, en la escala de su propia unidad. */
function DotRow({ r, municipalityName }: { r: ProfileResult; municipalityName: string }) {
  const own = plotValue(r)!;
  const comps = comparatorsOf(r).map(c => ({ ...c, mark: GEO_MARK[GEO_COLUMNS.find(g => g.match.test(c.label))?.id ?? ""] ?? "·" }));
  // Escala propia de la fila, ajustada al rango de valores (gráfico de puntos: no exige origen en cero).
  const values = [own, ...comps.map(c => c.value)];
  const hi = Math.max(...values), lo0 = Math.min(...values);
  const span = hi - lo0 || Math.abs(hi) || 1;
  const lo = Math.max(0, lo0 - span * 0.7), top = hi + span * 0.25;
  const x = (v: number) => `${6 + ((v - lo) / (top - lo)) * 88}%`;
  return <div className="pi-dot">
    <p className="pi-dot__label">{r.title}<small> · {r.period}</small></p>
    <div className="pi-dot__track" role="img"
      aria-label={`${r.title}: ${municipalityName} ${r.value} ${unitOf(r.unit)}; ${comps.map(c => `${c.label} ${formatComparisonValue(c.value)}`).join("; ")}`}>
      {comps.map(c => <span key={`g-${c.label}`} className="pi-dot__gap" style={{ left: x(Math.min(own, c.value)), width: `calc(${x(Math.max(own, c.value))} - ${x(Math.min(own, c.value))})` }} />)}
      {comps.map(c => <span key={c.label} className="pi-dot__comp" style={{ left: x(c.value) }}>{c.mark}</span>)}
      <span className="pi-dot__own" style={{ left: x(own) }} />
    </div>
    <p className="pi-dot__values"><b>{r.value} {unitOf(r.unit)}</b>{comps.map(c => <span key={c.label}><i>{c.mark}</i> {formatComparisonValue(c.value)}</span>)}</p>
  </div>;
}

/**
 * Perfil infográfico: el Perfil validado en una lámina visual, para presentar y difundir.
 * No añade datos ni juicios: muestra las cifras con sus comparadores, sin colores de valoración (Art. 17 quater).
 */
export function ProfileInfographic({ profile, structure, municipalityName, omitted, onPrint }: {
  profile: ExternalHealthProfile; structure?: ProfileStructure; municipalityName: string; omitted?: ReadonlySet<string>; onPrint?: () => void;
}) {
  const heads = headlineResults(profile.results, 4);
  const dots = comparableForChart(profile.results, 10);
  const priorities = profile.results.filter(r => /prioriz/i.test(r.topic ?? "") && plotValue(r) !== undefined && /%/.test(r.unit))
    .sort((a, b) => plotValue(b)! - plotValue(a)!).slice(0, 6);
  const assets = profile.results.filter(r => /activo/i.test(r.topic ?? ""));
  const conclusions = (structure?.conclusions ?? []).filter(c => !omitted?.has(c.id));
  const recommendations = (structure?.recommendations ?? []).filter(r => !omitted?.has(r.id));
  const usedMarks = [...new Set(dots.flatMap(r => comparatorsOf(r).map(c => GEO_COLUMNS.find(g => g.match.test(c.label))?.id).filter(Boolean)))] as string[];

  return <article className="pp pi pp-print-root" aria-label={`Perfil infográfico de ${municipalityName}`}>
    <header className="pi-hero">
      <div className="pi-hero__text">
        <p className="pp-eyebrow">Perfil de Salud Local</p>
        <h2>{municipalityName}</h2>
        <p>{profile.title}{profile.status === "validated" ? " · validado por el equipo técnico" : " · en revisión"}</p>
      </div>
      {onPrint && <button type="button" className="pp-print pp-print--light accion accion--consulta" onClick={onPrint}>Imprimir o guardar en PDF</button>}
      {heads.length > 0 && <dl className="pi-hero__figures">
        {heads.map(r => <div key={r.id}><dd>{r.value}<small> {unitOf(r.unit)}</small></dd><dt>{r.title}</dt><dd className="pi-hero__period">{r.period}</dd></div>)}
      </dl>}
    </header>

    {conclusions.length > 0 && <section className="pi-section">
      <h3><span>01</span> Qué concluye el Perfil</h3>
      <ol className="pi-conclusions">
        {conclusions.map(c => {
          const recs = structure ? recommendationsOf(structure, c.id) : [];
          return <li key={c.id}><b>{c.id}</b><p>{c.title.replace(/^C\d+\.?\s*/, "")}</p>{recs.length > 0 && <small>→ {recs.join(" · ")}</small>}</li>;
        })}
      </ol>
    </section>}

    {dots.length > 0 && <section className="pi-section">
      <h3><span>02</span> {municipalityName} frente a su entorno</h3>
      <p className="pi-legend"><span className="pi-legend__own" /> {municipalityName}
        {usedMarks.map(m => <span key={m} className="pi-legend__item"><i>{GEO_MARK[m]}</i> {GEO_COLUMNS.find(g => g.id === m)!.label}</span>)}
        <span className="pi-legend__note">Cada fila tiene su propia escala.</span></p>
      <div className="pi-dots">{dots.map(r => <DotRow key={r.id} r={r} municipalityName={municipalityName} />)}</div>
    </section>}

    {(priorities.length > 0 || assets.length > 0) && <section className="pi-section pi-two">
      {priorities.length > 0 && <div>
        <h3><span>03</span> Qué prioriza la ciudadanía</h3>
        <ul className="pi-bars">{priorities.map(r => <li key={r.id}>
          <span className="pi-bars__label">{r.title.replace(/^Priorizaci[oó]n:\s*/i, "")}</span>
          <span className="pi-bars__track"><span className="pi-bars__fill" style={{ width: `${Math.min(100, plotValue(r)!)}%` }} /></span>
          <b>{r.value} %</b>
        </li>)}</ul>
        <p className="pi-small">{[priorities[0].period, priorities[0].caution].filter(Boolean).join(" · ")}</p>
      </div>}
      {assets.length > 0 && <div>
        <h3><span>{priorities.length ? "04" : "03"}</span> Activos para la salud</h3>
        <ul className="pi-assets">{assets.map(r => <li key={r.id}><b>{r.value}</b> <span>{r.title}</span><small>{r.period}</small></li>)}</ul>
        <p className="pi-small">Fuente: Localiza Salud.</p>
      </div>}
    </section>}

    {recommendations.length > 0 && <section className="pi-section">
      <h3><span>{String(3 + Number(priorities.length > 0) + Number(assets.length > 0)).padStart(2, "0")}</span> Qué recomienda</h3>
      <div className="pi-recs">
        {TYPES.map(t => ({ ...t, items: recommendations.filter(r => r.type === t.type) })).filter(t => t.items.length).map(t => <div key={t.type} className={`pi-recs__col pi-recs__col--${t.type.toLowerCase()}`}>
          <h4>{t.type}<small>{t.lead}</small></h4>
          <ul>{t.items.map(r => { const parts = recommendationParts(r); return <li key={r.id}><b>{r.id}</b> {(parts.title ?? parts.body).replace(/^R\d+\.?\s*/, "")}</li>; })}</ul>
        </div>)}
      </div>
    </section>}

    <footer className="pi-foot">Lámina del {profile.title}. Las cifras se reproducen tal como las publica cada fuente; el documento completo contiene la evidencia y el desarrollo de cada conclusión.</footer>
  </article>;
}
