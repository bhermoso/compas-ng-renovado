import { ZAGRA_PROPOSAL_LINES } from "../process/zagraMeetingPresentation";
import { municipalChoiceSelection, type MunicipalChoiceOffer } from "./municipalChoice";

/** La oferta deriva del mismo modelo del árbol, presentación y exportación. No del catálogo anterior. */
export const ZAGRA_PROPOSAL_VERSION = "zagra-2026-12-17";
const MODULE_IDS: Record<string, string> = {
  "Envejecimiento saludable": "env-2027-2030",
  "Bienestar emocional y salud mental": "bem-2027-2030",
};
export function zagraChoiceOffer(priorityId?: string): MunicipalChoiceOffer {
  return {
    basis: "grupo-motor", format: "literal", proposalVersion: ZAGRA_PROPOSAL_VERSION,
    ...(priorityId ? { priorityId } : {}),
    lines: ZAGRA_PROPOSAL_LINES.map(({line, blocks}, li) => ({
      moduleId: MODULE_IDS[line], moduleVersion: ZAGRA_PROPOSAL_VERSION, title: line,
      // Las dos líneas son encabezados; no añadir otro objetivo estratégico que no figura en la propuesta.
      strategicObjective: "",
      generals: blocks.map((block, gi) => ({
        code: `ZAGRA-PROP-OG-${li + 1}.${gi + 1}`,
        label: block.generalObjective!, source: block.generalSource, blockTitle: block.title,
        specifics: block.objectives.map(item => ({
          code: item.code, label: item.title, source: item.source, indicator: item.indicator?.title,
          indicatorSource: item.indicator?.source, localScope: item.localScope,
          comparison: item.indicator?.comparison, caution: item.indicator?.caution,
        })),
      })),
    })),
  };
}

/** Solo se puede generar para una decisión vigente que adopta las líneas de la propuesta. */
export function zagraChoicePriorityId(priorityId: string | undefined, adopted: readonly string[]): string | undefined {
  return priorityId && Object.values(MODULE_IDS).every(id => adopted.includes(id)) ? priorityId : undefined;
}

export function zagraSelectedChoice(offer: MunicipalChoiceOffer, selection: ReadonlySet<string>): MunicipalChoiceOffer {
  return municipalChoiceSelection(offer, selection);
}

/** Solo los específicos son marcas editables del Plan. Los padres se derivan de ellos. */
export function zagraSpecificSelection(offer: MunicipalChoiceOffer, marked: ReadonlySet<string>): Set<string> {
  return new Set(offer.lines.flatMap(line => line.generals.flatMap(g => g.specifics.filter(s => marked.has(s.code)).map(s => s.code))));
}
