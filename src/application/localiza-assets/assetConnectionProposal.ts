/**
 * Propuesta de COMPÁS de conexiones de los activos (decisión del responsable, 19/12/2026):
 * la declaración de conexiones entre activos, conclusiones, recomendaciones y Plan de Acción
 * llega siempre con una propuesta de COMPÁS que el equipo técnico acepta, cambia o sustituye.
 *
 * Solo para activos: recursos y actividades identificados de forma participativa en Localiza
 * Salud. La propuesta parte de las temáticas que la ficha declara y las relaciona, por términos
 * explícitos, con los temas, las conclusiones y recomendaciones del Perfil vigente y las líneas
 * del Plan. Cada propuesta lleva su motivo. Una declaración del equipo técnico prevalece.
 */
import type { ConnectionTarget } from "./assetConnections";
import { TOPICS } from "./assetConnections";

export interface ProposalAsset { atomId: string; nombre: string; tematicas: readonly string[] }
export interface ProposalText { id: string; text: string }
export interface ProposalLine { moduleId: string; title: string }
export interface ConnectionProposal { asset: { atomId: string; nombre: string }; target: ConnectionTarget; motivo: string }

const fold = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Temática de Localiza Salud → tema de la priorización, línea del Plan y términos en el Perfil. */
const THEMES: ReadonlyArray<{ localiza: RegExp; topic?: string; line?: string; terms: RegExp }> = [
  { localiza: /bienestar emocional/, topic: "bienestar-emocional", line: "bem-2027-2030", terms: /bienestar emocional|salud mental|malestar emocional|soledad|ansiedad|estres/ },
  { localiza: /actividad fisica/, topic: "actividad-fisica", line: "hab-2027-2030", terms: /actividad fisica|sedentari|ejercicio|deporte/ },
  { localiza: /alimentacion/, topic: "alimentacion", line: "hab-2027-2030", terms: /alimentacion|obesidad|sobrepeso|nutricion/ },
  { localiza: /envejecimiento activo/, line: "env-2027-2030", terms: /envejecimiento|personas mayores|mayores de 65/ },
  { localiza: /tabaco|alcohol|drogas|adicci/, topic: "tabaco-alcohol-drogas", line: "adi-2027-2030", terms: /tabaco|alcohol|adiccion|drogas|consumo/ },
  { localiza: /salud sexual|sexualidad/, topic: "sexualidad-salud", terms: /salud sexual|sexualidad/ },
  { localiza: /genero|violencia/, topic: "violencia-genero", line: "equidad-2027-2030", terms: /violencia de genero|genero/ },
  { localiza: /exclusion|vulnerab/, line: "equidad-2027-2030", terms: /exclusion|desigualdad|desempleo|pobreza|vulnerab/ },
  { localiza: /medio ?ambiente|entorno/, topic: "medioambiente", terms: /medioambiente|medio ambiente|contaminacion|entorno/ },
];

export function proposeAssetConnections(assets: readonly ProposalAsset[], conclusions: readonly ProposalText[],
  recommendations: readonly ProposalText[], lines: readonly ProposalLine[]): ConnectionProposal[] {
  const out: ConnectionProposal[] = [];
  const push = (asset: ProposalAsset, target: ConnectionTarget, motivo: string) => {
    if (!out.some(p => p.asset.atomId === asset.atomId && p.target.kind === target.kind && p.target.id === target.id))
      out.push({ asset: { atomId: asset.atomId, nombre: asset.nombre }, target, motivo });
  };
  for (const asset of assets) {
    for (const theme of THEMES) {
      const tematica = asset.tematicas.find(t => theme.localiza.test(fold(t)));
      if (!tematica) continue;
      const why = `Su ficha de Localiza Salud declara la temática «${tematica}»`;
      const topic = theme.topic && TOPICS.find(t => t.id === theme.topic);
      if (topic) push(asset, topic, `${why}.`);
      for (const c of conclusions) if (theme.terms.test(fold(c.text)))
        push(asset, { kind: "conclusion", id: c.id, label: `${c.id} · ${c.text.slice(0, 90)}${c.text.length > 90 ? "…" : ""}` }, `${why}, de la que trata la conclusión ${c.id}.`);
      for (const r of recommendations) if (theme.terms.test(fold(r.text)))
        push(asset, { kind: "recomendacion", id: r.id, label: `${r.id} · ${r.text.slice(0, 90)}${r.text.length > 90 ? "…" : ""}` }, `${why}, a la que se refiere la recomendación ${r.id}.`);
      const line = theme.line && lines.find(l => l.moduleId === theme.line);
      if (line) push(asset, { kind: "linea", id: line.moduleId, label: line.title }, `${why}, que corresponde a la línea «${line.title}» del Plan de Acción.`);
    }
  }
  return out;
}
