import { externalProfileFixture } from './helpers/externalProfileFixture';
/**
 * Proyección canónica → modelo documental (GOV-SALIDA-01 · PR-2).
 *
 * Verifica que `buildPSLCDocumentModel` proyecta MECÁNICAMENTE la lectura
 * editorial + el espacio técnico para artefactos v2 (paridad de IDs, orden y
 * contenido; cada elemento una vez), aísla la ruta B histórica para artefactos
 * legacy, y no reconstruye desde `provenance`/`conclusiones.content`.
 *
 * Cobertura: Atarfe y Municipio de ensayo.
 */

import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildDiagnosticAnswers,
} from "../src/application/health-profile";
import type { DiagnosticAnswers } from "../src/application/health-profile";
import { compileLocalHealthProfile } from "../src/application/health-profile-compiler";
import {
  buildPSLCDocumentModel,
} from "../src/application/psl-c-export";
import { loadWorkspaceFromLocalStorage } from "../src/infrastructure/persistence/local-storage";
import { createMunicipalityRuntime } from './helpers/legacyProfileRuntime';
import type { MunicipalityWorkspace } from "../src/domain/workspace";
import type { LocalHealthProfile } from "../src/domain/health-profile";
import type { LocalHealthProfileArtifact } from "../src/domain/health-profile-artifact";

const store = new Map<string, string>();
(globalThis as { localStorage?: unknown }).localStorage = {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => {
    store.set(k, v);
  },
  removeItem: (k: string) => {
    store.delete(k);
  },
  clear: () => store.clear(),
  key: (i: number) => [...store.keys()][i] ?? null,
  get length() {
    return store.size;
  },
};

const DIR = dirname(fileURLToPath(import.meta.url));
const exportPath = (muni: string, file: string) =>
  muni === "municipio-ensayo"
    ? resolve(DIR, "..", "fixtures", "workspaces", "municipio-ensayo-synthetic-test.json")
    : resolve(DIR, "..", "municipalities", muni, "exports", file);

function validatedPSL(base: LocalHealthProfile): LocalHealthProfile {
  return {
    ...base,
    status: "validated",
    conclusiones: {
      ...base.conclusiones,
      status: "authored",
      content: base.conclusiones.content || "Conclusiones del equipo técnico.",
    },
    cierreInterpretativo: {
      ...base.cierreInterpretativo,
      status: "authored",
      content: base.cierreInterpretativo.content || "Cierre interpretativo del equipo.",
    },
    priorizacionStatus: "complete",
    priorizacion: { ...base.priorizacion, consensoDocumentado: true },
  };
}

interface Caso {
  ws: MunicipalityWorkspace;
  psl: LocalHealthProfile;
  answers: DiagnosticAnswers;
  territory: string;
  province: string;
  v2: LocalHealthProfileArtifact;
  legacy: LocalHealthProfileArtifact;
}

function cargar(muni: string, file: string): Caso {
  store.set(`compas-ng:workspace:${muni}`, readFileSync(exportPath(muni, file), "utf8"));
  const ws = loadWorkspaceFromLocalStorage(muni);
  if (ws === null) throw new Error(`no rehidrata ${muni}`);
  const psl = validatedPSL(createMunicipalityRuntime({ workspace: ws }).psl);
  const answers = buildDiagnosticAnswers({
    workspace: ws,
    determinantTitles: ws.evidenceStore.atoms
      .filter((a) => a.kind === "determinant")
      .map((a) => a.title),
    assets: ws.evidenceStore.atoms
      .filter((a) => a.kind === "asset")
      .map((a) => ({ title: a.title, content: a.content })),
  });
  const territory = ws.municipality.identity.name;
  const province = ws.municipality.identity.province ?? "";
  const base = {
    psl,
    municipalityName: territory,
    municipalityProvince: province,
    existingArtifactCount: 0,
  };
  const v2 = compileLocalHealthProfile({ ...base, diagnosticAnswers: answers });
  const legacy = compileLocalHealthProfile(base);
  if (!v2.ok || !legacy.ok) throw new Error("compilación del arnés falló");
  return { ws, psl, answers, territory, province, v2: v2.artifact, legacy: legacy.artifact };
}

let centro: Caso;
let atarfe: Caso;

