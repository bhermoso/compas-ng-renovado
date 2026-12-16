import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { zagraChoiceOffer, zagraSelectedChoice, zagraSpecificSelection, zagraChoicePriorityId } from "../src/application/action-plan/zagraProposalChoice";
import { createMunicipalChoiceConsultation, municipalChoiceDictionary, municipalChoiceIsCurrent, municipalChoiceOffer, municipalChoiceCodes } from "../src/application/action-plan/municipalChoice";
import { ZAGRA_PROPOSAL_LINES, initialZagraSelection, formatZagraSelection } from "../src/application/process/zagraMeetingPresentation";
import { MunicipalChoicePanel, MunicipalChoiceSpace } from "../src/ui/components/MunicipalChoice";
import { ZagraProposalTree } from "../src/ui/components/ZagraProposalTree";
import { ACTION_PLAN_CATALOG } from "../src/domain/action-plan-catalog/ActionPlanCatalog";
import { LocalHealthPlanOutline } from "../src/ui/components/LocalHealthPlanOutline";

const offer = zagraChoiceOffer("decision-1");
const selection = initialZagraSelection();
const selected = zagraSelectedChoice(offer, selection);
const specifics = ZAGRA_PROPOSAL_LINES.flatMap(l => l.blocks.flatMap(b => b.objectives));
const consultation = createMunicipalChoiceConsultation("zagra", selected, "2026-12-16T21:00:00Z", {municipalityName:"Zagra"});

describe("La propuesta única de Zagra se comparte entre Plan, Proceso, Elige, REDCap y GES", () => {
  it("reproduce las dos líneas, cuatro generales y ocho específicos con todos los textos, fuentes y ámbitos", () => {
    expect(offer.lines.map(l => l.title)).toEqual(ZAGRA_PROPOSAL_LINES.map(l => l.line));
    const generals = offer.lines.flatMap(l => l.generals);
    expect(generals.map(g => g.label)).toEqual(ZAGRA_PROPOSAL_LINES.flatMap(l => l.blocks.map(b => b.generalObjective)));
    expect(generals.map(g => g.specifics.length)).toEqual([2,2,2,2]);
    expect(generals.flatMap(g => g.specifics)).toEqual(specifics.map(s => ({ code:s.code,label:s.title,source:s.source,indicator:s.indicator?.title,indicatorSource:s.indicator?.source,localScope:s.localScope,comparison:s.indicator?.comparison,caution:s.indicator?.caution })));
    expect(zagraSpecificSelection(offer, municipalChoiceCodes(offer.lines))).toEqual(selection);
    expect(generals[3].blockTitle).toBe("Identificación, mapeo y recomendación de activos");
  });
  it("el diccionario nuevo no contiene los objetivos anteriores y conserva la selección literal", () => {
    const dictionary = municipalChoiceDictionary(consultation);
    specifics.forEach(s => expect(dictionary).toContain(s.title));
    expect(dictionary).not.toContain("Aumentar el bienestar emocional de la población andaluza");
    expect(dictionary).not.toContain("Favorecer redes y estructuras comunitarias de apoyo mutuo");
    expect(dictionary).toContain("Te presentamos las líneas que el Grupo Motor ha priorizado");
    expect(municipalChoiceIsCurrent(consultation,"zagra",selected)).toBe(true);
    const old = createMunicipalChoiceConsultation("zagra",municipalChoiceOffer(ACTION_PLAN_CATALOG,ACTION_PLAN_CATALOG.filter(m=>offer.lines.some(l=>l.moduleId===m.id)),"decision-1"));
    expect(municipalChoiceIsCurrent(old,"zagra",selected)).toBe(false);
    const changed = new Set(selection); changed.delete(specifics[7].code);
    const next = zagraSelectedChoice(offer,changed);
    expect(next.lines.flatMap(l=>l.generals.flatMap(g=>g.specifics))).toHaveLength(7);
    expect(municipalChoiceIsCurrent(consultation,"zagra",next)).toBe(false);
    expect(formatZagraSelection(changed)).toContain("- Selección: No marcado");
  });
  it("muestra la preselección y sus fuentes en Elige y el mismo recuento en GES", () => {
    const common = {municipalityId:"zagra",municipalityName:"Zagra",consultations:[]};
    const markup = renderToStaticMarkup(createElement(MunicipalChoiceSpace,{...common,offer,controlledSelection:selection,onControlledSelectionChange:()=>{},onOpenManager:()=>{}}));
    expect(markup).toContain("2 líneas, 4 objetivos generales y 8 objetivos específicos");
    expect(markup).toContain("Identificación, mapeo y recomendación de activos");
    specifics.forEach(s => {expect(markup).toContain(s.title);expect(markup).toContain(s.indicator!.title);expect(markup).toContain(s.indicator!.source);});
    const ges = renderToStaticMarkup(createElement(MunicipalChoicePanel,{...common,offer:selected,onOpenPlan:()=>{}}));
    expect(ges).toContain("2 líneas, 4 objetivos generales y 8 objetivos específicos");
    const tree = createElement(ZagraProposalTree,{selection,onChange:()=>{}});
    const outline = renderToStaticMarkup(createElement(LocalHealthPlanOutline,{municipalityId:"zagra",municipalityName:"Zagra",province:"Granada",pslStatus:"validated",pslCompiled:true,proposalContent:tree}));
    expect(outline).toContain("Porcentaje de UGC con mapa de activos actualizado");
    expect(outline).not.toContain("forman parte de la selección territorial actual");
  });
  it("no prepara una consulta sin la priorización registrada de ambas líneas", () => {
    expect(zagraChoicePriorityId("decision-1",[offer.lines[0].moduleId])).toBeUndefined();
    expect(zagraChoicePriorityId("decision-1",offer.lines.map(l=>l.moduleId))).toBe("decision-1");
    expect(()=>createMunicipalChoiceConsultation("zagra",zagraChoiceOffer())).toThrow(/priorización vigente/);
  });
});
