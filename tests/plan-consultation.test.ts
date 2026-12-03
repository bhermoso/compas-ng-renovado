import {describe, expect, it} from "vitest";
import {
  consultationBallot, consultationIsCurrent, consultationGroups, createPlanConsultation, planConsultationDictionary, planConsultationQuestions,
  prepareConsultationDraft, readPlanConsultation, setPlanConsultationRules,
} from "../src/application/action-plan/planConsultation";
import { EMOTIONAL_WELLBEING_MODULE as module } from "../src/domain/action-plan-catalog/ActionPlanCatalog";
import { pendingPreparationDecisionCount } from "../src/domain/action-plan-catalog/DefinitiveActionPlanProjection";

const groups = consultationGroups(module);
const options = [groups[0].specifics[0], ...groups[1].specifics.slice(0, 2)];
const codes = options.map(option => option.code);
const rules = {maxObjectives: 2, minResponses: 2, minVotes: 1};

function survey() {
  return createPlanConsultation("ficticio", "prior-1", module, codes, rules);
}

function csv(id: string, rows: string) {
  const columns = ["complete", "oe_1___1", "oe_2___1", "oe_2___2", "og___1", "og___2", "obs"];
  return ["record_id", ...columns.map(column => id + "_" + column)].join(",") + "\r\n" + rows;
}

