import { isValidElement, type ReactElement, type ReactNode } from "react";
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { ACTION_PLAN_CATALOG, HEALTHY_AGING_MODULE, HEALTHY_HABITS_MODULE } from "../src/domain/action-plan-catalog/ActionPlanCatalog";
import { repertoireEntry } from "../src/domain/strategy/StrategicRepertoire";
import { AGING_FOUR_BLOCKS_BASE, createIncludedActionPlanDraft, excludedByAncestor, type PlanPreparationDraft } from "../src/domain/action-plan-catalog/PlanPreparationDraft";
import { PlanPreparationPanel } from "../src/ui/components/PlanPreparationPanel";
import { actionPlanElementCode } from "../src/domain/action-plan-catalog/ActionPlanNotation";
import { createCompleteMunicipalityWorkspace } from "../src/application/workspace";
import { parseWorkspaceJSON } from "../src/infrastructure/persistence/local-storage";
import { isEmptyWorkspaceForPersistenceGuard } from "../src/application/workspace/isEmptyWorkspaceForPersistenceGuard";
import { createIndicatorWorksheet, worksheetContextChanged, worksheetKey } from "../src/domain/action-plan-catalog/IndicatorWorksheet";
const draft: PlanPreparationDraft = { municipalityId: "municipio-ensayo", moduleId: AGING_FOUR_BLOCKS_BASE.id, version: AGING_FOUR_BLOCKS_BASE.version, updatedAt: "2026-09-09", decisions: {
 "ENV-OE5.1": {status: "excluded", sourceText: "anterior"}, "ENV-I5.1": {status: "modified", text: "Indicador adaptado", sourceText: "original"}
}};

function findElement(node: ReactNode, predicate: (element: ReactElement<Record<string, unknown>>) => boolean): ReactElement<Record<string, unknown>> | undefined {
 if (Array.isArray(node)) {
  for (const child of node) {
   const found = findElement(child, predicate);
   if (found) return found;
  }
  return undefined;
 }
 if (!isValidElement(node)) return undefined;
 const element = node as ReactElement<Record<string, unknown> & {children?: ReactNode}>;
 if (predicate(element)) return element;
 return findElement(element.props.children, predicate);
}