beforeAll(() => {
  centro = cargar("municipio-ensayo", "compas-ng-workspace-municipio-ensayo.json");
  atarfe = cargar("atarfe", "compas-ng-workspace-atarfe.json");
});


import { compileInitialLocalHealthPlan } from "../src/application/health-plan/compileInitialLocalHealthPlan";
import { buildPSLCDocx, buildPSLCPdf } from "../src/application/psl-c-export";
import { Packer } from "docx";
import { renderToStaticMarkup } from "react-dom/server";
import { InitialLocalHealthPlanPanel } from "../src/ui/components/InitialLocalHealthPlanPanel";
import { DocumentModelViewer } from "../src/ui/components/PSLCArtifactViewer";
import type { PlanDocument } from "../src/domain/action-plan-catalog/PlanDocument";

function workspace(): MunicipalityWorkspace {
 const current: PlanDocument = {
  schemaVersion: 1, municipalityId: "municipio-ensayo", status: "validated",
  generatedAt: "2026-09-28T09:00:00Z", validatedBy: "Grupo Motor",
  paragraphs: [{text: "Edadismo", heading: true}, {text: "Reducir las actitudes edadistas entre las personas participantes en intervenciones comunitarias."}],
  traceabilityLinks: [{
   moduleId: "env-2027-2030",
   moduleTitle: "Envejecimiento saludable",
   moduleVersion: "centro-plan-accion-final-2026-09-25",
   strategicObjective: "Favorecer el envejecimiento saludable.",
   thematicBlockCode: "ENV-OG1",
   thematicBlock: "Edadismo",
   generalObjective: "ENV-OG1 · Reducir el edadismo",
   objectiveCode: "ENV-OE5.1",
   objectiveTitle: "Reducir las actitudes edadistas.",
   indicatorCode: "ENV-I5.1",
   indicatorTitle: "% de participantes que reducen actitudes edadistas.",
   indicatorRole: "action-plan",
   indicatorWorksheetKey: "municipio-ensayo/env-2027-2030/ENV-I5.1",
   indicatorFichaStatus: "linked-actions",
   actionCards: [{
    id: "a1",
    name: "Programa intergeneracional",
    agreement: "Pendiente de acuerdo formal",
    owner: "Centro de salud",
    schedule: "Primer semestre",
    resources: "Sala comunitaria y equipo técnico",
    population: "Alumnado y personas mayores",
    contribution: "Desarrolla sesiones para reducir estereotipos.",
    requestedData: "Participantes y sesiones",
    source: "Registro de actividad",
    deliveryCount: 1,
    activities: [{id: "act-1", name: "Taller inicial", status: "planificado", schedule: "2027", evidence: "Acta"}],
    missingFields: [],
    isUsableFicha: true,
   }],
   consolidationCount: 0,
   pendingSummary: [],
  }]
 };
 return structuredClone({...centro.ws, validatedPSL: centro.psl, compiledProfiles: [atarfe.v2, centro.v2],
  validatedActionPlans: [
   {...current, generatedAt: "2026-09-20T09:00:00Z", paragraphs: [{text: "OBJETIVO ANTIGUO"}]},
   current,
   {...current, status: "draft", generatedAt: "2026-09-29T09:00:00Z", paragraphs: [{text: "SIN VALIDAR"}]},
   {...current, municipalityId: "atarfe", generatedAt: "2026-09-30T09:00:00Z", paragraphs: [{text: "OTRO MUNICIPIO"}]}
  ]});
}

const evalFramework: import("../src/domain/health-plan").PLSEvaluationFramework = {
 evaluationQuestions: ["¿Se redujo la soledad no deseada entre las personas mayores?"],
 evaluationMoments: ["Año 2 del plan"],
 evaluationResponsible: "Técnica de Salud Pública del Distrito Centro",
 baselineNote: "Línea base: encuesta de soledad 2026",
};

const unaddressedNeed: import("../src/domain/health-plan").UnaddressedNeed = {
 id: "n-salud-mental",
 title: "Salud mental en jóvenes",
 justification: "Prioridad reconocida pero fuera del alcance de este ciclo por falta de capacidad técnica.",
};

