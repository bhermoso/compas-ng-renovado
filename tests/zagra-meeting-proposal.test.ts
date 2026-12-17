import { describe, expect, it } from "vitest";
import { zagraMeetingSlides, ZAGRA_PROPOSAL_BLOCKS } from "../src/application/process/zagraMeetingPresentation";
import { STRATEGIC_REPERTOIRE } from "../src/domain/strategy/StrategicRepertoire";

describe("Propuesta del Grupo Motor de Zagra", () => {
  it("ofrece un recorrido epidemiológico y participativo, con dos OG por línea y dos OE por OG", () => {
    const slides = zagraMeetingSlides([{ type: "cover", municipality: "Zagra", profileTitle: "Perfil 0.11.0" }]);
    expect(slides.length).toBeGreaterThanOrEqual(24);
    expect(slides.filter(s=>s.type === "objective-block")).toEqual(ZAGRA_PROPOSAL_BLOCKS);
    expect(slides.some(s=>s.type === "zagra-pyramid")).toBe(true);
    expect(slides.some(s=>s.type === "zagra-evidence" && s.metrics.some(m=>m.id === "diabetes" && m.period === "2015" && m.historical))).toBe(true);
    expect(slides.at(-1)?.type).toBe("proposal-review");
    expect(ZAGRA_PROPOSAL_BLOCKS.map(b => b.objectives.length)).toEqual([2, 2, 2, 2]);
    const lines = ZAGRA_PROPOSAL_BLOCKS.map(b => b.line);
    expect(new Set(lines).size).toBe(2);
    expect(lines.filter(l => l === lines[0])).toHaveLength(2);
    expect(zagraMeetingSlides([{ type: "cover", municipality: "Loja" }])).toEqual([]);
  });
  it("premarca ocho parejas distintas y reproduce sus fuentes del repertorio", () => {
    const pairs = ZAGRA_PROPOSAL_BLOCKS.flatMap(b => b.objectives);
    const literalTexts = STRATEGIC_REPERTOIRE.map(e => e.text);
    expect(pairs.every(p => p.recommended && p.source && p.indicator?.source)).toBe(true);
    expect(new Set(pairs.map(p => p.code)).size).toBe(8);
    expect(new Set(pairs.map(p => p.indicator?.title)).size).toBe(8);
    expect(pairs.every(p => literalTexts.includes(p.title) && literalTexts.includes(p.indicator!.title))).toBe(true);
    expect(ZAGRA_PROPOSAL_BLOCKS.every(b => literalTexts.includes(b.generalObjective!))).toBe(true);
    expect(ZAGRA_PROPOSAL_BLOCKS[0].generalObjective).toBe(STRATEGIC_REPERTOIRE.find(e => e.id === "mayores:P5.1.OG4")?.text);
    expect(pairs.every(p => p.indicator?.comparison && p.indicator.caution)).toBe(true);
  });
});

