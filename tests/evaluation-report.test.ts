// Datos sintéticos declarados como tales (CONTRACT-EVALUATION §12).
import { describe, expect, it } from "vitest";
import { Packer } from "docx";
import mammoth from "mammoth";
import { buildPSLCDocx, buildPSLCPdf } from "../src/application/psl-c-export";
import { buildEvaluationReport, chooseProposal, createEvaluationRound, roundProblems, compareIndicator } from "../src/application/evaluation";
import type { PlanDocument } from "../src/domain/action-plan-catalog/PlanDocument";
import { createIndicatorWorksheet } from "../src/domain/action-plan-catalog/IndicatorWorksheet";
import type { AgendaActuation } from "../src/domain/agenda/AgendaActuation";

const mk = (code: string, objective: string) => ({
  moduleId: "bem-2027-2030", moduleTitle: "B", moduleVersion: "1", strategicObjective: "OE", thematicBlockCode: "B1", thematicBlock: "B",
  generalObjective: "OG1", objectiveCode: objective, objectiveTitle: `Objetivo ${objective}`, indicatorCode: code, indicatorTitle: `Indicador ${code}`,
  indicatorRole: "action-plan" as const, indicatorWorksheetKey: `municipio-ensayo/bem-2027-2030/${code}`, indicatorFichaStatus: "draft" as const,
  actionCards: [], consolidationCount: 0, pendingSummary: [],
});
const plan = {
  schemaVersion: 1, municipalityId: "municipio-ensayo", generatedAt: "2027-01-10T00:00:00.000Z", status: "validated", paragraphs: [],
  traceabilityLinks: [mk("BEM-I1.1", "BEM-OE1.1"), mk("BEM-I1.2", "BEM-OE1.1"), mk("BEM-I2.1", "BEM-OE2.1")],
  evaluationFramework: { evaluationQuestions: ["¿Ha mejorado el bienestar emocional?"], evaluationMoments: ["2028"], evaluationResponsible: "R", baselineNote: "" },
} as unknown as PlanDocument;
const sheet = {
  ...createIndicatorWorksheet({ municipalityId: "municipio-ensayo", moduleId: "bem-2027-2030", moduleVersion: "1", line: "L", generalObjective: "OG1", objective: "BEM-OE1.1", indicatorCode: "BEM-I1.1", indicator: "I", unit: "Puntos", source: "S" }),
  baselineValues: [{ series: "16 o más años", value: 61.04, period: "2026", source: "Encuesta sintética 2026" }],
  consolidations: [{ id: "c1", status: "reviewed" as const, closedAt: "2028-03-01", values: {}, measuredValues: [{ series: "16 o más años", value: 62.5, period: "2028", source: "Encuesta sintética 2028" }] }],
};
const actuation = (id: string, status: AgendaActuation["tracking"]["status"], indicator: string) => ({ id, municipalityId: "m", setting: null, order: 0, origin: "manual",
  name: id, identification: {}, strategic: { mainIndicator: `${indicator} · x` }, population: {}, responsibles: {}, tracking: { status },
  result: { nextCycleDecision: "no-decidido" }, createdAt: "", updatedAt: "" }) as unknown as AgendaActuation;

function round() {
  const r = createEvaluationRound({ id: "r1", municipalityId: "municipio-ensayo", moment: "intermediate", label: "Evaluación intermedia 2028",
    cutoffDate: "2028-12-31", responsible: "Responsable sintético", plan, now: "2028-12-01T00:00:00.000Z" });
  r.assessments[0] = { ...r.assessments[0], comparable: true, status: "progress" };
  r.objectiveReadings = [{ objectiveCode: "BEM-OE1.1", dataShows: "El índice sube 1,46 puntos en 16 o más años.", interpretation: "", cannotSay: "Encuesta voluntaria." }];
  r.questionAnswers = [{ question: "¿Ha mejorado el bienestar emocional?", objectiveCodes: ["BEM-OE1.1"], answer: "Ligeramente, en 16 o más años." }];
  r.proposals = [
    { id: "p1", kind: "conclusion", text: "El índice sube en 16 o más años.", choice: { decision: "chosen", by: "Equipo técnico", at: "2029-01-10T00:00:00.000Z" } },
    { id: "p2", kind: "recommendation", text: "TEXTO DESCARTADO", choice: { decision: "discarded", by: "Equipo técnico", at: "2029-01-10T00:00:00.000Z" } },
    { id: "p3", kind: "recommendation", text: "Completar la línea base de BEM-I1.2." },
  ];
  return r;
}