describe("Compilación inicial del Plan Local de Salud", () => {
 it("integra el Perfil completo y solo el último Plan validado del municipio, sin exigir actuaciones", () => {
  const ws = workspace();
  const before = JSON.stringify(ws);
  const result = compileInitialLocalHealthPlan(ws, false, "2026-09-28T10:00:00Z");
  expect(result.ok).toBe(true);
  if (!result.ok) return;
  const profile = buildPSLCDocumentModel(centro.v2);
  for (const section of profile.sections) expect(result.document.sections).toContainEqual(section);
  const text = JSON.stringify(result.document);
  expect(text).toContain("intervenciones comunitarias");
  expect(text).not.toMatch(/OBJETIVO ANTIGUO|SIN VALIDAR|OTRO MUNICIPIO/);
  expect(text).toContain("1 actuación de la agenda vinculada a indicadores y 1 actividad, hito o producto verificable");
  expect(text).not.toContain("fichas de actuación vinculadas");
  expect(text).toContain("Programa intergeneracional");
  expect(text).not.toContain("Pendiente de registrar en la agenda");
  expect(text).toContain("BORRADOR");
  expect(JSON.stringify(ws)).toBe(before);
  ws.validatedActionPlans![1].paragraphs[0].text = "CAMBIO POSTERIOR";
  expect(JSON.stringify(result.document)).not.toContain("CAMBIO POSTERIOR");
 });
 it("bloquea fuentes ausentes, obsoletas, de otra versión o sin documento sellado", () => {
  const ws = workspace();
  // Sin Plan de Acción validado no hay documento.
  expect(compileInitialLocalHealthPlan({...ws, validatedActionPlans: []}, false).ok).toBe(false);
  // Un Perfil compilado sin documento sellado es un fallo de integridad y bloquea.
  expect(compileInitialLocalHealthPlan({...ws, compiledProfiles: [{...centro.v2, canonicalDocument: undefined}]}, false).ok).toBe(false);
 });
 it("la validación del Perfil es criterio de calidad, no requisito", () => {
  const ws = workspace();
  // Validación desactualizada: compila y lo declara.
  const stale = compileInitialLocalHealthPlan(ws, true);
  expect(stale.ok).toBe(true);
  if (stale.ok) {
   expect(stale.profileValidation).toMatchObject({ level: "validated-stale", met: false });
   expect(JSON.stringify(stale.document)).toContain("Criterio de calidad «Perfil validado»: no cumplido");
  }
  // Sin Perfil validado: compila sin sección de Perfil y lo declara.
  const none = compileInitialLocalHealthPlan({...ws, validatedPSL: undefined}, false);
  expect(none.ok).toBe(true);
  if (none.ok) {
   expect(none.profileValidation).toMatchObject({ level: "not-validated", met: false });
   expect(JSON.stringify(none.document)).toContain("Perfil de Salud Local no compilado en esta versión");
  }
  // Perfil compilado de otra versión o modificado después: no se usa y se declara sin compilar.
  for (const changed of [
   {...ws, compiledProfiles: [atarfe.v2]},
   {...ws, compiledProfiles: [{...centro.v2, sourcePSLVersion: "anterior"}]},
  ]) {
   const r = compileInitialLocalHealthPlan(changed, false);
   expect(r.ok).toBe(true);
   if (r.ok) expect(JSON.stringify(r.document)).toContain("Perfil sin incorporar");
  }
  ws.validatedPSL!.cierreInterpretativo.content += " Nueva revisión";
  const edited = compileInitialLocalHealthPlan(ws, false);
  expect(edited.ok).toBe(true);
  if (edited.ok) expect(JSON.stringify(edited.document)).toContain("Perfil sin incorporar");
 });
 it("permite un Perfil aprobado después de compilarlo sin alterar el diagnóstico", () => {
  const ws = workspace();
  ws.validatedPSL!.status = "approved";
  expect(compileInitialLocalHealthPlan(ws, false).ok).toBe(true);
 });
 it("proyecta la decisión del Grupo Motor registrada en Priorización, no las prioridades de un Perfil compilado", () => {
  const ws = workspace();
  ws.compiledProfiles![1].priorizacion.tematicasSeleccionadasLabels = ["PRIORIDAD DEL PERFIL COMPILADO"];
  ws.deliberativePrioritySelection = {
   id: "dps-1", municipalityId: ws.municipality.identity.id, sourceLecturaId: "lec-1", sourcePSLId: "psl-1", sourcePSLVersion: "v1",
   candidateScenarioIds: ["esc-1"], selectedScenarioIds: ["esc-1"],
   catalogModuleLinks: [{ scenarioId: "esc-1", moduleId: "env-2027-2030" }],
   adoptedModuleIds: ["env-2027-2030"], modality: "ampliada",
   citizenTopicIds: ["bienestar-emocional"], deliberationRationale: "Acuerdo por consenso.", citizenInfluenceStatement: "La consulta orientó la segunda prioridad.",
   decidedBy: "Grupo Motor", decidedByRole: "group-motor", decidedAt: "2026-11-26T12:00:00.000Z", requiresHumanValidation: true,
  };
  const lectura = { escenarios: [{ id: "esc-1", tema: "Envejecimiento saludable" }] } as unknown as import("../src/domain/strategic-scenario").LecturaEstrategicaLocal;
  const result = compileInitialLocalHealthPlan(ws, false, "2026-11-28T10:00:00Z", { lectura, isStale: false });
  expect(result.ok).toBe(true);
  if (!result.ok) return;
  const section = result.document.sections.find(s => s.title === "3. Prioridades del Grupo Motor")!;
  const text = section.paragraphs.join("\n");
  expect(text).not.toContain("PRIORIDAD DEL PERFIL COMPILADO");
  expect(text).toContain("Decisión registrada por Grupo Motor el 26/11/2026. Priorización ampliada con profesionales y ciudadanía.");
  expect(text).toContain("Línea del Plan de Acción adoptada: Envejecimiento saludable. Se apoya en: Envejecimiento saludable.");
  expect(text).toContain("Influencia de profesionales y ciudadanía: La consulta orientó la segunda prioridad.");
  expect(text).toContain("Motivación de la decisión: Acuerdo por consenso.");
  expect(text).not.toContain("debe renovarla");
  const stale = compileInitialLocalHealthPlan(ws, false, "2026-11-28T10:00:00Z", { lectura, isStale: true });
  expect(stale.ok && JSON.stringify(stale.document)).toContain("el Grupo Motor debe renovarla");
  // Decisión anterior al 08/12/2026: se reproduce tal como se registró y se pide completarla.
  const { adoptedModuleIds: _a, modality: _m, ...legacy } = ws.deliberativePrioritySelection;
  ws.deliberativePrioritySelection = { ...legacy, ownPriorities: [{ id: "own-1", title: "Bienestar emocional", origin: "citizen-prioritisation", citizenTopicIds: ["bienestar-emocional"], catalogModuleIds: [], rationale: "Primera temática de la consulta." }] };
  const old = compileInitialLocalHealthPlan(ws, false, "2026-11-28T10:00:00Z", { lectura, isStale: false });
  const oldText = old.ok ? old.document.sections.find(s => s.title === "3. Prioridades del Grupo Motor")!.paragraphs.join("\n") : "";
  expect(oldText).toContain("debe completarse en «Priorización»");
  expect(oldText).toContain("Recomendación del Perfil elegida: Envejecimiento saludable. Relacionada con: Envejecimiento saludable.");
  expect(oldText).toContain("Prioridad propia del Grupo Motor, que no procede del Perfil: Bienestar emocional. Origen: Priorización ciudadana");
 });
 it("sin decisión del Grupo Motor lo dice, sin tomar prioridades de otra parte", () => {
  const ws = workspace();
  delete ws.deliberativePrioritySelection;
  const result = compileInitialLocalHealthPlan(ws, false);
  expect(result.ok).toBe(true);
  if (result.ok) expect(result.document.sections.find(s => s.title === "3. Prioridades del Grupo Motor")!.paragraphs)
   .toEqual(["El Grupo Motor no ha registrado su decisión en «Priorización»."]);
 });
 it("se genera solo con Perfil cargado y Plan de Acción validado (v3.0, 13/12/2026)", () => {
  const legacy = renderToStaticMarkup(<InitialLocalHealthPlanPanel workspace={workspace()} pslIsStale={false} />);
  expect(legacy).not.toContain("Generar el Plan Local de Salud");
  expect(legacy).toContain("Incorpora el Perfil de Salud Local");
  expect(legacy).not.toContain("Descargar en Word");
  const ws = workspace(); const profile = externalProfileFixture(ws.municipality.identity.id);
  ws.externalProfileLibrary = { profiles: [profile], attachments: [], activeId: profile.id };
  const enabled = renderToStaticMarkup(<InitialLocalHealthPlanPanel workspace={ws} pslIsStale={false} />);
  expect(enabled).toContain("Pendiente para completar el documento");
  expect(enabled).toContain("Descargar en Word");
  const noPlan = renderToStaticMarkup(<InitialLocalHealthPlanPanel workspace={{ ...ws, validatedActionPlans: [] }} pslIsStale={false} />);
  expect(noPlan).toContain("Valida y guarda una versión del Plan de Acción");
 });
 it("produce vista, Word y PDF desde el mismo modelo completo", async () => {
  const result = compileInitialLocalHealthPlan(workspace(), false);
  if (!result.ok) throw new Error(result.issues.join("; "));
  const html = renderToStaticMarkup(<DocumentModelViewer model={result.document} label="Borrador inicial" />);
  expect(html).toContain("intervenciones comunitarias");
  expect(html).toContain("BORRADOR");
  const word = await Packer.toBuffer(buildPSLCDocx(result.document));
  expect(word.subarray(0,2).toString()).toBe("PK");
  const pdf = buildPSLCPdf(result.document);
  expect(pdf.getNumberOfPages()).toBeGreaterThan(1);
  expect(pdf.output()).toContain("intervenciones comunitarias");
 });

 it("sin marco de evaluación ni necesidades no priorizadas incluye los avisos de pendiente", () => {
  const result = compileInitialLocalHealthPlan(workspace(), false);
  expect(result.ok).toBe(true);
  if (!result.ok) return;
  const text = JSON.stringify(result.document);
  expect(text).toContain("Pendiente de definir el marco de seguimiento y evaluación.");
  expect(text).toContain("Pendiente de documentar las necesidades no priorizadas");
 });

 it("con marco de evaluación incluye el aviso de disponibilidad y omite el de pendiente", () => {
  const ws = workspace();
  ws.validatedActionPlans![1] = { ...ws.validatedActionPlans![1], evaluationFramework: evalFramework };
  const result = compileInitialLocalHealthPlan(ws, false);
  expect(result.ok).toBe(true);
  if (!result.ok) return;
  const text = JSON.stringify(result.document);
  expect(text).toContain("El marco de evaluación disponible");
  expect(text).not.toContain("Pendiente de definir el marco de seguimiento y evaluación.");
 });

 it("con necesidades no priorizadas documentadas omite el aviso de pendiente", () => {
  const ws = workspace();
  ws.validatedActionPlans![1] = { ...ws.validatedActionPlans![1], unaddressedNeeds: [unaddressedNeed] };
  const result = compileInitialLocalHealthPlan(ws, false);
  expect(result.ok).toBe(true);
  if (!result.ok) return;
  const text = JSON.stringify(result.document);
  expect(text).not.toContain("Pendiente de documentar las necesidades no priorizadas");
 });
});