it("exporta una jerarquía inequívoca de líneas, objetivos generales, específicos e indicadores", async () => {
  const { formatZagraSelection, initialZagraSelection } = await import("../src/application/process/zagraMeetingPresentation");
  const selection = initialZagraSelection(); selection.delete("Soledades · OE2.2");
  const markdown = formatZagraSelection(selection);
  expect(markdown.match(/^## Línea /gm)).toHaveLength(2);
  expect(markdown.match(/^### Objetivo general /gm)).toHaveLength(4);
  expect(markdown.match(/^#### Objetivo específico /gm)).toHaveLength(8);
  expect(markdown.match(/^- \*\*Indicador oficial:\*\*/gm)).toHaveLength(8);
  expect(markdown.match(/^- Documento de procedencia del indicador:/gm)).toHaveLength(8);
  expect(markdown.match(/^- Fuente de medición y comparación:/gm)).toHaveLength(8);
  expect(markdown.match(/^- Selección: No marcado$/gm)).toHaveLength(1);
});

it("distingue el guion único de la reunión del archivo documental y enlaza al Plan", async () => {
  const { createElement } = await import("react");
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { ProcessPanel } = await import("../src/ui/components/ProcessPanel");
  const slides = [{type: "cover" as const, municipality: "Zagra", profileTitle: "Perfil 0.11.0", validatedAt: "2026-12-16"}];
  const markup = renderToStaticMarkup(createElement(ProcessPanel, { municipalityName: "Zagra", milestones: [], slides, authorName: "", onGoToCycle: () => undefined, section: "presentacion" }));
  expect(markup).toContain(`Presentación del Grupo Motor · 17 de diciembre · ${zagraMeetingSlides(slides).length} diapositivas`);
  expect(markup).toContain("Abrir la propuesta del Plan de Acción");
  expect(markup).toContain("Archivo documental del proceso (no es el guion de la reunión)");
  expect(markup).not.toContain("Consultar todos los bloques y objetivos del catálogo vigente");
  expect(markup).not.toContain("Consultar y seleccionar la propuesta en árbol");
  const journey = zagraMeetingSlides(slides)[1];
  expect(journey.type).toBe("zagra-story");
  if (journey.type === "zagra-story") expect(journey.cards.map(i => i.headline)).toEqual(["Diagnóstico", "Prioridades", "Perfil validado", "Plan de Acción"]);
  const approvedJourney = zagraMeetingSlides(slides, undefined, "2026-12-16")[1];
  if (approvedJourney.type === "zagra-story") expect(approvedJourney.cards[2]).toMatchObject({headline:"Perfil aprobado", detail:expect.stringContaining("16/12/2026")});
});

// Cambios de la revisión: resultado directo y actuaciones locales, sin comprometer prestaciones.
it("selecciona las parejas oficiales de resultado o cobertura revisadas, no los proxies retirados", () => {
  const pairs = ZAGRA_PROPOSAL_BLOCKS.flatMap(b => b.objectives);
  const mappings = [
    ["mayores:OE5.1", "mayores:I12"], ["mayores:P5.2.O1", "mayores:P5.2.I-voluntariado"],
    ["mayores:OE1.1", "mayores:I1"], ["mayores:OE1.2", "epvsa-indicadores:I1.1.5"],
    ["marco-soledades:2.2", "marco-soledades:I-reuniones-amigos"], ["epvsa:OE1.3", "epvsa-indicadores:I1.3.3"],
    ["epvsa-p04:O4", "esca:I2.1.2.1"], ["epvsa:OE1.7", "esca:I2.2.A"],
  ];
  expect(pairs.map(p => [p.title, p.indicator?.title])).toEqual(mappings.map(([o,i]) => [STRATEGIC_REPERTOIRE.find(e => e.id === o)?.text, STRATEGIC_REPERTOIRE.find(e => e.id === i)?.text]));
  expect(pairs.every(p => !/prestación.*dependencia/i.test(p.title))).toBe(true);
  expect(mappings.every(([o]) => STRATEGIC_REPERTOIRE.find(e => e.id === o)?.kind !== "linea-accion")).toBe(true);
  expect(pairs[3].indicator?.comparison).toContain("25,8 %");
  expect(pairs[3].indicator?.comparison).toContain("Predimed_R3");
  expect(pairs[6].indicator?.comparison).toContain("UGC con mapa actualizado");
  expect(pairs[6].indicator?.caution).toContain("ESCA, LA 2.1.2");
  expect(pairs[7].indicator?.caution).toContain("social/comunitaria");
  expect(pairs[7].indicator?.caution).toContain("no toda la recomendación social");
  expect(ZAGRA_PROPOSAL_BLOCKS[3].title).toBe("Identificación, mapeo y recomendación de activos");
  expect(pairs[4].indicator?.comparison).toContain("8,0 %");
  expect(pairs[4].indicator?.comparison).toContain("PMV10.3");
  expect(pairs.every(p => p.localScope?.startsWith("Zagra ·"))).toBe(true);
  expect(pairs[5].indicator?.comparison).toContain("P33A");
  expect(pairs[5].indicator?.comparison).toContain("68,6 %");
  expect(pairs.every(p => !/infancia|adolescencia|profesorado|escolar/i.test(p.title))).toBe(true);
  expect(ZAGRA_PROPOSAL_BLOCKS[2].basis).toContain("descanso (65,8 %)");
});

it("incorpora resultados del Perfil vigente, preservando su fuente, valor, periodo, cautela y comparación", () => {
  const profile: import("../src/domain/health-profile/ExternalHealthProfile").ExternalHealthProfile = {
    schema:"compas-external-profile/v1", id:"p", municipalityId:"zagra", title:"Perfil vigente", period:"2026", author:"", createdAt:"",
    status:"validated", summary:"", text:"", findings:["C1. Una conclusión elegida."], limitations:[], areas:[], attachmentIds:[],
    choices:[{target:"C1",decision:"chosen",by:"Equipo técnico",at:"2026-12-16"}],
    results:[{id:"actual",title:"Prevalencia de diabetes",value:"12,3",unit:"%",source:"Registro UGC",page:"p. 7",period:"2026",caution:"Definición del registro",denominator:"Población adscrita",temporalContext:"current",scale:"municipio",comparisons:[{label:"Distrito",value:10}]},
    {id:"seccion",title:"Renta de sección",value:"10.000",unit:"€",source:"INE",page:"",period:"2024",caution:"",scale:"sección"}],
  };
  const slides = zagraMeetingSlides([{type:"cover",municipality:"Zagra",profileTitle:profile.title}],profile);
  const metrics = slides.flatMap(s=>s.type==="zagra-evidence"?s.metrics:[]);
  expect(metrics.find(m=>m.id==="actual")).toMatchObject({value:"12,3",source:"Registro UGC · p. 7",period:"2026",caution:"Definición del registro",denominator:"Población adscrita",comparisons:[{label:"Distrito",value:10}],historical:false});
  expect(metrics.some(m=>m.id==="seccion")).toBe(false);
  expect(slides.some(s=>s.type==="conclusions" && s.items.some(c=>c.id==="C1"))).toBe(true);
  expect(slides.filter(s=>s.type==="objective-block")).toEqual(ZAGRA_PROPOSAL_BLOCKS);
});

it("evita repetir la epidemiología de 2015 sin eliminar mediciones nuevas ni comparadores distintos", () => {
  const historical = (id: string, title: string, value: string, district: number) => ({
    id, title, value, unit: "%", source: "Informe de Salud Zagra 2017, p. 34", page: "8",
    period: "2015", scale: "Zagra", temporalContext: "historical" as const,
    caution: "Dato histórico. La fuente no explicita el denominador; no extrapolar al presente.",
    denominator: "Denominador no explicitado por la fuente",
    comparisons: [{ label: "Distrito Granada Metropolitano", value: district }],
  });
  const population = { id:"population",title:"Población total",value:"843",unit:"personas",period:"2025",source:"INE tabla 69181",page:"",scale:"Municipio de Zagra",denominator:"residentes",
    caution:"Los recuentos de territorios de distinto tamaño no son medidas de riesgo.",
    comparisons:[{label:"Provincia de Granada",value:945797},{label:"Andalucía",value:8676713}] };
  const profile: import("../src/domain/health-profile/ExternalHealthProfile").ExternalHealthProfile = {
    schema:"compas-external-profile/v1", id:"p", municipalityId:"zagra", title:"Perfil de Salud Local de Zagra · revisión 0.11.0",period:"2026",author:"",createdAt:"",
    status:"validated",summary:"",text:"",findings:[],limitations:[],areas:[],attachmentIds:[],
    results:[
      population,
      historical("dup-diabetes","Diabetes","10,36",7.01),
      historical("dup-hta","Hipertensión arterial","27,56",12.32),
      historical("dup-epoc","EPOC","4,39",3.99),
      {...historical("new-period","Diabetes","10,36",7.01),period:"2026",temporalContext:"current"},
      {...historical("new-reference","EPOC","4,39",3.99),comparisons:[{label:"Granada",value:4.1}]},
    ],
  };
  const slides = zagraMeetingSlides([{type:"cover",municipality:"Zagra"}],profile);
  const metrics=slides.flatMap(s=>s.type==="zagra-evidence"?s.metrics:[]);
  expect(metrics.filter(m=>m.id.startsWith("dup-"))).toHaveLength(0);
  expect(metrics.filter(m=>m.title==="Hipertensión arterial" && m.period==="2015")).toHaveLength(1);
  expect(metrics.find(m=>m.id==="new-period")?.period).toBe("2026");
  expect(metrics.find(m=>m.id==="new-reference")?.comparisons).toEqual([{label:"Granada",value:4.1}]);
  expect(metrics.find(m=>m.id==="population")).toMatchObject({source:population.source,caution:population.caution,comparisons:population.comparisons});
  const page = slides.find(s=>s.type==="zagra-evidence" && s.metrics.some(m=>m.id==="population"));
  expect(page).toMatchObject({source:profile.title});
  expect(page && "note" in page ? page.note : undefined).toBeUndefined();
  expect(slides.filter(s=>s.type==="zagra-evidence" && s.metrics.some(m=>m.id==="hta"||m.id==="epoc")).every(s=>s.type==="zagra-evidence" && s.note?.includes("denominador"))).toBe(true);
});

it("no rellena con cáncer, defunciones, renta, papeletas o activos ya presentados en otras láminas", () => {
  const result = (id: string,title: string,value: string,unit: string,period: string,comparisons: Array<{label:string;value:number}> = []) => ({
    id,title,value,unit,period,comparisons,source:"Perfil de Salud Local de Zagra",page:"",scale:"Zagra",caution:""
  });
  const profile: import("../src/domain/health-profile/ExternalHealthProfile").ExternalHealthProfile = {
    schema:"compas-external-profile/v1",id:"p",municipalityId:"zagra",title:"Perfil 0.11.0",period:"2026",author:"",createdAt:"",
    status:"validated",summary:"",text:"",findings:[],limitations:[],areas:[],attachmentIds:[],
    results:[
      result("dup-cancer","Incidencia anual estandarizada de todos los cánceres","277,1","casos por 100.000 y año","2008-2012",[{label:"Provincia de Granada",value:459.3}]),
      result("dup-deaths2015","Defunciones históricas","17","personas","2015"),
      result("dup-deaths2024","Defunciones","16","personas","2024"),
      result("dup-renta","Renta neta por persona","10.656","euros/persona","2024",[{label:"Provincia de Granada",value:13509}]),
      result("dup-renta2","Renta neta media por persona","10.656","€/persona/año","2024",[{label:"Provincia de Granada",value:13509},{label:"Andalucía",value:13342}]),
      result("dup-voto","Priorización: Bienestar emocional y salud mental","84,8","%","14-24/5/2026"),
      result("dup-activos","Fichas registradas en Localiza Salud","3","fichas","Octubre 2026"),
      result("unique","Pacientes en anticoagulación","44,8","%","2015",[{label:"Distrito Granada Metropolitano",value:23.3}]),
    ],
  };
  profile.results[7].topic="Epidemiología";
  const slides=zagraMeetingSlides([{type:"cover",municipality:"Zagra"}],profile);
  const metrics=slides.flatMap(s=>s.type==="zagra-evidence"?s.metrics:[]);
  expect(metrics.filter(m=>m.id.startsWith("dup-"))).toHaveLength(0);
  expect(metrics.find(m=>m.id==="unique")).toBeTruthy();
  expect(slides.filter(s=>s.type==="sections")).toHaveLength(2);
  expect(metrics.filter(m=>m.title==="Incidencia anual estandarizada de todos los cánceres")).toHaveLength(1);
});
