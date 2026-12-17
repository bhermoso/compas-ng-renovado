import React from "react";
import { createRoot } from "react-dom/client";
import "../../src/index.css";
import "../../src/App.css";
import { CompasCover, HomePortada } from "../../src/ui/components/HomePortada";
import { ProcessPresentation } from "../../src/ui/components/ProcessPresentation";
import { MunicipalChoiceSpace } from "../../src/ui/components/MunicipalChoice";
import { zagraCompleteChoiceOffer } from "../../src/application/action-plan/zagraProposalChoice";
import { ACTION_PLAN_CATALOG } from "../../src/domain/action-plan-catalog/ActionPlanCatalog";
import { zagraMeetingSlides } from "../../src/application/process/zagraMeetingPresentation";
import { municipalChoiceInfographicHtml } from "../../src/application/action-plan/municipalChoiceInfographic";

const view = new URLSearchParams(location.search).get("view") ?? "home";
const meetingSlides = zagraMeetingSlides([{type:"cover",municipality:"Zagra",profileTitle:"Perfil 0.11.0",validatedAt:"2026-12-16"}],undefined,"2026-12-16");
const title = view === "elige" ? "Zagra elige" : view === "perfil" ? "Perfil de Salud Local" : view === "diagnostico" ? "Diagnóstico territorial" : "Plan de Acción";
createRoot(document.getElementById("root")!).render(
  view === "home" ? <div className="app-shell app-shell--home"><HomePortada municipality={{ name:"Zagra", province:"Granada" }} onNavigate={()=>{}} onChangeMunicipality={()=>{}}/></div>
  : view === "presentation" ? <ProcessPresentation slides={[{ type:"cover", municipality:"Zagra", profileTitle:"Perfil 0.11.0", meetingLabel:"Grupo Motor · 17 de diciembre de 2026 · Del Perfil al Plan de Acción", validatedAt:"2026-12-16" }]} onClose={()=>{}} onGoToCycle={()=>{}}/>
  : view === "closing" ? <ProcessPresentation slides={[{ type:"closing", municipality:"Zagra", pendingChoices:2 }]} onClose={()=>{}} onGoToCycle={()=>{}}/>
  : view === "meeting" || view === "review" ? <ProcessPresentation slides={meetingSlides} initialIndex={view === "meeting" ? 1 : meetingSlides.length - 1} onClose={()=>{}} onGoToCycle={()=>{}}/>
  : view === "elige" ? <MunicipalChoiceSpace municipalityId="zagra" municipalityName="Zagra" offer={zagraCompleteChoiceOffer(ACTION_PLAN_CATALOG)} consultations={[]} onOpenManager={()=>{}}/>
  : view === "redcap" ? <div dangerouslySetInnerHTML={{__html:municipalChoiceInfographicHtml("Zagra", undefined, new URL(`${import.meta.env.BASE_URL}branding/`,location.href).href)}}/>
  : <section className="hp workspace-page">
      <CompasCover title={title} context="04 · Planificar" subtitle="Zagra · Granada · INE 18192"
        side={<p className="hp-cover__mission">COMPÁS aporta candidaturas desde la Lectura Estratégica Local y la selección del Grupo Motor; no selecciona prioridades ni adopta compromisos municipales.</p>}/>
    </section>
);
