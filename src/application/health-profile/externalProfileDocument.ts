import type { ExternalHealthProfile } from '../../domain/health-profile/ExternalHealthProfile';
import type { PSLCDocumentModel, PSLCDocumentSection } from '../psl-c-export/pslcDocumentModel';
import { parseProfileStructure, recommendationParts } from './profileStructure';
import { comparatorsOf, comparisonUnit, formatComparisonValue } from './profileDashboard';
import { discardedPresentation, omitProposalParagraphs, omitProposals } from './profileChoices';

export const DISCARDED_LABEL = '[Descartada por el equipo técnico]';

/** Mechanical layout of supplied content. No diagnostic inference or generated narrative. */
export function externalProfileDocument(profile: ExternalHealthProfile, municipalityName: string): PSLCDocumentModel {
 const sections: PSLCDocumentSection[] = [];
 // En borrador, lo descartado se rotula; validada la revisión, la versión institucional lo omite
 // (CONTRACT-PROFILE-PRODUCTION-AND-CUSTODY §7.3). El texto guardado no cambia.
 const { labelled: discarded, omitted } = discardedPresentation(profile);
 const idOf = (p: string) => /^([CR]\d+)[.\s]/.exec(p.trim())?.[1];
 const mark = (p: string) => { const id = idOf(p); return id && discarded.has(id) ? `${DISCARDED_LABEL} ${p}` : p; };
 const kept = (p: string) => { const id = idOf(p); return !id || !omitted.has(id); };
 const body = (paragraphs: string[]) => omitProposalParagraphs(paragraphs, omitted).map(mark);
 const stored = profile.text ? parseProfileStructure(profile.text) : undefined;
 if (!stored?.overallReading.length && !stored?.summary.length && profile.summary) sections.push({title:'Lectura de conjunto',level:1,paragraphs:[profile.summary]});
 if (!stored?.conclusions.length && profile.findings.some(Boolean)) sections.push({title:'Principales hallazgos',level:1,paragraphs:profile.findings.filter(Boolean).filter(kept).map(mark)});
 for (const result of profile.results) sections.push({title:result.title,level:2,paragraphs:[
  `${result.value} ${result.unit}`.trim(),
  `Fuente: ${result.source}${result.page ? ` · ${result.page}` : ''}`,
  `Periodo: ${result.period || 'No indicado'} · Ámbito: ${result.scale || 'No indicado'}${result.denominator ? ` · Base: ${result.denominator}` : ''}`,
  ...comparatorsOf(result).map(c => `Referencia ${c.label}: ${formatComparisonValue(c.value)} ${comparisonUnit(result.unit, c.label)}`),
  ...(result.caution ? [result.caution] : []),
 ]});
 if (profile.text) {
  // El texto se maqueta por sus apartados reconocidos; si no hay estructura, en un único bloque.
  const structure = omitProposals(stored!, omitted);
  const titled = structure.sections.filter(s => s.title !== 'Inicio');
  if (titled.length >= 1) {
   sections.push({title:'Texto del perfil · esta revisión',level:1,paragraphs:structure.sections.find(s => s.title === 'Inicio')?.paragraphs ?? []});
   const conclusionChapter = titled.find(s=>s.level===1&&/conclusiones/i.test(s.title));
   const recommendationChapter = titled.find(s=>s.level===1&&/recomendaciones/i.test(s.title));
   for (const s of titled) {
    const isConclusions = s===conclusionChapter && !!stored?.conclusions.length;
    const isRecommendations = s===recommendationChapter && !!stored?.recommendations.length;
    const first = s.paragraphs.findIndex(p=>isConclusions?/^C\d+[.\s]/.test(p):/^R\d+\b/.test(p));
    const intro = first>0 ? s.paragraphs.slice(0,first) : [];
    const paragraphs = isConclusions ? [...intro,...structure.conclusions.flatMap(c=>[mark(c.id+'. '+c.title),...c.body,...(c.leadsTo?['Lleva a '+c.leadsTo]:[])])] : isRecommendations ? [...intro,...structure.recommendations.flatMap(r=>{const {title,body:text}=recommendationParts(r);return [mark(r.id+'. '+(title??r.type??'Recomendación')),(r.type&&title?r.type+'. ':'')+text,...(r.derivesFrom?['Deriva de '+r.derivesFrom]:[])];})] : body(s.paragraphs);
    sections.push({title:s.title,level:2,paragraphs});
   }
  } else sections.push({title:'Texto del perfil · esta revisión',level:1,paragraphs:body(profile.text.split(/\n\s*\n/).filter(Boolean))});
 }
 if (profile.limitations.some(Boolean)) sections.push({title:'Limitaciones y cautelas',level:1,paragraphs:profile.limitations.filter(Boolean)});
 if (!stored?.recommendations.length && profile.areas.length) sections.push({title:'Áreas propuestas para la deliberación',level:1,paragraphs:profile.areas.filter(a=>kept(a.title)&&!omitted.has(a.id)).flatMap(a=>[mark(a.title),...(a.rationale?[a.rationale]:[])])});
 return {title:profile.title,subtitle:`Perfil de Salud Local · ${municipalityName}`,producto:'Perfil de Salud Local',ambito:municipalityName,portada:[
  profile.period || 'Periodo no declarado',`Autoría del contenido: ${profile.author || 'No declarada'}`,
  `Versión: ${profile.id} · ${profile.createdAt}`,
  profile.status === 'validated' ? `Validación técnica: ${profile.validatedBy} · ${profile.validatedAt}` : 'En revisión · sin validación técnica registrada',
  'Contenido elaborado fuera de COMPÁS. Maquetación de esta revisión; los archivos originales se conservan por separado.',
 ],sections,fileName:`perfil-${profile.municipalityId.replace(/[^a-z0-9-]/gi,'-')}-${profile.id.replace(/[^a-z0-9-]/gi,'-')}.docx`};
}
