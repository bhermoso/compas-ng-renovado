import { COMPAS_TERMS, compasTerm, type CompasTermId } from "../../domain/glossary/compasTerms";
import "./CompasTerms.css";

/** Explicación plegable de uno o varios términos de COMPÁS, junto al texto que los usa. */
export function TermHint({ ids, label = "¿Qué significa?" }: { ids: readonly CompasTermId[]; label?: string }) {
  if (!ids.length) return null;
  return (
    <details className="compas-term">
      <summary>{label}</summary>
      <dl>{ids.map(id => { const t = compasTerm(id); return <div key={id}><dt>{t.term}</dt><dd>{t.definition}</dd></div>; })}</dl>
    </details>
  );
}

/** Todos los términos de COMPÁS, con el contrato del que procede cada definición. */
export function CompasGlossary() {
  return (
    <details className="compas-term compas-term--all">
      <summary>Términos de COMPÁS</summary>
      <dl>{COMPAS_TERMS.map(t => <div key={t.id}><dt>{t.term}</dt><dd>{t.definition} <span className="compas-term__source">{t.source}.</span></dd></div>)}</dl>
    </details>
  );
}
