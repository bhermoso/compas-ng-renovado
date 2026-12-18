import { describe, expect, it } from "vitest";
import {
  buildHistoricalProcessPresentation, buildProcessPresentation, conclusionHeadline, parseSpanishNumber, recommendationLabel,
} from "../src/application/process/processPresentation";
import { isProcessMilestone, sortMilestones, type ProcessMilestone } from "../src/domain/process/ProcessMilestone";
import { readProcessPresentationPackage } from "../src/domain/process/ProcessPresentationPackage";
import { createCompleteMunicipalityWorkspace } from "../src/application/workspace";
import { parseWorkspaceJSON, serializeWorkspaceForStorage } from "../src/infrastructure/persistence/local-storage";
import type { MunicipalityWorkspace } from "../src/domain/workspace";

const result = (over: Record<string, unknown>) => ({ unit: "%", source: "Fuente", page: "", period: "2024", caution: "", scale: "Municipio", ...over });

function workspace(extra: Partial<MunicipalityWorkspace> = {}): MunicipalityWorkspace {
  return {
    municipality: { identity: { id: "villa", name: "Villa", province: "Granada" } },
    createdAt: "2026-01-01",
    externalProfileLibrary: {
      activeId: "p1",
      profiles: [{
        schema: "compas-external-profile/v1", id: "p1", municipalityId: "villa", title: "Perfil de Villa · revisión 1.0",
        period: "", author: "", createdAt: "2026-11-01", status: "validated", validatedAt: "2026-11-24T18:00:00.000Z",
        summary: "", text: "", limitations: [], attachmentIds: [],
        results: [
          result({ id: "asma", title: "Asma", value: "1.508,96", unit: "casos por 10.000 hab.", topic: "Morbilidad crónica" }),
          result({ id: "renta", title: "Renta", value: "11.730", unit: "euros", topic: "Renta" }),
          result({ id: "villa-territorial-18000-age65plusPct2025", title: "Población de 65 o más", value: "13,40", period: "2025", topic: "Territorio", comparisons: [{ label: "Provincia", value: 19.95 }] }),
          result({ id: "villa-territorial-18000-age65plusPct2025-s", title: "Sección", value: "1", scale: "Sección censal 1800001001" }),
          result({ id: "ts-ieca-paro-mujeres", title: "Paro (mujeres)", value: "23,7", period: "2025" }),
          result({ id: "ts-ieca-paro-hombres", title: "Paro (hombres)", value: "13,5", period: "2025" }),
          result({ id: "ts-ieca-seccion-tasa-desempleo-1800001001", title: "Tasa de desempleo registrado", value: "23,0" }),
          result({ id: "ts-ieca-seccion-tasa-desempleo-1800001002", title: "Tasa de desempleo registrado", value: "35,4" }),
        ],
        findings: [
          "C1. Villa es un municipio joven. En 2025 el 17,9 % tiene menos de 15 años [T1]. Lleva a R1.",
          "C2. Conclusión descartada. Texto. Lleva a R2.",
        ],
        areas: [
          { id: "R1", title: "R1. Bienestar emocional. Tratar el bienestar. Permite decidir.", rationale: "Abordar · Deriva de C1, C2" },
          { id: "R2", title: "R2. Otra. Texto.", rationale: "Conocer · Deriva de C2" },
        ],
        choices: [
          { target: "C1", decision: "chosen", by: "T", at: "2026-11-24" },
          { target: "C2", decision: "discarded", by: "T", at: "2026-11-24" },
          { target: "R1", decision: "chosen", by: "T", at: "2026-11-24" },
          { target: "R2", decision: "discarded", by: "T", at: "2026-11-24" },
        ],
      }],
    },
    ...extra,
  } as unknown as MunicipalityWorkspace;
}