describe("Preparación independiente del Plan", () => {
 it("muestra la plantilla estructural y permite redactar cada objetivo general", () => {
 const finalDraft = createIncludedActionPlanDraft(AGING_FOUR_BLOCKS_BASE, "municipio-ensayo", undefined, "2026-09-25");
 const panel = PlanPreparationPanel({module: AGING_FOUR_BLOCKS_BASE, municipalityId: finalDraft.municipalityId, draft: finalDraft, onChange: () => {}, renderWorksheet: () => null});
 const html = renderToStaticMarkup(panel);
 expect(html).toContain("Plantilla estructural de envejecimiento saludable en cuatro bloques");
 expect(html).toContain("Objetivo general · ");
 // La numeración visible del Plan sustituye al código de catálogo en el encabezado.
 expect(html).toContain(`Objetivo específico · ${actionPlanElementCode(AGING_FOUR_BLOCKS_BASE, "ENV-OE5.1")}`);
 expect(html).toContain("Propuesta inicial de objetivo general");
 expect(finalDraft.decisions[AGING_FOUR_BLOCKS_BASE.id].status).toBe("included");
 for (const general of AGING_FOUR_BLOCKS_BASE.generalObjectives) {
  expect(finalDraft.decisions[general.code].status).toBe("included");
 }
 });
 it("reagrupa los 18 objetivos sin cambiar indicadores ni catálogo original", () => {
 const original = HEALTHY_AGING_MODULE.generalObjectives.flatMap(g => g.specificObjectives);
 const next = AGING_FOUR_BLOCKS_BASE.generalObjectives.flatMap(g => g.specificObjectives);
 expect(AGING_FOUR_BLOCKS_BASE.generalObjectives.map(g => g.specificObjectives.length)).toEqual([2,7,4,5]);
 expect(next.map(o => o.code).sort()).toEqual(original.map(o => o.code).sort());
 // El contenido del indicador no cambia; solo se añade la numeración visible del Plan (displayCode).
 for (const o of next) {
  const { displayCode: _visible, ...indicator } = o.indicator;
  expect(indicator).toEqual(original.find(x => x.code === o.code)!.indicator);
 }
 expect(HEALTHY_AGING_MODULE.generalObjectives).toHaveLength(9);
 expect(AGING_FOUR_BLOCKS_BASE.generalObjectives[2].specificObjectives.map(o => o.code)).toContain("ENV-OE9.1");
 });
 it("no aplica a otros municipios las etiquetas temáticas de la plantilla de cuatro bloques", () => {
  const html = renderToStaticMarkup(
   <PlanPreparationPanel module={HEALTHY_AGING_MODULE} municipalityId="alfacar" onChange={() => {}} renderWorksheet={() => null}/>
  );
  expect(html).toContain("ENV-OG1 · Preservar la autonomía y el bienestar de las personas mayores");
  expect(html).toContain("Mantener la autonomía funcional de las personas mayores");
  expect(html).not.toContain("<summary>Edadismo</summary>");
  expect(html).toContain("ENV-OG5 · Reducir el edadismo y promover una imagen social positiva de las personas mayores");
 });
 it("conserva el borrador anterior, lo bloquea y muestra su redacción en solo lectura", () => {
 const previous = {...draft, version: "centro-4-bloques-2026-09-09", decisions: {"ENV-OE1.1": {status: "modified" as const, sourceText: "Autonomía funcional anterior", text: "Redacción propia que debe conservarse"}}};
 const before = JSON.stringify(previous);
 const html = renderToStaticMarkup(<PlanPreparationPanel module={AGING_FOUR_BLOCKS_BASE} municipalityId={draft.municipalityId} draft={previous} onChange={() => {}} renderWorksheet={() => null}/>);
 // Decisión del responsable (2026-11-22): aviso y bloqueo, con la redacción guardada visible en solo lectura.
 expect(html).toContain("La versión del borrador requiere revisión de compatibilidad");
 expect(html).toContain("Redacción propia que debe conservarse");
 expect(html).toContain("Texto de partida: Autonomía funcional anterior");
 expect(html).toContain("ENV-OE1.1 · Modificado");
 expect(html).toContain("solo lectura");
 expect(html).not.toMatch(/<(select|textarea|input)\b/);
 expect(JSON.stringify(previous)).toBe(before);
 const current = renderToStaticMarkup(<PlanPreparationPanel module={AGING_FOUR_BLOCKS_BASE} municipalityId={draft.municipalityId} onChange={() => {}} renderWorksheet={() => null}/>);
 const participation = AGING_FOUR_BLOCKS_BASE.generalObjectives.find(g => g.code === "ENV-OG4")!;
 expect(participation.specificObjectives.map(o => o.code)).toEqual(expect.arrayContaining(["ENV-OE8.1", "ENV-OE8.2"]));
 expect(participation.specificObjectives.map(o => o.code)).not.toContain("ENV-OE9.1");
 expect(current).toContain("Objetivo estratégico vigente");
 expect(current).toContain("<strong>envejecimiento saludable</strong>");
 });
 it("persiste decisiones sin crear evidencia ni revisiones formales", () => {
 const workspace = createCompleteMunicipalityWorkspace({id: draft.municipalityId, name: "Prueba"});
 workspace.planPreparationDrafts = [draft];
 const restored = parseWorkspaceJSON(JSON.stringify(workspace))!;
 expect(restored.planPreparationDrafts).toEqual([draft]);
 expect(isEmptyWorkspaceForPersistenceGuard(restored)).toBe(false);
 expect(restored.evidenceStore.atoms).toEqual([]);
 expect(restored.actionPlanModuleReviews ?? []).toEqual([]);
 });
 it("excluir el padre no borra decisiones del indicador y permite recuperarlas", () => {
 expect(excludedByAncestor(draft, ["ENV-OE5.1"])).toBe(true);
 const restored = {...draft, decisions: {...draft.decisions, "ENV-OE5.1": {...draft.decisions["ENV-OE5.1"], status: "included" as const}}};
 expect(excludedByAncestor(restored, ["ENV-OE5.1"])).toBe(false);
 expect(restored.decisions["ENV-I5.1"].text).toBe("Indicador adaptado");
 });
 it("permite elegir en borrador sin perfil, muestra negritas y avisa cambios previos", () => {
 const html = renderToStaticMarkup(<PlanPreparationPanel module={AGING_FOUR_BLOCKS_BASE} municipalityId={draft.municipalityId} draft={draft} onChange={() => {}} renderWorksheet={() => null}/>);
 expect((html.match(/<select /g) ?? []).length).toBe(41);
 expect(html).toContain("La referencia de partida ha cambiado");
 expect(html).toContain("Fuera del Plan");
 expect(html).toContain("<strong>envejecimiento saludable</strong>");
 expect(html).toContain("Indicador adaptado");
 });
 it("guarda inmediatamente la redacción modificada sin crear revisión administrativa", () => {
 const changes: PlanPreparationDraft[] = [];
 const source = AGING_FOUR_BLOCKS_BASE.generalObjectives[0].specificObjectives[1].title;
 // Edición territorial directa (canEditProposal sin canReview), como en la pestaña Plan de Acción.
 const code = actionPlanElementCode(AGING_FOUR_BLOCKS_BASE, "ENV-OE5.2");
 const first = PlanPreparationPanel({module: AGING_FOUR_BLOCKS_BASE, municipalityId: draft.municipalityId, canEditProposal: true, onChange: next => changes.push(next), renderWorksheet: () => null});
 const select = findElement(first, element => element.type === "select" && element.props["aria-label"] === `Estado del Plan ${code}`);
 expect(select).toBeDefined();
 (select!.props.onChange as (event: {target: {value: string}}) => void)({target: {value: "modified"}});
 expect(changes).toHaveLength(1);
 expect(changes[0].decisions["ENV-OE5.2"]).toMatchObject({status: "modified", sourceText: source, text: source});
 expect(changes[0].decisions[AGING_FOUR_BLOCKS_BASE.id]).toMatchObject({status: "included"});
 expect(changes[0].decisions[AGING_FOUR_BLOCKS_BASE.generalObjectives[0].code]).toMatchObject({status: "included"});
 const second = PlanPreparationPanel({module: AGING_FOUR_BLOCKS_BASE, municipalityId: draft.municipalityId, draft: changes[0], canEditProposal: true, onChange: next => changes.push(next), renderWorksheet: () => null});
 const textarea = findElement(second, element => element.type === "textarea" && element.props["aria-label"] === `Redacción vigente · ${code}`);
 expect(textarea).toBeDefined();
 // La redacción se guarda al escribir: no hay botón «Guardar redacción».
 expect(findElement(second, element => element.type === "button" && String(element.props["aria-label"] ?? "").startsWith("Guardar redacción"))).toBeUndefined();
 (textarea!.props.onChange as (event: {target: {value: string}}) => void)({target: {value: "Texto definitivo de prueba"}});
 expect(changes).toHaveLength(2);
 expect(changes[1].decisions["ENV-OE5.2"]).toMatchObject({status: "modified", sourceText: source, text: "Texto definitivo de prueba"});
 });
 it("guarda el marco de evaluación de la línea; las necesidades no priorizadas se documentan en el Plan resultante", () => {
 const changes: PlanPreparationDraft[] = [];
 const withNeeds: PlanPreparationDraft = {...draft, unaddressedNeeds: [{id: "necesidad-movilidad-segura", title: "Movilidad segura", justification: "Queda fuera por falta de recursos este ciclo"}]};
 changes.push(withNeeds);
 const first = PlanPreparationPanel({module: AGING_FOUR_BLOCKS_BASE, municipalityId: draft.municipalityId, draft, onChange: next => changes.push(next), renderWorksheet: () => null});
 expect(findElement(first, element => element.type === "textarea" && element.props["aria-label"] === "Necesidades diagnosticadas no priorizadas")).toBeUndefined();

 const second = PlanPreparationPanel({module: AGING_FOUR_BLOCKS_BASE, municipalityId: draft.municipalityId, draft: changes[0], onChange: next => changes.push(next), renderWorksheet: () => null});
 const questions = findElement(second, element => element.type === "textarea" && element.props["aria-label"] === "Preguntas de evaluación");
 expect(questions).toBeDefined();
 (questions!.props.onChange as (event: {target: {value: string}}) => void)({target: {value: "¿Se reduce la soledad?\n¿Mejora la participación?"}});
 expect(changes[1].unaddressedNeeds).toEqual(changes[0].unaddressedNeeds);
 expect(changes[1].evaluationFramework?.evaluationQuestions).toEqual(["¿Se reduce la soledad?","¿Mejora la participación?"]);
 });
 it("el marco de evaluación se escribe con normalidad: no pierde el espacio final ni la línea nueva mientras se escribe", () => {
 const changes: PlanPreparationDraft[] = [];
 const panel = PlanPreparationPanel({module: AGING_FOUR_BLOCKS_BASE, municipalityId: draft.municipalityId, draft, onChange: next => changes.push(next), renderWorksheet: () => null});
 const questions = findElement(panel, element => element.type === "textarea" && element.props["aria-label"] === "Preguntas de evaluación")!;
 (questions.props.onChange as (event: {target: {value: string}}) => void)({target: {value: "¿Se reduce "}});
 expect(changes[0].evaluationFramework?.evaluationQuestions).toEqual(["¿Se reduce "]);
 const moments = findElement(panel, element => element.type === "textarea" && element.props["aria-label"] === "Momentos de medición")!;
 (moments.props.onChange as (event: {target: {value: string}}) => void)({target: {value: "Evaluación intermedia, 2028\n"}});
 expect(changes[1].evaluationFramework?.evaluationMoments).toEqual(["Evaluación intermedia, 2028", ""]);
 });
 it("ofrece cuatro desplegables de partida en todas las líneas editables de un expediente nuevo", () => {
  for (const module of ACTION_PLAN_CATALOG) {
   const html = renderToStaticMarkup(<PlanPreparationPanel module={module} municipalityId="otro-expediente"
    adoption="adopted" onChange={() => {}} renderWorksheet={() => null}/>);
   expect(html).toContain("Añadir pregunta de evaluación");
   expect(html).toContain("Añadir momento de medición");
   expect(html).toContain("Añadir responsable de evaluación");
   expect(html).toContain("Añadir nota sobre línea base");
   expect(html).toContain("Equipo técnico municipal de salud");
  }
  const readOnly = renderToStaticMarkup(<PlanPreparationPanel module={HEALTHY_HABITS_MODULE} municipalityId="otro-expediente"
   adoption="consultation" onChange={() => {}} renderWorksheet={() => null}/>);
  expect(readOnly).not.toContain("Añadir responsable de evaluación");
 });
 it("dice si el marco de evaluación de la línea existe, qué le falta y que es exigible", () => {
 const none = renderToStaticMarkup(<PlanPreparationPanel module={AGING_FOUR_BLOCKS_BASE} municipalityId={draft.municipalityId} draft={{...draft, evaluationFramework: undefined}} onChange={() => {}} renderWorksheet={() => null}/>);
 expect(none).toContain("Sin definir · exigible para validar el Plan");
 expect(none).toContain("el Plan de Acción no se valida mientras alguna línea no lo tenga completo");
 const partial = renderToStaticMarkup(<PlanPreparationPanel module={AGING_FOUR_BLOCKS_BASE} municipalityId={draft.municipalityId} draft={{...draft, evaluationFramework: {evaluationQuestions: ["¿P?"], evaluationMoments: [], evaluationResponsible: "R", baselineNote: ""}}} onChange={() => {}} renderWorksheet={() => null}/>);
 expect(partial).toContain("Incompleto · falta momentos de medición, nota sobre línea base");
 const full = renderToStaticMarkup(<PlanPreparationPanel module={AGING_FOUR_BLOCKS_BASE} municipalityId={draft.municipalityId} draft={{...draft, evaluationFramework: {evaluationQuestions: ["¿P?"], evaluationMoments: ["2030"], evaluationResponsible: "R", baselineNote: "N"}}} onChange={() => {}} renderWorksheet={() => null}/>);
 expect(full).toContain(">Completo<");
 });
 it("el estado del marco se ve en la cabecera de la línea y el bloque va después de los objetivos, abierto mientras falte algo", () => {
 const none = renderToStaticMarkup(<PlanPreparationPanel module={AGING_FOUR_BLOCKS_BASE} municipalityId={draft.municipalityId} draft={{...draft, evaluationFramework: undefined}} adoption="adopted" onChange={() => {}} renderWorksheet={() => null}/>);
 const summary = none.slice(0, none.indexOf("</summary>"));
 expect(summary).toContain("Marco de evaluación: Sin definir · exigible para validar el Plan");
 expect(none.indexOf("Marco de evaluación de la línea")).toBeGreaterThan(none.indexOf("pcm-general"));
 expect(none).toMatch(/<details class="pcm-fold-block pcm-framework" open="">/);
 const full = renderToStaticMarkup(<PlanPreparationPanel module={AGING_FOUR_BLOCKS_BASE} municipalityId={draft.municipalityId} draft={{...draft, evaluationFramework: {evaluationQuestions: ["¿P?"], evaluationMoments: ["2030"], evaluationResponsible: "R", baselineNote: "N"}}} adoption="adopted" onChange={() => {}} renderWorksheet={() => null}/>);
 expect(full).toContain("Marco de evaluación: Completo");
 expect(full).toMatch(/<details class="pcm-fold-block pcm-framework">/);
 const consultation = renderToStaticMarkup(<PlanPreparationPanel module={AGING_FOUR_BLOCKS_BASE} municipalityId={draft.municipalityId} draft={{...draft, evaluationFramework: undefined}} adoption="consultation" onChange={() => {}} renderWorksheet={() => null}/>);
 expect(consultation.slice(0, consultation.indexOf("</summary>"))).not.toContain("Marco de evaluación:");
 });
 it("una línea de solo consulta no exige marco: no forma parte del Plan", () => {
 const html = renderToStaticMarkup(<PlanPreparationPanel module={AGING_FOUR_BLOCKS_BASE} municipalityId={draft.municipalityId} draft={{...draft, evaluationFramework: undefined}} adoption="consultation" onChange={() => {}} renderWorksheet={() => null}/>);
 expect(html).toContain("No exigible: la línea no forma parte del Plan");
 expect(html).not.toContain("Sin definir · exigible para validar el Plan");
 expect(html).toContain("su marco pasará a ser exigible");
 });
 it("sanea propuestas antiguas guardadas con campañas entre paréntesis", () => {
 const campaign = ["CAMPAÑA", "FESTIVAL"].join("/");
 const fest = ["CENTRO", "SENIOR", "FEST"].join(" ");
 const oldText = `Incrementar la visibilidad de las personas mayores (${campaign} ${fest}).`;
 const previous: PlanPreparationDraft = {
  ...draft,
  decisions: {
   "ENV-OE5.2": {
    status: "modified",
    sourceText: oldText,
    text: oldText,
   },
  },
 };
 const html = renderToStaticMarkup(<PlanPreparationPanel module={AGING_FOUR_BLOCKS_BASE} municipalityId={draft.municipalityId} draft={previous} onChange={() => {}} renderWorksheet={() => null}/>);
 expect(html).toContain("Incrementar la visibilidad de las personas mayores.");
 expect(html).not.toContain(fest);
 expect(html).not.toContain(campaign);
 });
 it("conserva identidad de fichas al cambiar versión y objetivo general", () => {
 const context = {municipalityId:draft.municipalityId,moduleId:draft.moduleId,indicatorCode:"ENV-I5.1"};
 const oldContext = {...context, moduleVersion: "3.1", generalObjective: "ENV-OG5", objective: "Redacción anterior", line: "Envejecimiento saludable", indicator: "Indicador", unit: "%", source: "Original"};
 const sheet = createIndicatorWorksheet(oldContext);
 sheet.values.owner = "Responsable de prueba";
 const newContext = {...oldContext, moduleVersion: AGING_FOUR_BLOCKS_BASE.version, generalObjective: "ENV-OG1", objective: "Redacción revisada"};
 expect(worksheetKey(sheet.context)).toBe(worksheetKey(newContext));
 expect(worksheetContextChanged(sheet, newContext)).toBe(true);
 expect(sheet.context).toEqual(oldContext);
 expect(sheet.values.owner).toBe("Responsable de prueba");
 expect(worksheetKey({...context,municipalityId:"atarfe"})).not.toBe(worksheetKey(context));
 });
});