describe("Informe de Evaluación (CONTRACT-EVALUATION §8)", () => {
  const report = buildEvaluationReport({ round: round(), plan, municipalityName: "Municipio de ensayo", worksheets: [sheet],
    agendaActuations: [actuation("a1", "finalizada", "BEM-I1.1"), actuation("a2", "suspendida", "BEM-I1.2"), actuation("a3", "planificada", "BEM-I2.1")] });
  const text = JSON.stringify(report);

  it("sigue el orden del contrato y se rotula borrador mientras no se valida", () => {
    expect(report.portada[0]).toBe("BORRADOR · Evaluación intermedia");
    expect(report.sections.filter(s => s.level === 1).map(s => s.title)).toEqual([
      "Respuesta a las preguntas de evaluación", "Lectura por objetivo", "Lo que no se ha podido evaluar",
      "Contexto de implantación", "Conclusiones y recomendaciones para el ciclo siguiente", "Anexo. Trazabilidad de los valores",
    ]);
  });

  it("lectura del equipo antes de la tabla, con cambio con signo y estado elegido", () => {
    const i = report.sections.findIndex(s => s.title === "BEM-OE1.1 · Objetivo BEM-OE1.1");
    expect(report.sections[i].paragraphs[0]).toBe("Lo que muestran los datos. El índice sube 1,46 puntos en 16 o más años.");
    expect(report.sections[i + 1].title).toBe("Indicadores de BEM-OE1.1");
    expect(report.sections[i + 1].table!.rows[0]).toEqual(["BEM-I1.1", "16 o más años", "61,04 (2026)", "62,5 (2028)", "+1,46 Puntos", "—", "Avance hacia la meta"]);
  });

  it("dice qué no se ha podido evaluar y por qué", () => {
    const s = report.sections.find(x => x.title === "Lo que no se ha podido evaluar")!;
    expect(s.paragraphs).toContain("BEM-I1.2: Sin ficha del indicador; Sin tiempo cero: la ficha no tiene línea base para esta serie; Sin dato cerrado: no hay consolidación revisada hasta la fecha de corte.");
    expect(s.paragraphs.join(" ")).not.toContain("BEM-I1.1:");
  });

  it("da un solo dato de implantación por objetivo, sin relacionarlo con los indicadores", () => {
    const s = report.sections.find(x => x.title === "Contexto de implantación")!;
    expect(s.paragraphs).toContain("BEM-OE1.1: 2 actuaciones acordadas; 1 finalizada; 1 suspendida.");
    expect(s.paragraphs).toContain("BEM-OE2.1: 1 actuación acordada; 0 finalizadas; 0 suspendidas.");
  });

  it("solo incluye las propuestas elegidas (I-EVAL-5)", () => {
    expect(text).toContain("Conclusión 1. El índice sube en 16 o más años.");
    expect(text).not.toContain("TEXTO DESCARTADO");
    expect(text).not.toContain("Completar la línea base de BEM-I1.2.");
    expect(text).toContain("No hay recomendaciones elegidas.");
  });

  it("el anexo da la fuente de cada valor y la consolidación de la que procede", () => {
    const annex = report.sections.find(x => x.title === "Anexo. Trazabilidad de los valores")!;
    expect(annex.table!.rows[0]).toEqual(["BEM-I1.1", "16 o más años", "Encuesta sintética 2026", "c1 · cerrada el 01/03/2028", "Encuesta sintética 2028"]);
  });

  it("el PDF sale del mismo modelo", () => {
    expect(buildPSLCPdf(report).getNumberOfPages()).toBeGreaterThan(1);
  });

  it("Word sale del mismo modelo", async () => {
    const { value } = await mammoth.extractRawText({ buffer: await Packer.toBuffer(buildPSLCDocx(report)) });
    expect(value).toContain("Informe de Evaluación del Plan Local de Salud");
    expect(value).toContain("Lo que muestran los datos. El índice sube 1,46 puntos en 16 o más años.");
    expect(value).toContain("Conclusión 1. El índice sube en 16 o más años.");
  });
});

describe("Preguntas y menú en la validación", () => {
  it("una pregunta sin respuesta y una propuesta sin resolver impiden validar", () => {
    const r = round();
    r.questionAnswers = [];
    const messages = roundProblems(r, new Map([["municipio-ensayo/bem-2027-2030/BEM-I1.1", compareIndicator(sheet, r.cutoffDate)]]), ["¿Ha mejorado el bienestar emocional?"]).map(p => p.message);
    expect(messages).toContain("Falta contestar la pregunta «¿Ha mejorado el bienestar emocional?».");
    expect(messages).toContain("Queda 1 conclusión o recomendación sin elegir ni descartar.");
  });

  it("elegir exige autoría y deja fecha", () => {
    expect(chooseProposal(round(), "p3", "chosen", " ", "2029-01-11T00:00:00.000Z").ok).toBe(false);
    const ok = chooseProposal(round(), "p3", "discarded", "Equipo técnico", "2029-01-11T00:00:00.000Z");
    expect(ok.ok && ok.round.proposals!.find(p => p.id === "p3")!.choice).toEqual({ decision: "discarded", by: "Equipo técnico", at: "2029-01-11T00:00:00.000Z" });
  });
});