describe("consultas del Plan de Acción por REDCap", () => {
  it("genera el mismo diccionario antes y después de fijar las reglas de recuento", () => {
    const saved = createPlanConsultation("ficticio", "prior-1", module, codes);
    const raw = csv(saved.id, "a,2,1,1,0,1,1,\r\nb,2,1,0,0,1,0,");
    expect(saved.rules).toBeUndefined();
    expect(() => readPlanConsultation(saved, raw, "retorno.csv")).toThrow(/Fija las reglas/);
    const ready = setPlanConsultationRules(saved, rules);
    expect(ready.id).toBe(saved.id);
    expect(planConsultationDictionary(ready)).toBe(planConsultationDictionary(saved));
    expect(readPlanConsultation(ready, raw, "retorno.csv").proposed).toEqual(codes.slice(0, 2));
    expect(() => setPlanConsultationRules(ready, {...rules, minVotes: 2})).toThrow(/ya están fijadas/);
  });

  it("construye la vista previa y el CSV con las mismas preguntas y opciones elegibles", () => {
    const preview = planConsultationQuestions(consultationBallot(module, [codes[1]]));
    const saved = createPlanConsultation("ficticio", "prior-1", module, [codes[1]]);
    expect(preview).toEqual(planConsultationQuestions(saved));
    expect(preview.general.options.map(option => option.code)).toEqual([groups[1].code]);
    expect(preview.specifics[0].options.map(option => option.code)).toEqual([codes[1]]);
    const dictionary = planConsultationDictionary(saved);
    expect(dictionary).toContain(preview.general.label);
    expect(dictionary).toContain(preview.specifics[0].label);
    expect(dictionary).toContain(preview.specifics[0].options[0].label);
    expect(dictionary).not.toContain(options[0].label);
  });

  it("exporta objetivos generales y específicos conectados, sin indicadores ni límite por persona", () => {
    const consultation = survey();
    const dictionary = planConsultationDictionary(consultation);
    expect(dictionary).toContain(consultation.id + "_og");
    expect(dictionary).toContain("[" + consultation.id + "_og(2)] = '1'");
    expect(dictionary).toContain(options[0].label);
    expect(dictionary).not.toContain("@MAXCHECKED");
    expect(dictionary).not.toContain(module.generalObjectives[0].specificObjectives[0].indicator.title);
    expect(consultationIsCurrent(consultation, "ficticio", "prior-1", module)).toBe(true);
    expect(consultationIsCurrent(consultation, "otro", "prior-1", module)).toBe(false);
    expect(consultationIsCurrent(consultation, "ficticio", "prior-2", module)).toBe(false);
    expect(consultationIsCurrent(consultation, "ficticio", "prior-1", {...module, version: "otra"})).toBe(false);
    expect(() => createPlanConsultation("ficticio", "prior-1", module, codes, {...rules, maxObjectives: 4})).toThrow();
  });

  it("cuenta ambos niveles y conserva observaciones con saltos", () => {
    const consultation = survey();
    const result = readPlanConsultation(consultation,
      csv(consultation.id, 'a,2,1,1,0,1,1,"Una nota, con ""comillas""\r\notra línea"\r\nb,2,1,0,0,1,0,\r\nc,0,0,0,1,0,0,\r\nd,2,,,,,,\r\n'), "retorno.csv");
    expect(result).toMatchObject({completed: 3, ignored: 1, votes: [2, 1, 0], generalVotes: [2, 1],
      proposed: codes.slice(0, 2), proposedGenerals: groups.slice(0, 2).map(group => group.code),
      pending: [], observations: ['Una nota, con "comillas"\r\notra línea']});
  });

  it("bloquea un retorno ajeno, duplicados y específicos marcados sin su general", () => {
    const consultation = survey();
    expect(() => readPlanConsultation(consultation, csv(survey().id, "a,2,1,1,0,1,1,"), "otro.csv")).toThrow(/no corresponde/);
    expect(() => readPlanConsultation(consultation, csv(consultation.id, "a,2,1,1,0,1,1,\r\na,2,1,0,0,1,0,"), "duplicado.csv")).toThrow(/duplicado/);
    expect(() => readPlanConsultation(consultation, csv(consultation.id, "a,2,1,1,1,1,0,"), "sin-general.csv")).toThrow(/sin su objetivo general/);
    expect(() => readPlanConsultation(consultation, csv(consultation.id, 'a,2,1,0,0,1,0,"nota sin cierre'), "roto.csv")).toThrow(/CSV incorrecto/);
  });

  it("mantiene los empates pendientes si hay un máximo agregado", () => {
    const consultation = survey();
    const tie = readPlanConsultation(consultation, csv(consultation.id, "a,2,1,1,0,1,1,\r\nb,2,1,0,1,1,1,"), "empate.csv");
    expect(tie).toMatchObject({proposed: [codes[0]], pending: codes.slice(1), hasQuorum: true});
    expect(() => prepareConsultationDraft(consultation, module, undefined, tie, "ahora")).toThrow();
    const insufficient = readPlanConsultation(consultation, csv(consultation.id, "a,2,1,1,0,1,1,"), "escaso.csv");
    expect(insufficient).toMatchObject({proposed: [], proposedGenerals: [], hasQuorum: false});
  });

  it("admite todas las marcas y conserva un general sin específicos por concretar", () => {
    const consultation = createPlanConsultation("ficticio", "prior-1", module, codes, {minVotes: 1, minResponses: 1});
    const all = readPlanConsultation(consultation, csv(consultation.id, "a,2,1,1,1,1,1,"), "todos.csv");
    expect(all.proposed).toEqual(codes);
    const partial = readPlanConsultation(consultation, csv(consultation.id, "a,2,0,0,0,0,1,"), "general.csv");
    expect(partial.proposed).toEqual([]);
    expect(partial.proposedGenerals).toEqual([groups[1].code]);
    const draft = prepareConsultationDraft(consultation, module, undefined, {...partial, closePending: true}, "ahora");
    expect(draft.decisions[groups[1].code]?.status).toBe("included");
    expect(draft.decisions[codes[1]]).toBeUndefined();
    expect(pendingPreparationDecisionCount(module, draft)).toBeGreaterThan(0);
  });

  it("mantiene la lectura del formato anterior con su límite histórico", () => {
    const consultation = {...survey(), groups: undefined, rules: {...rules, maxChoices: 2}};
    const header = ["record_id", ...["complete", "obj___1", "obj___2", "obj___3"].map(column => consultation.id + "_" + column)].join(",");
    const result = readPlanConsultation(consultation, [header, "a,2,1,1,0", "b,2,1,0,0"].join("\n"), "histórico.csv");
    expect(result.proposed).toEqual(codes.slice(0, 2));
    expect(result.proposedGenerals).toBeUndefined();
    expect(() => readPlanConsultation(consultation, [header, "a,2,1,1,1"].join("\n"), "máximo.csv")).toThrow(/más elecciones/);
  });

  it("incorpora al borrador y conserva decisiones anteriores y el vínculo al indicador", () => {
    const consultation = survey();
    const result = readPlanConsultation(consultation, csv(consultation.id, "a,2,1,1,0,1,1,\r\nb,2,1,0,0,1,0,"), "retorno.csv");
    const now = "2026-12-03T09:00:00Z";
    const draft = prepareConsultationDraft(consultation, module, undefined, result, now);
    expect(draft.decisions[codes[0]].status).toBe("included");
    expect(draft.decisions[module.generalObjectives[0].specificObjectives[0].indicator.code].status).toBe("included");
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
