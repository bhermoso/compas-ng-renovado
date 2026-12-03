import {describe, expect, it} from "vitest";
import {
  consultationIsCurrent, consultationOptions, createPlanConsultation, planConsultationDictionary,
  prepareConsultationDraft, readPlanConsultation,
} from "../src/application/action-plan/planConsultation";
import { EMOTIONAL_WELLBEING_MODULE as module } from "../src/domain/action-plan-catalog/ActionPlanCatalog";
import { pendingPreparationDecisionCount } from "../src/domain/action-plan-catalog/DefinitiveActionPlanProjection";

const opts = consultationOptions(module).slice(0, 3);
const codes = opts.map(option => option.code);
const rules = {maxChoices: 2, maxObjectives: 2, minResponses: 2, minVotes: 1};

function survey() {
  return createPlanConsultation("ficticio", "prior-1", module, codes, rules);
}

function csv(id: string, rows: string) {
  return `record_id,${id}_complete,${id}_obj___1,${id}_obj___2,${id}_obj___3,${id}_obs\r\n${rows}`;
}

describe("consultas del Plan de Acción por REDCap", () => {
  it("fija el instrumento, la prioridad, la versión y los objetivos ofrecidos", () => {
    const consultation = survey();
    expect(planConsultationDictionary(consultation)).toContain(`${consultation.id}_obj`);
    expect(planConsultationDictionary(consultation)).toContain("@MAXCHECKED=2");
    expect(planConsultationDictionary(consultation)).toContain(opts[0].indicator);
    expect(consultationIsCurrent(consultation, "ficticio", "prior-1", module)).toBe(true);
    expect(consultationIsCurrent(consultation, "otro", "prior-1", module)).toBe(false);
    expect(consultationIsCurrent(consultation, "ficticio", "prior-2", module)).toBe(false);
    expect(consultationIsCurrent(consultation, "ficticio", "prior-1", {...module, version: "otra"})).toBe(false);
    expect(() => createPlanConsultation("ficticio", "prior-1", module, codes, {...rules, maxChoices: 4})).toThrow();
  });

  it("excluye incompletos, admite abstenciones y conserva observaciones con saltos", () => {
    const consultation = survey();
    const result = readPlanConsultation(consultation,
      csv(consultation.id, 'a,2,1,1,0,"Una nota, con ""comillas""\r\notra línea"\r\nb,2,1,0,0,\r\nc,0,0,0,1,\r\nd,2,,,,\r\n'), "retorno.csv");
    expect(result).toMatchObject({completed: 3, ignored: 1, votes: [2, 1, 0],
      proposed: codes.slice(0, 2), pending: [], observations: ['Una nota, con "comillas"\r\notra línea']});
  });

  it("bloquea un retorno de otra consulta, registros duplicados y papeletas incompatibles", () => {
    const consultation = survey();
    expect(() => readPlanConsultation(consultation, csv(survey().id, "a,2,1,1,0,"), "otro.csv")).toThrow(/no corresponde/);
    expect(() => readPlanConsultation(consultation, csv(consultation.id, "a,2,1,1,0,\r\na,2,1,0,0,"), "duplicado.csv")).toThrow(/duplicado/);
    expect(() => readPlanConsultation(consultation, csv(consultation.id, "a,2,1,1,1,"), "máximo.csv")).toThrow(/más elecciones/);
    expect(() => readPlanConsultation(consultation, csv(consultation.id, 'a,2,1,0,0,"nota sin cierre'), "roto.csv")).toThrow(/CSV incorrecto/);
  });

  it("mantiene los empates pendientes y exige el mínimo de respuestas", () => {
    const consultation = survey();
    const tie = readPlanConsultation(consultation, csv(consultation.id, "a,2,1,1,0,\r\nb,2,1,0,1,"), "empate.csv");
    expect(tie).toMatchObject({proposed: [codes[0]], pending: codes.slice(1), hasQuorum: true});
    expect(() => prepareConsultationDraft(consultation, module, undefined, tie, "ahora")).toThrow();
    const insufficient = readPlanConsultation(consultation, csv(consultation.id, "a,2,1,1,0,"), "escaso.csv");
    expect(insufficient).toMatchObject({proposed: [], hasQuorum: false});
  });

  it("incorpora al borrador, cierra pendientes si se elige y conserva decisiones anteriores", () => {
    const consultation = survey();
    const result = readPlanConsultation(consultation, csv(consultation.id, "a,2,1,1,0,\r\nb,2,1,0,0,"), "retorno.csv");
    const now = "2026-12-03T09:00:00Z";
    const draft = prepareConsultationDraft(consultation, module, undefined, result, now);
    expect(draft.decisions[codes[0]].status).toBe("included");
    expect(draft.decisions[codes[2]]).toBeUndefined();
    const completed = prepareConsultationDraft(consultation, module, draft, {...result, closePending: true}, now);
    expect(completed.decisions[codes[2]].status).toBe("excluded");
    expect(pendingPreparationDecisionCount(module, completed)).toBe(0);
    expect(draft.decisions[codes[2]]).toBeUndefined();
    expect(() => prepareConsultationDraft(consultation, module, {...draft, version: "antigua"}, result, now)).toThrow(/compatibilidad/);
    expect(() => prepareConsultationDraft(consultation, module, {...draft, decisions: {...draft.decisions,
      [codes[0]]: {...draft.decisions[codes[0]], status: "excluded"}}}, result, now)).toThrow(/ya excluye/);
  });
});