describe('Plan Local de Salud con perfil externo',()=>{
 it('incorpora el texto y las cautelas del perfil externo sin exigir compilar un perfil nuevo',()=>{
  const ws=workspace();const profile=externalProfileFixture(ws.municipality.identity.id);
  ws.externalProfileLibrary={profiles:[profile],attachments:[],activeId:profile.id};
  ws.compiledProfiles=[];delete ws.validatedPSL;
  const result=compileInitialLocalHealthPlan(ws,false);
  expect(result.ok).toBe(true);
  if(result.ok){
   expect(result.profileValidation.met).toBe(false);
   expect(JSON.stringify(result.document)).toContain(profile.text.split('\n\n')[0]);
   expect(JSON.stringify(result.document)).toContain(profile.results[2].caution);
   expect(JSON.stringify(result.document)).toContain('Perfil externo: '+profile.id);
   expect(JSON.stringify(result.document)).not.toContain('Vuelve a compilar el Perfil');
  }
 });
});

describe("Prioridades del Grupo Motor en forma de lista", () => {
 it("distingue recomendaciones adoptadas y prioridades propias, y no inventa si no hay decisión", async () => {
  const { groupMotorPriorityTitles } = await import("../src/application/health-plan/compileInitialLocalHealthPlan");
  const ws = workspace();
  delete ws.deliberativePrioritySelection;
  expect(groupMotorPriorityTitles(ws)).toBeUndefined();
  ws.deliberativePrioritySelection = {
   id: "d", municipalityId: ws.municipality.identity.id, sourceLecturaId: "l", sourcePSLId: "p", sourcePSLVersion: "v",
   candidateScenarioIds: ["e"], selectedScenarioIds: ["e"],
   ownPriorities: [{ id: "o", title: "Bienestar emocional", origin: "group-motor-deliberation", citizenTopicIds: [], catalogModuleIds: [], rationale: "r" }],
   citizenTopicIds: [], deliberationRationale: "", citizenInfluenceStatement: "", decidedBy: "Grupo Motor", decidedByRole: "group-motor", decidedAt: "2026-10-28T12:00:00.000Z", requiresHumanValidation: true,
  };
  const lectura = { escenarios: [{ id: "e", tema: "Envejecimiento saludable" }] } as unknown as import("../src/domain/strategic-scenario").LecturaEstrategicaLocal;
  expect(groupMotorPriorityTitles(ws, lectura)).toEqual([
   "Envejecimiento saludable (recomendación del Perfil)",
   "Bienestar emocional (prioridad propia · Deliberación del Grupo Motor)",
  ]);
 });
});