describe("presentación del proceso", () => {
  it("proyecta una presentación guardada de la revisión vigente y conserva la elección explícita", () => {
    const ws = workspace();
    const profile = { ...ws.externalProfileLibrary!.profiles[0], status: "review" as const, validatedAt: undefined };
    profile.choices = profile.choices?.filter(choice => choice.target !== "R1");
    const document = {
      schema: "compas-process-presentation/v1", municipalityId: "villa", profileTitle: profile.title,
      pages: [{ kind: "table", title: "Informe de Salud", source: "Informe de ensayo, tabla 3",
        columns: ["Patología", "Villa", "Provincia"], rows: [["Asma", "1.508,96", "1.003,2"]] }],
    };
    const processPresentation = { ...readProcessPresentationPackage(JSON.stringify(document)), profileId: profile.id };
    const complete = createCompleteMunicipalityWorkspace({ id: "villa", name: "Villa" });
    const externalProfileLibrary = { activeId: profile.id, profiles: [profile], attachments: [] };
    const restored = parseWorkspaceJSON(serializeWorkspaceForStorage({ ...complete, externalProfileLibrary, processPresentation }));
    expect(restored?.processPresentation).toEqual(processPresentation);
    const slides = buildProcessPresentation(restored!);
    expect(slides[0]).toMatchObject({ type: "cover", inReview: true });
    expect(slides.find(slide => slide.type === "documentary-page")?.page).toEqual(document.pages[0]);
    expect(slides.some(slide => slide.type === "figures")).toBe(false);
    expect(slides.some(slide => slide.type === "recommendations")).toBe(true); // v3.5.0: se aceptan con el Perfil
    expect(slides.at(-1)).toMatchObject({ goToPrioritization: true, pendingChoices: 0 });
    expect(buildProcessPresentation({ ...restored!, processPresentation: { ...processPresentation, profileId: "anterior" } })
      .some(slide => slide.type === "documentary-page")).toBe(false);
    expect(buildProcessPresentation({ ...restored!, processPresentation: { ...processPresentation, municipalityId: "otra" } })
      .some(slide => slide.type === "documentary-page")).toBe(false);
  });

  it("recupera las páginas guardadas de otra revisión sin usar las elecciones vigentes", () => {
    const ws = workspace();
    const previous = {...ws.externalProfileLibrary!.profiles[0], id: "p0", title: "Perfil anterior"};
    const processPresentation = {...readProcessPresentationPackage(JSON.stringify({
      schema: "compas-process-presentation/v1", municipalityId: "villa", profileTitle: previous.title,
      pages: [{kind: "table", title: "Tabla anterior", source: "Informe", columns: ["Indicador", "Villa"], rows: [["Asma", "10"]]}],
    })), profileId: previous.id};
    ws.processPresentation = processPresentation;
    const activeId = ws.externalProfileLibrary!.activeId;
    expect(buildHistoricalProcessPresentation(ws)?.map(slide => slide.type)).toEqual(["cover", "documentary-page", "closing"]);
    ws.externalProfileLibrary!.profiles.push(previous);
    const historical = buildHistoricalProcessPresentation(ws)!;
    expect(historical[0]).toMatchObject({type:"cover",profileTitle:"Perfil anterior",historical:true});
    expect(historical.find(slide => slide.type === "documentary-page")?.page).toEqual(processPresentation.pages[0]);
    expect(historical.some(slide => slide.type === "recommendations")).toBe(true);
    expect(historical.at(-1)).toMatchObject({type:"closing",historical:true});
    expect(ws.externalProfileLibrary!.activeId).toBe(activeId);
    expect(buildProcessPresentation(ws).some(slide => slide.type === "documentary-page")).toBe(false);
    expect(buildHistoricalProcessPresentation({...ws,processPresentation:{...processPresentation,municipalityId:"otra"}})).toBeUndefined();
    expect(buildHistoricalProcessPresentation({...ws,processPresentation:{...processPresentation,profileId:activeId!}})).toBeUndefined();
  });

  it.each([
    {
      id: "zagra", revision: "0.8.0", history: ["Qué se priorizó el 28 de octubre de 2026"],
      supporting: ["Bienestar emocional y salud mental · propuesta"],
      agreement: "Registrar líneas, objetivos elegidos o aplazados y si hace falta ampliar la consulta.",
    },
    {
      id: "alfacar", revision: "0.10.0",
      history: ["El primer ciclo de acción local en salud", "La evaluación del I Plan y el trabajo del II Plan", "La priorización temática de 2026"],
      supporting: ["Qué señalaron las personas que participaron"],
      agreement: "Registrar las prioridades adoptadas, las preguntas aún abiertas y las comprobaciones necesarias para pasar al Plan.",
    },
  ])("incorpora al guion de $id las páginas anteriores con su procedencia", ({id, revision, history, supporting, agreement}) => {
    const ws = workspace();
    ws.municipality.identity.id = id;
    const profile = ws.externalProfileLibrary!.profiles[0];
    profile.municipalityId = id;
    profile.status = "review";
    const profileTitle = `Perfil · revisión ${revision}`;
    const pages = [...history, ...supporting, "Material de archivo adicional"].map(title => ({
      kind:"table", title, source:"Fuente original", columns:["Indicador","Dato"], rows:[["Resultado","1"]],
    }));
    ws.processPresentation = {...readProcessPresentationPackage(JSON.stringify({
      schema:"compas-process-presentation/v1", municipalityId:id, profileTitle, pages,
    })), profileId:"anterior"};
    const before = JSON.stringify(ws);
    const slides = buildProcessPresentation(ws);
    const recovered = slides.filter(slide => slide.type === "documentary-page");
    expect(recovered.map(slide => slide.page.title)).toEqual([...history,...supporting]);
    expect(recovered.every(slide => slide.historicalSource === profileTitle)).toBe(true);
    expect(slides.findIndex(slide => slide.type === "documentary-page")).toBeLessThan(slides.findIndex(slide => slide.type === "meeting"));
    expect(slides.filter(slide => slide.type === "meeting")).toMatchObject([
      {meeting:{phase:"Perfil de Salud Local"}},
      {meeting:{agreement},historicalSource:profileTitle},
    ]);
    const archive = buildHistoricalProcessPresentation(ws)!;
    expect(archive.filter(slide => slide.type === "documentary-page")).toHaveLength(pages.length);
    expect(archive.some(slide => slide.type === "meeting")).toBe(false);
    expect(JSON.stringify(ws)).toBe(before);
  });

  it.each(["alfacar", "atarfe", "churriana", "loja", "padul", "zagra"])("prepara el guion y las fichas para %s con el Perfil en revisión", id => {
    const ws = workspace();
    ws.municipality.identity.id = id;
    const profile = ws.externalProfileLibrary!.profiles[0];
    profile.municipalityId = id;
    profile.status = "review";
    profile.choices = [];
    profile.findings = ["C1. El envejecimiento requiere apoyo a la autonomía."];
    const pages = buildProcessPresentation(ws).flatMap(slide => slide.type === "meeting-page" ? [slide.page] : []);
    expect(pages.map(page => page.title)).toEqual(expect.arrayContaining([
      "Orden de trabajo de la próxima reunión", "Conclusiones del Perfil", "Recomendaciones del Perfil", "Priorización de líneas estratégicas",
    ]));
    expect(pages.some(page => page.title.startsWith("Plan de Acción ·") || page.title.startsWith("Propuesta local ·"))).toBe(true);
    expect(pages.some(page => page.title.startsWith("Ficha de medición ·"))).toBe(true);
    expect(profile.choices).toEqual([]);
  });

  it("usa los enlaces del cotejo directo en el guion sin sustituir el Perfil vigente", () => {
    const ws = workspace();
    ws.municipality.identity.id = "atarfe";
    const library = ws.externalProfileLibrary!;
    const active = library.profiles[0];
    active.municipalityId = "atarfe";
    const audit = {
      ...active, id: "cotejo", revisionOf: active.id, title: active.title + " · cotejo de trazabilidad",
      status: "review" as const, results: active.results.map((result, index) => ({
        ...result, supportsConclusions: index === 0 ? ["C1"] : [],
      })),
    };
    library.profiles.push(audit);
    const tracePages = () => buildProcessPresentation(ws).flatMap(slide =>
      slide.type === "meeting-page" && slide.page.title.startsWith("Evidencia vinculada") ? [slide.page] : []);
    expect(tracePages()[0]).toMatchObject({ title: "Evidencia vinculada · C1", source: audit.title,
      entries: [{ heading: active.results[0].title }] });
    expect(library.activeId).toBe(active.id);
    audit.results[0].value = "Cifra distinta";
    expect(tracePages()).toEqual([]);
  });

  it("rechaza las tablas con filas que no corresponden a sus encabezados", () => {
    const raw = { schema: "compas-process-presentation/v1", municipalityId: "villa", profileTitle: "Perfil",
      pages: [{ kind: "table", title: "Informe", source: "Fuente", columns: ["Indicador", "Villa"], rows: [["Asma"]] }] };
    expect(() => readProcessPresentationPackage(JSON.stringify(raw))).toThrow(/formato de presentación/);
  });

  it("lee números con el formato español de la fuente", () => {
    expect(parseSpanishNumber("1.508,96")).toBe(1508.96);
    expect(parseSpanishNumber("+16,4")).toBe(16.4);
    expect(parseSpanishNumber("*")).toBeUndefined();
  });

  it("toma la primera frase de cada conclusión y el nombre y tipo de cada recomendación", () => {
    expect(conclusionHeadline("C1. Villa es un municipio joven. En 2025 el 17,9 %.")).toEqual({ id: "C1", headline: "Villa es un municipio joven." });
    expect(conclusionHeadline("C4. Las mujeres (C3). En 2025…").headline).toBe("Las mujeres (C3).");
    expect(recommendationLabel({ id: "R1", title: "R1. Bienestar emocional. Tratar…", rationale: "Abordar · Deriva de C3" })).toEqual({ id: "R1", name: "Bienestar emocional", kind: "Abordar" });
  });

  it("solo muestra conclusiones y recomendaciones elegidas, con los valores tal como los publica la fuente", () => {
    const slides = buildProcessPresentation(workspace());
    const conclusions = slides.find((s) => s.type === "conclusions");
    const recs = slides.find((s) => s.type === "recommendations");
    expect(conclusions && conclusions.type === "conclusions" && conclusions.items.map((c) => c.id)).toEqual(["C1"]);
    expect(recs && recs.type === "recommendations" && recs.items.map((r) => r.id)).toEqual(["R1"]);
    const figures = slides.find((s) => s.type === "figures");
    expect(figures && figures.type === "figures" && figures.figures.map((f) => f.value)).toEqual(["1.508,96"]);
    const comparison = slides.find((s) => s.type === "comparison");
    expect(comparison && comparison.type === "comparison" && comparison.rows.map((r) => r.id)).toEqual(["villa-territorial-18000-age65plusPct2025"]);
    const pairs = slides.find((s) => s.type === "pairs");
    expect(pairs && pairs.type === "pairs" && pairs.rows[0].women.value).toBe("23,7");
    const sections = slides.find((s) => s.type === "sections");
    expect(sections && sections.type === "sections" && sections.bars.map((b) => b.section)).toEqual(["01001", "01002"]);
    expect(slides[0].type).toBe("cover");
    expect(slides[slides.length - 1].type).toBe("closing");
  });

  it("ordena los hitos registrados y añade la validación del Perfil", () => {
    const milestones: ProcessMilestone[] = [
      { id: "b", kind: "priorizacion", date: "2026-11-26", title: "Sesión del Grupo Motor", createdAt: "2026-11-25" },
      { id: "a", kind: "impulso", date: "2026-02-27", title: "Taller de impulso", createdAt: "2026-11-25" },
    ];
    const slides = buildProcessPresentation(workspace({ processMilestones: milestones }));
    const timeline = slides.find((s) => s.type === "timeline");
    expect(timeline && timeline.type === "timeline" && timeline.items.map((i) => i.date)).toEqual(["2026-02-27", "2026-11-24", "2026-11-26"]);
  });

  it("sin Perfil vigente ni hitos, ofrece el trabajo de diagnóstico sin inventar el recorrido", () => {
    const slides = buildProcessPresentation({ municipality: { identity: { id: "x", name: "X" } } } as unknown as MunicipalityWorkspace);
    expect(slides.map((s) => s.type)).toEqual(["cover", "journey", "meeting", "closing"]);
    expect(slides[1]).toMatchObject({items: [{detail: "Sin hitos registrados en el expediente."}, {}, {detail:"Sin Perfil vigente."}]});
    expect(slides[2]).toMatchObject({meeting:{phase:"Diagnóstico"}});
  });

  it("orienta la reunión según la revisión vigente y la adopción de líneas", () => {
    const ws = workspace();
    const profile = ws.externalProfileLibrary!.profiles[0];
    const meeting = () => buildProcessPresentation(ws).find(slide => slide.type === "meeting")?.meeting;
    profile.status = "review";
    profile.choices = [];
    expect(meeting()).toMatchObject({phase: "Perfil de Salud Local"});
    expect(meeting()?.work.join(" ")).toContain("se aceptan con el Perfil");
    profile.status = "validated";
    ws.deliberativePrioritySelection = {id:"decision", municipalityId:"villa", sourcePSLId:"otra", adoptedModuleIds:["linea"]} as MunicipalityWorkspace["deliberativePrioritySelection"];
    expect(meeting()).toMatchObject({phase: "Priorización"});
    ws.deliberativePrioritySelection!.sourcePSLId = profile.id;
    expect(meeting()).toMatchObject({phase: "Plan de Acción"});
    ws.validatedActionPlans = [{schemaVersion:1,municipalityId:"villa",status:"validated",prioritySelectionId:"decision",generatedAt:"2026-12-01",paragraphs:[]}];
    expect(meeting()).toMatchObject({phase: "Implantación y seguimiento"});
    ws.evaluationRounds = [{label:"Evaluación de ensayo", planGeneratedAt:"2026-12-01", municipalityId:"villa", status:"draft"}] as MunicipalityWorkspace["evaluationRounds"];
    expect(meeting()).toMatchObject({phase: "Evaluación"});
  });

  it("valida la forma de un hito", () => {
    const ok = { id: "1", kind: "impulso", date: "2026-02-27", title: "Taller", createdAt: "2026-11-25" };
    expect(isProcessMilestone(ok)).toBe(true);
    expect(isProcessMilestone({ ...ok, date: "27/02/2026" })).toBe(false);
    expect(isProcessMilestone({ ...ok, kind: "fiesta" })).toBe(false);
    expect(sortMilestones([{ ...ok, id: "2", date: "2026-03-01" } as ProcessMilestone, ok as ProcessMilestone]).map((m) => m.id)).toEqual(["1", "2"]);
  });
});