it("ofrece ÓrbiTA y el Plan de Infancia como apoyo y muestra solo el objetivo y el indicador literales, sin escribir en el expediente", () => {
 const module = HEALTHY_HABITS_MODULE;
 const reference = module.evaluationReference!;
 const objective = repertoireEntry(reference.objective)!;
 const indicator = repertoireEntry(reference.indicator)!;
 expect([objective.document, indicator.document]).toEqual(["plan-infancia-andalucia", "plan-infancia-andalucia"]);
 expect([objective.verified, indicator.verified]).toEqual(["pdf", "pdf"]);
 const changes: PlanPreparationDraft[] = [];
 const props = {module, municipalityId: "loja", renderWorksheet: () => null, onChange: (next: PlanPreparationDraft) => changes.push(next)};
 const editable = renderToStaticMarkup(<PlanPreparationPanel {...props} adoption="adopted"/>);
 expect(editable).toContain("Programa ÓrbiTA");
 expect(editable).toContain(objective.text);
 expect(editable).toContain(indicator.text);
 expect(editable).toContain("p. 103");
 expect(editable).not.toContain("sobre alcance");
 expect(changes).toHaveLength(0);
 const consultation = renderToStaticMarkup(<PlanPreparationPanel {...props} canEditProposal={false} adoption="consultation"/>);
 expect(consultation).toContain(indicator.text);
});