describe("Título de la recomendación adoptada", () => {
 it("toma el encabezado del Perfil y deja intacto un texto sin esa forma", async () => {
  const { recommendationTitle } = await import("../src/application/health-plan/compileInitialLocalHealthPlan");
  expect(recommendationTitle("R1. Bienestar emocional. Tratar el bienestar emocional como asunto del Plan.")).toBe("R1. Bienestar emocional");
  expect(recommendationTitle("R6. Equidad territorial. Comprobar con residentes…")).toBe("R6. Equidad territorial");
  expect(recommendationTitle("Envejecimiento saludable")).toBe("Envejecimiento saludable");
 });
});

import { AGING_FOUR_BLOCKS_BASE as AGING } from "../src/domain/action-plan-catalog/PlanPreparationDraft";
import { buildDefinitiveActionPlanProjection } from "../src/domain/action-plan-catalog/DefinitiveActionPlanProjection";
import { buildPlanDocument } from "../src/domain/action-plan-catalog/PlanDocument";

describe("Plan Local de Salud v3.0: el documento oficial", () => {
 const ws3 = () => { const ws = workspace(); const profile = externalProfileFixture(ws.municipality.identity.id);
  ws.externalProfileLibrary = { profiles: [profile], attachments: [], activeId: profile.id };
  // Plan de Acción validado con el formato real de buildPlanDocument.
  const id = ws.municipality.identity.id;
  const draft = { municipalityId: id, moduleId: AGING.id, version: AGING.version, updatedAt: "2026-12-01", decisions: {} as Record<string, { status: "included"; sourceText: string }> };
  const put = (k: string, t: string) => { draft.decisions[k] = { status: "included", sourceText: t }; };
  put(AGING.id, AGING.strategicObjective);
  for (const g of AGING.generalObjectives) { put(g.code, g.title); for (const sp of g.specificObjectives) { put(sp.code, sp.title); put(sp.indicator.code, sp.indicator.title); } }
  ws.validatedActionPlans = [{ ...buildPlanDocument(id, buildDefinitiveActionPlanProjection(id, [AGING], [draft as never]), "2026-12-02T10:00:00.000Z"), status: "validated", validatedBy: "Equipo técnico" }];
  return { ws, profile }; };
 it("ordena síntesis, conclusiones, priorización, Plan de Acción, evaluación, gobernanza y anexos", async () => {
  const { compileLocalHealthPlan } = await import("../src/application/health-plan/compileLocalHealthPlan");
  const { ws } = ws3();
  const r = compileLocalHealthPlan(ws, "2026-12-11T18:00:00.000Z");
  if (!r.ok) throw new Error(r.issues.join("; "));
  const top = r.document.sections.filter(s => s.level === 1).map(s => s.title);
  expect(top).toEqual(["Presentación", "1. El Plan de un vistazo", "2. De dónde partimos", "3. Qué concluye y qué recomienda el Perfil", "4. Qué hemos priorizado", "5. Plan de Acción y cuadro de mando integral", "6. Gobernanza, participación, seguimiento y evaluación", "Anexo A. Agendas anuales", ...(top.includes("Anexo B. Trazabilidad") ? ["Anexo B. Trazabilidad"] : []), "Anexo C. Versiones utilizadas", "Anexo D. Fuentes y bibliografía básica"]);
  expect(r.document.title).toBe(`Plan Local de Salud de ${ws.municipality.identity.name} 2027-2030`);
  const objectives = r.document.sections.filter(s => s.kind === "table" && s.title.includes("Objetivo general"));
  expect(objectives.length).toBeGreaterThan(0);
  expect(objectives[0].table!.headers).toEqual(["Objetivo específico", "Indicador", "Procedencia estratégica", "Fuente o instrumento", "Línea de base", "Periodicidad"]);
  expect(r.pending).toEqual(expect.arrayContaining(["Presentación institucional", "Gobernanza, participación y memoria del proceso: completar los acuerdos locales con el Grupo Motor"]));
  const json = JSON.stringify(r.document);
  expect(json).toContain("El Plan no fija metas");
  expect(json).toContain("Gobernanza y trabajo intersectorial");
  expect(json).toContain("Funcionamiento y memoria de las reuniones");
  expect(json).toContain("Participación y comunicación");
  expect(json).toContain("Seguimiento y evaluación del proceso");
  expect(json).toContain("Evaluación de resultados mediante el cuadro de mando integral");
  expect(json).toContain("No consta una aprobación registrada por el Grupo Motor");
  expect(json).toContain("493168.html");
  expect(json).not.toContain("Compilación inicial");
 });
 it("no reproduce el Perfil entero y sale igual en pantalla, Word y PDF", async () => {
  const { compileLocalHealthPlan } = await import("../src/application/health-plan/compileLocalHealthPlan");
  const { ws, profile } = ws3();
  const r = compileLocalHealthPlan(ws, "2026-12-11T18:00:00.000Z");
  if (!r.ok) throw new Error(r.issues.join("; "));
  expect(JSON.stringify(r.document)).not.toContain(JSON.stringify(profile.text).slice(1, -1));
  const html = renderToStaticMarkup(<DocumentModelViewer model={r.document} label="Plan" />);
  expect(html).toContain("El Plan de un vistazo");
  const word = await Packer.toBuffer(buildPSLCDocx(r.document));
  expect(word.subarray(0, 2).toString()).toBe("PK");
  expect(buildPSLCPdf(r.document).output()).toContain("Plan de Acci");
 });
 it("recoge el acuerdo registrado del Perfil sin simular actas ni reuniones", async () => {
  const { compileLocalHealthPlan } = await import("../src/application/health-plan/compileLocalHealthPlan");
  const { ws, profile } = ws3();
  ws.groupMotorProfileApprovals = [{ id: "gma-test", profileId: profile.id, profileTitle: profile.title, sessionDate: "2026-12-10", reference: "Acta 2", recordedBy: "Equipo", recordedAt: "2026-12-10T12:00:00Z" }];
  const r = compileLocalHealthPlan(ws);
  if (!r.ok) throw new Error(r.issues.join("; "));
  const milestones = r.document.sections.find(s => s.title === "Hitos registrados en el expediente");
  expect(milestones?.paragraphs.join(" ")).toContain("10/12/2026 · referencia: Acta 2");
  expect(milestones?.paragraphs.join(" ")).not.toContain("No consta una aprobación registrada");
  expect(r.pending.some(item => item.includes("Gobernanza"))).toBe(true);
 });
 it("compila el acuerdo de Zagra para el Pleno, sin volver a las versiones anteriores ni publicar anotaciones técnicas", async () => {
  const { compileLocalHealthPlan } = await import("../src/application/health-plan/compileLocalHealthPlan");
  const { ZAGRA_APPROVED_MODULES, validateZagraApprovedPlan } = await import("../src/domain/action-plan-catalog/ZagraApprovedPlan");
  const { acceptPreselectedChoices, evaluationChoiceOptions } = await import("../src/domain/action-plan-catalog/evaluationChoices");
  const { ZAGRA_CONFIRMED_MILESTONES } = await import("../src/application/process/zagraConfirmedMilestones");
  const ws = workspace();
  ws.municipality.identity.id = "zagra";
  ws.municipality.identity.name = "Zagra";
  const profile = externalProfileFixture("zagra");
  profile.results = [{id:"epid",title:"Indicador epidemiológico",value:"12",unit:"%",source:"Fuente del perfil",page:"1",period:"2026",caution:"Muestra pequeña",scale:"Zagra",topic:"Salud",comparison:{label:"Distrito",value:15}}];
  ws.externalProfileLibrary = {profiles:[profile], attachments:[], activeId:profile.id};
  ws.deliberativePrioritySelection = {
   id:"decision",municipalityId:"zagra",sourceLecturaId:"l",sourcePSLId:profile.id,sourcePSLVersion:"0.11.0",candidateScenarioIds:[],selectedScenarioIds:[],
   adoptedModuleIds:ZAGRA_APPROVED_MODULES.map(m=>m.id),modality:"grupo-motor",citizenTopicIds:[],
   deliberationRationale:"Registro restablecido el 12/12/2026; el texto original se perdió.",citizenInfluenceStatement:"Consta la priorización ciudadana de 2026; el texto original de esta declaración se perdió el 12/12/2026.",
   decidedBy:"Grupo Motor",decidedByRole:"group-motor",decidedAt:"2026-10-28",requiresHumanValidation:true,
  };
  ws.groupMotorProfileApprovals=[{id:"gma",profileId:profile.id,profileTitle:profile.title,sessionDate:"2026-12-17",reference:"Acta pendiente de incorporar",recordedBy:"Equipo",recordedAt:"2026-12-17T17:00:00Z"}];
  ws.processMilestones=[...ZAGRA_CONFIRMED_MILESTONES.map(m=>({...m,createdAt:"2026-12-17"})),{id:"hist",kind:"impulso",date:"2017-02-15",title:"Acuerdo de colaboración",createdAt:"2026-12-17"},{id:"previsto",kind:"otro",date:"2026-12-17",title:"Reunión prevista del Grupo Motor",createdAt:"2026-12-16",note:"Guion de 60 minutos"}];
  const frameworks = Object.fromEntries(ZAGRA_APPROVED_MODULES.map(m=>[m.id,acceptPreselectedChoices(m.generalObjectives.flatMap(g=>g.specificObjectives.map(s=>evaluationChoiceOptions(m,s))),undefined)]));
  const plan=validateZagraApprovedPlan("decision","Blas","2026-12-17T17:00:00Z",frameworks);
  expect(Object.keys(plan.evaluationFramework?.objectiveChoices ?? {})).toHaveLength(8);
  // Comprueba también el registro anterior, que conserva los códigos en el texto.
  delete plan.evaluationFramework!.objectiveChoices;
  ws.validatedActionPlans=[plan];
  const r=compileLocalHealthPlan(ws,"2026-12-17T18:00:00Z");
  if (!r.ok) throw new Error(r.issues.join("; "));
  expect(r.document.subtitle).toContain("Pleno municipal");
  const json=JSON.stringify(r.document);
  expect(json).toContain("Plan de Acción aprobado por el Grupo Motor de Zagra en sesión del 17/12/2026");
  expect(json).toContain("Perfil aprobado por el Grupo Motor en sesión del 17/12/2026");
  expect(json).toContain("Acuerdo de colaboración");
  // La tabla «Indicadores del Perfil» se retiró del PLS (18/12/2026): el panel está en el Perfil.
  expect(json).not.toContain("Indicadores del Perfil");
  expect(json).toContain("Meta del Plan (objetivo estratégico)");
  expect(json).not.toMatch(/Registro restablecido|texto original se perdió|Reunión prevista del Grupo Motor|Guion de 60 minutos/);
  const rows=r.document.sections.filter(s=>s.title.includes("Objetivo general") && s.table).flatMap(s=>s.table!.rows);
  expect(rows).toHaveLength(8);
  const cmi=r.document.sections.find(s=>s.title==="Cuadro de mando integral");
  expect(cmi?.table?.rows).toHaveLength(8);
  expect(cmi?.table?.rows.every(row=>row[2]==="—"&&row[3]==="—")).toBe(true);
  for(const row of rows) {
   expect(row[4]).toBe("Primera medición antes de iniciar las actuaciones, guardada en la ficha");
   expect(row[5]).toBe("Al cierre de cada año del Plan");
  }
  expect(r.document.sections.filter(s=>s.title.includes("Objetivo general") && s.table).every(s=>s.paragraphs.some(p=>p.includes("Fundamento local:")))).toBe(true);
 });
 it("sin Perfil cargado no se compila", async () => {
  const { compileLocalHealthPlan } = await import("../src/application/health-plan/compileLocalHealthPlan");
  const r = compileLocalHealthPlan(workspace());
  expect(r.ok).toBe(false);
 });
});