describe("reparto de conclusiones", () => {
  it("reparte nueve conclusiones en tres diapositivas de tres", () => {
    const ws = workspace();
    const profile = ws.externalProfileLibrary!.profiles[0];
    profile.findings = Array.from({ length: 9 }, (_, i) => `C${i + 1}. Conclusión ${i + 1}. Texto.`);
    profile.choices = profile.findings.map((_, i) => ({ target: `C${i + 1}`, decision: "chosen", by: "T", at: "x" })) as typeof profile.choices;
    const sizes = buildProcessPresentation(ws).filter((s) => s.type === "conclusions").map((s) => s.type === "conclusions" ? s.items.length : 0);
    expect(sizes).toEqual([3, 3, 3]);
  });
});

describe("recorrido con muchos hitos", () => {
  it("reparte quince hitos en tres diapositivas de cinco, en orden", () => {
    const milestones: ProcessMilestone[] = Array.from({ length: 15 }, (_, i) => ({
      id: `h${i}`, kind: "otro", date: `${2010 + i}-01-01`, title: `Hito ${i + 1}`, createdAt: "2026-11-28",
    }));
    const ws = workspace({ processMilestones: milestones });
    ws.externalProfileLibrary!.profiles[0].status = "review";
    const timelines = buildProcessPresentation(ws).filter((s) => s.type === "timeline");
    expect(timelines.map((s) => s.type === "timeline" ? [s.items.length, s.page, s.pages] : [])).toEqual([[5, 1, 3], [5, 2, 3], [5, 3, 3]]);
    const first = timelines[0];
    expect(first.type === "timeline" && first.items[0].title).toBe("Hito 1");
  });

  it("con pocos hitos queda una sola diapositiva sin numeración", () => {
    const slides = buildProcessPresentation(workspace({ processMilestones: [{ id: "a", kind: "impulso", date: "2026-02-27", title: "Taller", createdAt: "x" }] }));
    const t = slides.filter((s) => s.type === "timeline");
    expect(t.length).toBe(1);
    expect(t[0].type === "timeline" && t[0].pages).toBeUndefined();
  });
});
