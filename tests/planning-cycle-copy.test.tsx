import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { HomePortada } from "../src/ui/components/HomePortada";
import { ProcessPresentation } from "../src/ui/components/ProcessPresentation";
import { PLANNING_CYCLE_STEPS } from "../src/ui/components/planningCycleSteps";

describe("Terminología común de las fases", () => {
  it("la portada y el cierre de Proceso usan exactamente el mismo ciclo vigente", () => {
    const home=renderToStaticMarkup(<HomePortada municipality={{name:"Zagra"}} onNavigate={()=>{}} onChangeMunicipality={()=>{}}/>);
    const close=renderToStaticMarkup(<ProcessPresentation slides={[{type:"closing",municipality:"Zagra"}]} onClose={()=>{}} onGoToCycle={()=>{}}/>);
    expect(PLANNING_CYCLE_STEPS[1].verb).toBe("Perfil local de salud");
    for(const step of PLANNING_CYCLE_STEPS) for(const markup of [home,close]) {
      expect(markup).toContain(step.verb);
      expect(markup).toContain(step.desc);
      expect(markup).not.toContain("Perfilar");
    }
  });
});
