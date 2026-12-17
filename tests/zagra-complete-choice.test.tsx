import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { ACTION_PLAN_CATALOG } from "../src/domain/action-plan-catalog/ActionPlanCatalog";
import { zagraCompleteChoiceOffer, zagraChoiceOffer } from "../src/application/action-plan/zagraProposalChoice";
import { createGroupMotorProfileApproval, createMunicipalChoiceConsultation, municipalChoiceAsksLines, municipalChoiceCodes, municipalChoiceDictionary, municipalChoiceIsCurrent, municipalChoiceSelection } from "../src/application/action-plan/municipalChoice";
import { MunicipalChoicePanel, MunicipalChoiceSpace } from "../src/ui/components/MunicipalChoice";
import { initialZagraSelection, ZAGRA_PROPOSAL_BLOCKS } from "../src/application/process/zagraMeetingPresentation";

const approval = createGroupMotorProfileApproval({id:"profile-zagra", title:"Perfil vigente", status:"validated"}, {sessionDate:"2026-12-16", recordedBy:"Equipo"}, "2026-12-17T08:00:00Z");
const offer = zagraCompleteChoiceOffer(ACTION_PLAN_CATALOG, approval);
const specifics = offer.lines.flatMap(l=>l.generals.flatMap(g=>g.specifics));
const countGenerals = offer.lines.reduce((a,l)=>a+l.generals.length,0);

describe("Zagra elige: oferta completa e independiente de su propuesta de Plan", () => {
  it("incluye todas las líneas y todos los objetivos literales existentes, más las parejas revisadas", () => {
    expect(offer.lines.map(l=>l.moduleId)).toEqual(ACTION_PLAN_CATALOG.map(l=>l.id));
    expect(offer.basis).toBe("catalogo");
    expect(offer.catalogScope).toBe("catalogo-completo");
    expect(offer.priorityId).toBeUndefined();
    for (const module of ACTION_PLAN_CATALOG) {
      const line=offer.lines.find(l=>l.moduleId===module.id)!;
      for(const general of module.generalObjectives) {
        expect(line.generals.map(g=>g.label)).toContain(general.title);
        for(const specific of general.specificObjectives) expect(line.generals.flatMap(g=>g.specifics.map(s=>s.label))).toContain(specific.title);
      }
    }
    for (const block of ZAGRA_PROPOSAL_BLOCKS) {
      const line=offer.lines.find(l=>l.title===block.line)!;
      expect(line.generals.map(g=>g.label)).toContain(block.generalObjective);
      for(const specific of block.objectives) expect(line.generals.flatMap(g=>g.specifics).find(s=>s.label===specific.title)).toMatchObject({indicator:specific.indicator!.title, indicatorSource:specific.indicator!.source});
    }
    expect(municipalChoiceCodes(offer.lines).size).toBe(offer.lines.length+countGenerals+specifics.length);
    expect(initialZagraSelection().size).toBe(8);
  });
  it("ni preselección parcial ni vacía recorta la oferta; REDCap pregunta líneas, generales y específicos", () => {
    expect(municipalChoiceSelection(offer, initialZagraSelection())).toEqual(offer);
    expect(municipalChoiceSelection(offer,new Set())).toEqual(offer);
    expect(municipalChoiceAsksLines(offer)).toBe(true);
    const consultation=createMunicipalChoiceConsultation("zagra",offer,undefined,{municipalityName:"Zagra"});
    const dictionary=municipalChoiceDictionary(consultation);
    for(const line of offer.lines) {
      expect(dictionary).toContain(line.title);
      for(const general of line.generals) {
        expect(dictionary).toContain(general.label.replaceAll('"','""'));
        for(const specific of general.specifics) expect(dictionary).toContain(specific.label.replaceAll('"','""'));
      }
    }
    expect(municipalChoiceIsCurrent(consultation,"zagra",offer)).toBe(true);
    expect(municipalChoiceIsCurrent({...consultation,lines:consultation.lines.slice(0,2)},"zagra",offer)).toBe(false);
    const old=createMunicipalChoiceConsultation("zagra",zagraChoiceOffer("decision-1"));
    expect(municipalChoiceIsCurrent(old,"zagra",offer)).toBe(false);
    expect(()=>createMunicipalChoiceConsultation("zagra",zagraCompleteChoiceOffer(ACTION_PLAN_CATALOG))).toThrow(/aprobación del Perfil/);
  });
  it("presenta la misma oferta completa en Elige y GES, sin controles de recorte", () => {
    const common={municipalityId:"zagra",municipalityName:"Zagra",offer,consultations:[]};
    const markup=renderToStaticMarkup(<MunicipalChoiceSpace {...common} onOpenManager={()=>{}}/>);
    const ges=renderToStaticMarkup(<MunicipalChoicePanel {...common} onOpenPlan={()=>{}}/>);
    const count=`${offer.lines.length} líneas, ${countGenerals} objetivos generales y ${specifics.length} objetivos específicos`;
    expect(markup).toContain(count);
    expect(ges).toContain(count);
    expect(markup).not.toContain("Desmarcar todo");
    expect(markup).toContain("no priorizadas");
    expect(ges).toContain("independiente de las líneas adoptadas");
    for(const l of offer.lines) expect(markup).toContain(l.title);
  });
});
