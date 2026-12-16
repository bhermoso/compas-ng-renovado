import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  createMunicipalChoiceConsultation, impliedMarks, municipalChoiceDictionary, municipalChoiceIsCurrent, municipalChoiceOffer,
  municipalChoicePresentationIsStale, municipalChoiceProfile, readMunicipalChoice, unmark,
  createGroupMotorProfileApproval, currentProfileApproval, municipalChoiceBlockedReason,
  currentMunicipalChoice, municipalChoiceSelection,
} from "../src/application/action-plan/municipalChoice";
import { GroupMotorProfileApprovalPanel } from "../src/ui/components/GroupMotorProfileApprovalPanel";
import { GESPanel } from "../src/ui/components/GESPanel";
import { municipalChoiceInfographicHtml, PUBLIC_BRANDING_URL } from "../src/application/action-plan/municipalChoiceInfographic";
import { recordProfileChoices } from "../src/application/health-profile/profileChoices";
import { ACTION_PLAN_CATALOG, EMOTIONAL_WELLBEING_MODULE, HEALTHY_AGING_MODULE } from "../src/domain/action-plan-catalog/ActionPlanCatalog";
import type { ExternalHealthProfile } from "../src/domain/health-profile/ExternalHealthProfile";
import { MunicipalChoicePanel, MunicipalChoiceSpace } from "../src/ui/components/MunicipalChoice";
import { externalProfileFixture } from "./helpers/externalProfileFixture";

const TEXT = [
  "5. Conclusiones",
  "Una lectura de conjunto",
  "El municipio envejece y la renta es baja.",
  "C1. La población envejece más deprisa que la provincia.",
  "El índice de envejecimiento supera al provincial.",
  "C2. La renta media es inferior a la provincial.",
  "La renta por persona queda por debajo.",
  "6. Recomendaciones",
  "R1. Conocer la soledad no deseada",
  "Conocer. Estimar la soledad no deseada con el Gestor de Encuestas.",
  "Fundamento: C1.",
  "R2. Abordar la brecha de renta",
  "Abordar. Coordinar con servicios sociales.",
  "Fundamento: C2.",
].join("\n\n");

const profile = (over: Partial<ExternalHealthProfile> = {}): ExternalHealthProfile => ({
  ...externalProfileFixture(),
  text: TEXT,
  findings: ["C1. La población envejece más deprisa que la provincia.", "C2. La renta media es inferior a la provincial."],
  areas: [{ id: "R1", title: "R1. Conocer la soledad no deseada", rationale: "Conocer · Deriva de C1" }, { id: "R2", title: "R2. Abordar la brecha de renta", rationale: "Abordar · Deriva de C2" }],
  ...over,
});

const catalog = [...ACTION_PLAN_CATALOG];
const AT = "2026-12-07T10:00:00.000Z";

describe("«<Municipio> elige»: oferta de líneas", () => {
  it("con priorización vigente ofrece solo las líneas adoptadas por el Grupo Motor", () => {
    const offer = municipalChoiceOffer(catalog, [EMOTIONAL_WELLBEING_MODULE], "prior-1");
    expect(offer.basis).toBe("grupo-motor");
    expect(offer.lines.map(l => l.moduleId)).toEqual([EMOTIONAL_WELLBEING_MODULE.id]);
  });

  it("sin priorización ofrece todas las líneas del catálogo", () => {
    const offer = municipalChoiceOffer(catalog, [], undefined);
    expect(offer.basis).toBe("catalogo");
    expect(offer.lines.map(l => l.moduleId)).toEqual(catalog.map(m => m.id));
  });

  it("una priorización vigente sin líneas del catálogo no abre todo el catálogo", () => {
    expect(municipalChoiceOffer(catalog, [], "prior-1").lines).toEqual([]);
    expect(() => createMunicipalChoiceConsultation("ficticio", municipalChoiceOffer(catalog, [], "prior-1"))).toThrow(/No hay líneas/);
  });

  it("la consulta deja de ser vigente si cambian la base o las líneas", () => {
    const offer = municipalChoiceOffer(catalog, [EMOTIONAL_WELLBEING_MODULE], "prior-1");
    const saved = createMunicipalChoiceConsultation("ficticio", offer, AT);
    expect(municipalChoiceIsCurrent(saved, "ficticio", offer)).toBe(true);
    expect(municipalChoiceIsCurrent(saved, "otro", offer)).toBe(false);
    expect(municipalChoiceIsCurrent(saved, "ficticio", municipalChoiceOffer(catalog, [], undefined))).toBe(false);
    expect(municipalChoiceIsCurrent(saved, "ficticio", municipalChoiceOffer(catalog, [HEALTHY_AGING_MODULE], "prior-1"))).toBe(false);
  });
});

describe("«<Municipio> elige»: implicación de las marcas", () => {
  const { lines } = municipalChoiceOffer(catalog, [], undefined);
  const line = lines[0];
  const general = line.generals[0];
  const specific = general.specifics[0];

  it("elegir un específico implica su general y su línea", () => {
    expect([...impliedMarks(lines, new Set([specific.code]))].sort()).toEqual([general.code, line.moduleId, specific.code].sort());
  });

  it("quitar una línea o un general quita lo que depende de ellos", () => {
    const all = impliedMarks(lines, new Set([specific.code]));
    expect(unmark(lines, all, line.moduleId).size).toBe(0);
    expect([...unmark(lines, all, general.code)]).toEqual([line.moduleId]);
  });
});

describe("«<Municipio> elige»: REDCap", () => {
  const offer = { ...municipalChoiceOffer(catalog, [EMOTIONAL_WELLBEING_MODULE, HEALTHY_AGING_MODULE], "prior-1"), format: undefined };
  const consultation = createMunicipalChoiceConsultation("ficticio", offer, AT);
  const id = consultation.id;

  it("el diccionario pregunta por la línea y abre generales y específicos con lógica de ramificación", () => {
    const dictionary = municipalChoiceDictionary(consultation);
    expect(dictionary).toContain(`${id}_lin`);
    expect(dictionary).toContain(`[${id}_lin(1)] = '1'`);
    expect(dictionary).toContain(`[${id}_og1(1)] = '1'`);
    expect(dictionary).toContain(EMOTIONAL_WELLBEING_MODULE.generalObjectives[0].title.slice(0, 30));
  });

  it("con una sola línea no pregunta por la línea", () => {
    const single = createMunicipalChoiceConsultation("ficticio", municipalChoiceOffer(catalog, [EMOTIONAL_WELLBEING_MODULE], "prior-1"), AT);
    expect(municipalChoiceDictionary(single)).not.toContain(`${single.id}_lin`);
  });

  function exportCsv(rows: Record<string, string>[]) {
    const columns = ["record_id",
      ...offer.lines.map((_, i) => `${id}_lin___${i + 1}`),
      ...offer.lines.flatMap((line, i) => line.generals.map((_, j) => `${id}_og${i + 1}___${j + 1}`)),
      ...offer.lines.flatMap((line, i) => line.generals.flatMap((general, j) => general.specifics.map((_, k) => `${id}_oe${i + 1}_${j + 1}___${k + 1}`))),
      `${id}_obs`, `${id}_complete`];
    return [columns.join(","), ...rows.map(row => columns.map(c => row[c] ?? (c.endsWith("_obs") ? "" : "0")).join(","))].join("\r\n");
  }

  it("cuenta solo los registros completos y aplica la implicación", () => {
    const csv = exportCsv([
      { record_id: "1", [`${id}_oe1_1___1`]: "1", [`${id}_complete`]: "2", [`${id}_obs`]: "Más espacios verdes" },
      { record_id: "2", [`${id}_lin___2`]: "1", [`${id}_complete`]: "2" },
      { record_id: "3", [`${id}_complete`]: "2" },
      { record_id: "4", [`${id}_lin___1`]: "1", [`${id}_complete`]: "0" },
    ]);
    const result = readMunicipalChoice(consultation, csv, "retorno.csv", AT);
    expect(result).toMatchObject({ completed: 3, ignored: 1, abstentions: 1, lineVotes: [1, 1], observations: ["Más espacios verdes"] });
    expect(result.generalVotes[0][0]).toBe(1);
    expect(result.specificVotes[0][0][0]).toBe(1);
  });

  it("rechaza un CSV de otra consulta o con registros duplicados", () => {
    expect(() => readMunicipalChoice(consultation, "record_id,x\r\n1,2", "otro.csv")).toThrow(/no corresponde/);
    const dup = exportCsv([{ record_id: "1", [`${id}_complete`]: "2" }, { record_id: "1", [`${id}_complete`]: "2" }]);
    expect(() => readMunicipalChoice(consultation, dup, "dup.csv")).toThrow(/duplicado/);
  });
});

describe("«<Municipio> elige»: Perfil vigente", () => {
  it("reproduce literalmente conclusiones y recomendaciones", () => {
    const shown = municipalChoiceProfile(profile());
    expect(shown?.conclusions.map(c => c.text)).toContain("La población envejece más deprisa que la provincia.");
    expect(shown?.recommendations.map(r => r.type)).toEqual(["Conocer", "Abordar"]);
    expect(shown?.overallReading.join(" ")).toContain("El municipio envejece y la renta es baja.");
  });

  it("en una revisión validada omite lo que el equipo técnico descartó", () => {
    const chosen = recordProfileChoices(profile(), [
      { target: "C1", decision: "chosen" }, { target: "C2", decision: "chosen" },
      { target: "R1", decision: "chosen" }, { target: "R2", decision: "discarded", reason: "Fuera del ciclo" },
    ], "Técnico de salud", AT);
    const shown = municipalChoiceProfile({ ...chosen, status: "validated" });
    expect(shown?.recommendations.map(r => r.id)).toEqual(["R1"]);
  });
});

describe("«<Municipio> elige»: interfaz", () => {
  const offer = municipalChoiceOffer(catalog, [EMOTIONAL_WELLBEING_MODULE], "prior-1");

  it("el espacio del Plan lleva portada con logos, Perfil, base de la oferta y estado de la recogida", () => {
    const html = renderToStaticMarkup(createElement(MunicipalChoiceSpace, {
      municipalityId: "ficticio", municipalityName: "Loja", profile: municipalChoiceProfile(profile()), offer, consultations: [],
      onSave: async () => {}, onOpenManager: () => {},
    }));
    expect(html).toContain("Loja elige");
    expect(html).toContain("ilogo-band");
    expect(html).toContain("La población envejece más deprisa que la provincia.");
    expect(html).toContain("El Grupo Motor adoptó una línea");
    expect(html).toContain(EMOTIONAL_WELLBEING_MODULE.title);
    expect(html).toContain("Generar el diccionario REDCap");
    expect(html).toContain("Marcar todo");
    const specific = EMOTIONAL_WELLBEING_MODULE.generalObjectives[0].specificObjectives[0];
    expect(html).toContain(specific.title);
    expect(html).toContain(`Indicador: ${specific.indicator.title.replaceAll(">", "&gt;")}`);
    // Una consulta nueva parte sin marcas (§15, 09/12/2026): la vista previa aparece al marcar.
    expect(html).toContain("No hay nada marcado.");
    expect(html).not.toContain('aria-label="Vista previa del cuestionario"');
  });

  it("sin permiso de edición explica por qué no se genera el diccionario", () => {
    const html = renderToStaticMarkup(createElement(MunicipalChoiceSpace, {
      municipalityId: "ficticio", municipalityName: "Loja", offer, consultations: [], onOpenManager: () => {},
    }));
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>Generar el diccionario REDCap/);
    expect(html).toContain("permiso de edición");
  });

  it("sin priorización ofrece todo el catálogo y pide la aprobación del Perfil", () => {
    const all = municipalChoiceOffer(catalog, [], undefined);
    const html = renderToStaticMarkup(createElement(MunicipalChoiceSpace, {
      municipalityId: "ficticio", municipalityName: "Alfacar", offer: all, blockedReason: municipalChoiceBlockedReason(all), consultations: [],
      onSave: async () => {}, onOpenManager: () => {}, onOpenGroupMotorDecision: () => {},
    }));
    for (const module of ACTION_PLAN_CATALOG) expect(html).toContain(module.title);
    expect(html).toContain("Registrar la aprobación del Perfil por el Grupo Motor");
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>Generar el diccionario REDCap/);
  });

  it("una consulta sobre parte de la oferta es vigente y su diccionario solo pregunta por lo elegido", () => {
    const general = offer.lines[0].generals[0];
    const chosen = municipalChoiceSelection(offer, new Set([general.specifics[0].code]));
    expect(chosen.lines[0].generals).toHaveLength(1);
    expect(chosen.lines[0].generals[0].specifics).toHaveLength(1);
    const saved = createMunicipalChoiceConsultation("ficticio", chosen, AT);
    expect(municipalChoiceIsCurrent(saved, "ficticio", offer)).toBe(true);
    expect(currentMunicipalChoice([saved], "ficticio", offer)).toBe(saved);
    const dictionary = municipalChoiceDictionary(saved);
    expect(dictionary).toContain(`${saved.id}_oe1_1`);
    expect(dictionary).not.toContain(`${saved.id}_og2`);
    const tampered = { ...saved, lines: [{ ...saved.lines[0], title: "Otra" }] };
    expect(municipalChoiceIsCurrent(tampered, "ficticio", offer)).toBe(false);
    const html = renderToStaticMarkup(createElement(MunicipalChoiceSpace, {
      municipalityId: "ficticio", municipalityName: "Loja", offer, consultations: [saved], onSave: async () => {}, onOpenManager: () => {},
    }));
    expect(html).toContain("con esta misma selección");
    expect(html).toContain("Descargar de nuevo");
    expect(html).not.toContain("Generar un diccionario nuevo");
    // Siempre visible, arriba y junto a la selección (decisión del responsable, 10/12/2026).
    expect(html.match(/>Generar el diccionario REDCap</g)?.length).toBe(2);
    expect(html.indexOf("mce-generate--top")).toBeLessThan(html.indexOf("mce-generate--bottom"));
  });

  it("con priorización no vigente no ofrece líneas", () => {
    const html = renderToStaticMarkup(createElement(MunicipalChoiceSpace, {
      municipalityId: "ficticio", municipalityName: "Atarfe", blockedReason: "La priorización del Grupo Motor no está vigente.", consultations: [], onOpenManager: () => {},
    }));
    expect(html).toContain("no está vigente");
    expect(html).not.toContain("Vista previa del cuestionario");
  });

  it("el Gestor ofrece preparar la consulta y muestra el recuento guardado", () => {
    const empty = renderToStaticMarkup(createElement(MunicipalChoicePanel, {
      municipalityId: "ficticio", municipalityName: "Alfacar", offer, consultations: [], onSave: async () => {}, onOpenPlan: () => {},
    }));
    expect(empty).toContain("Elegir qué se pregunta y generar el diccionario");
    expect(empty).not.toContain("mce-ready");
    const saved = { ...createMunicipalChoiceConsultation("ficticio", offer, AT), result: {
      sourceFile: "r.csv", readAt: AT, completed: 12, ignored: 1, abstentions: 0,
      lineVotes: [12], generalVotes: [offer.lines[0].generals.map(() => 3)],
      specificVotes: [offer.lines[0].generals.map(g => g.specifics.map(() => 1))], observations: [],
    } };
    const html = renderToStaticMarkup(createElement(MunicipalChoicePanel, {
      municipalityId: "ficticio", municipalityName: "Alfacar", offer, consultations: [saved], onSave: async () => {}, onOpenPlan: () => {},
    }));
    expect(html).toContain("12 respuestas completas");
    expect(html).toContain("Cómo exportar las respuestas de REDCap");
    expect(html).toMatch(/class="mce-ready">Diccionario vigente generado el 07\/12\/2026 · preselección del Grupo Motor[^<]*<button[^>]*>Descargar diccionario · Alfacar elige/);
    expect(html).toContain("De qué depende en COMPÁS");
    expect(html).not.toContain("Consultas anteriores");
    expect(html).toContain(`${saved.id}_complete`);
    expect(html).toContain("CSV / Microsoft Excel (raw data)");
  });
});

describe("«<Municipio> elige»: consulta vigente y consultas anteriores en el Gestor", () => {
  it("separa la vigente de las anteriores, que quedan plegadas y rotuladas", () => {
    const offer = municipalChoiceOffer(catalog, [EMOTIONAL_WELLBEING_MODULE], "prior-1");
    const old = createMunicipalChoiceConsultation("ficticio", municipalChoiceOffer(catalog, [HEALTHY_AGING_MODULE], "prior-0"), "2026-12-01T10:00:00.000Z");
    const current = createMunicipalChoiceConsultation("ficticio", offer, AT);
    const html = renderToStaticMarkup(createElement(MunicipalChoicePanel, {
      municipalityId: "ficticio", municipalityName: "Atarfe", offer, consultations: [old, current], onSave: async () => {}, onOpenPlan: () => {},
      decisionDate: "2026-12-05T12:00:00.000Z",
    }));
    expect(html).toContain("Priorización vigente (sesión del 05/12/2026)");
    expect(html.indexOf("Consulta vigente")).toBeLessThan(html.indexOf("Consultas anteriores, no vigentes (1)"));
    expect(html).toMatch(/<details class="mce-previous"><summary>Consultas anteriores, no vigentes \(1\)/);
    expect(html).toContain("Descargar el diccionario de esta consulta anterior (01/12/2026)");
    expect(html).toContain("Descargar diccionario · Atarfe elige");
  });
});

describe("«<Municipio> elige»: presentación del Perfil en REDCap", () => {
  const offer = municipalChoiceOffer(catalog, [EMOTIONAL_WELLBEING_MODULE], "prior-1");
  const shown = municipalChoiceProfile(profile());

  it("el diccionario abre con un campo descriptivo que presenta el Perfil literal y los logos públicos", () => {
    const consultation = createMunicipalChoiceConsultation("ficticio", offer, AT, { municipalityName: "Loja", profile: shown });
    const dictionary = municipalChoiceDictionary(consultation);
    const rows = dictionary.split("\n");
    expect(rows[2].startsWith(`${consultation.id}_perfil,${consultation.id},,descriptive,`)).toBe(true);
    expect(dictionary).toContain("Loja elige");
    expect(dictionary).toContain("La población envejece más deprisa que la provincia.");
    expect(dictionary).toContain(`${PUBLIC_BRANDING_URL}relas.jpeg`);
    expect(dictionary).toContain(`${PUBLIC_BRANDING_URL}esca-2026-2030.png`);
    expect(dictionary).not.toMatch(/<script/i);
  });

  it("sin presentación fijada el diccionario no la inventa", () => {
    const consultation = createMunicipalChoiceConsultation("ficticio", offer, AT);
    expect(municipalChoiceDictionary(consultation)).not.toContain("_perfil");
  });

  it("escapa el texto del Perfil y no deja saltos de línea en la etiqueta", () => {
    const html = municipalChoiceInfographicHtml("A<b>", shown && { ...shown, conclusions: [{ id: "C1", text: "x < y & \"z\"" }] });
    expect(html).toContain("A&lt;b&gt; elige");
    expect(html).toContain("x &lt; y &amp; &quot;z&quot;");
    expect(html).not.toContain("\n");
  });

  it("avisa cuando el Perfil vigente ya no es el presentado", () => {
    const consultation = createMunicipalChoiceConsultation("ficticio", offer, AT, { municipalityName: "Loja", profile: shown });
    expect(municipalChoicePresentationIsStale(consultation, shown)).toBe(false);
    expect(municipalChoicePresentationIsStale(consultation, shown && { ...shown, id: "otra-revision" })).toBe(true);
    const html = renderToStaticMarkup(createElement(MunicipalChoicePanel, {
      municipalityId: "ficticio", municipalityName: "Loja", profile: shown && { ...shown, id: "otra-revision" }, offer,
      consultations: [consultation], onSave: async () => {}, onOpenPlan: () => {},
    }));
    expect(html).toContain("El Perfil vigente no es el que presenta esta encuesta");
    expect(html).not.toContain("Diccionario vigente generado");
  });
});

describe("«<Municipio> elige»: modalidades y aprobación del Perfil por el Grupo Motor", () => {
  const validated = { id: "rev-2", title: "Perfil de Salud Local", status: "validated" };

  it("sin priorización, la elección popular exige la aprobación del Perfil vigente", () => {
    const offer = municipalChoiceOffer(catalog, [], undefined);
    expect(municipalChoiceBlockedReason(offer)).toMatch(/aprobación se registra en «Priorización → Decisión del Grupo Motor»/);
    expect(() => createMunicipalChoiceConsultation("ficticio", offer, AT)).toThrow(/haya aprobado antes el Perfil/);
    const approval = createGroupMotorProfileApproval(validated, { sessionDate: "2026-12-01", recordedBy: "Secretaría" }, AT);
    const approved = municipalChoiceOffer(catalog, [], undefined, approval);
    expect(municipalChoiceBlockedReason(approved)).toBeUndefined();
    const consultation = createMunicipalChoiceConsultation("ficticio", approved, AT);
    expect(consultation.profileApproval).toEqual({ id: approval.id, profileId: "rev-2", sessionDate: "2026-12-01" });
    expect(municipalChoiceIsCurrent(consultation, "ficticio", offer)).toBe(false);
  });

  it("con priorización vigente no se exige la aprobación", () => {
    expect(municipalChoiceBlockedReason(municipalChoiceOffer(catalog, [EMOTIONAL_WELLBEING_MODULE], "prior-1"))).toBeUndefined();
  });

  it("solo se aprueba una revisión validada, con fecha de sesión no futura", () => {
    expect(() => createGroupMotorProfileApproval({ ...validated, status: "review" }, { sessionDate: "2026-12-01", recordedBy: "x" }, AT)).toThrow(/validar/);
    expect(() => createGroupMotorProfileApproval(validated, { sessionDate: "2027-01-01", recordedBy: "x" }, AT)).toThrow(/fecha/);
    expect(() => createGroupMotorProfileApproval(undefined, { sessionDate: "2026-12-01", recordedBy: "x" }, AT)).toThrow(/Perfil vigente/);
  });

  it("la aprobación vale para su revisión y se pierde al retirarla", () => {
    const approval = createGroupMotorProfileApproval(validated, { sessionDate: "2026-12-01", reference: "Acta 4/2026", recordedBy: "Secretaría" }, AT);
    expect(currentProfileApproval([approval], "rev-2")).toBe(approval);
    expect(currentProfileApproval([approval], "rev-3")).toBeUndefined();
    expect(currentProfileApproval([{ ...approval, withdrawnAt: AT }], "rev-2")).toBeUndefined();
  });

  it("el panel de Priorización muestra la aprobación y el formulario", () => {
    const approval = createGroupMotorProfileApproval(validated, { sessionDate: "2026-12-01", reference: "Acta 4/2026", recordedBy: "Secretaría" }, AT);
    const shown = renderToStaticMarkup(createElement(GroupMotorProfileApprovalPanel, { profile: validated, approvals: [approval], authorName: "", onChange: () => {} }));
    expect(shown).toContain("sesión del 01/12/2026");
    expect(shown).toContain("Retirar la aprobación");
    const form = renderToStaticMarkup(createElement(GroupMotorProfileApprovalPanel, { profile: validated, approvals: [], authorName: "Técnica", onChange: () => {} }));
    expect(form).toContain("Registrar la aprobación del Perfil");
  });
});

describe("«<Municipio> elige» en Proyectos de encuesta", () => {
  it("el Gestor muestra la consulta junto a los demás proyectos", () => {
    const html = renderToStaticMarkup(createElement(GESPanel, {
      projects: [], municipalityName: "Atarfe", onAddProject: () => {}, onUpdateProject: () => {}, onDeleteProject: () => {},
      municipalChoice: createElement("p", null, "panel de la consulta"),
    }));
    expect(html).toContain("Consulta «Atarfe elige» · Plan de Acción");
    expect(html).toContain("panel de la consulta");
    expect(html.indexOf("Consulta «Atarfe elige»")).toBeLessThan(html.indexOf("Preparar una encuesta o un registro por módulos"));
    expect(html).toContain('href="#ges-municipal-choice"');
  });
});

describe("«<Municipio> elige»: consulta bloqueada en el Gestor", () => {
  it("explica el motivo y lleva a «Priorización»", () => {
    const html = renderToStaticMarkup(createElement(MunicipalChoicePanel, {
      municipalityId: "ficticio", municipalityName: "Atarfe", blockedReason: "Falta la aprobación.", consultations: [],
      onSave: async () => {}, onOpenPlan: () => {}, onOpenPrioritization: () => {},
    }));
    expect(html).toContain("Falta la aprobación.");
    expect(html).toContain("Revisar la decisión del Grupo Motor");
    expect(html).not.toContain("generar el diccionario");
    const offer = municipalChoiceOffer(catalog, [], undefined);
    const approval = renderToStaticMarkup(createElement(MunicipalChoicePanel, {
      municipalityId: "ficticio", municipalityName: "Atarfe", offer, blockedReason: municipalChoiceBlockedReason(offer), consultations: [],
      onSave: async () => {}, onOpenPlan: () => {}, onOpenPrioritization: () => {},
    }));
    expect(approval).toContain("Registrar la aprobación del Perfil por el Grupo Motor");
    expect(approval).toContain("objetivos generales y específicos");
  });
});

describe("«<Municipio> elige»: procedencia de las líneas y aspecto del cuestionario", () => {
  const offer = municipalChoiceOffer(catalog, [EMOTIONAL_WELLBEING_MODULE], "prior-1");

  it("dice qué prioridad del Grupo Motor lleva a cada línea", () => {
    const html = renderToStaticMarkup(createElement(MunicipalChoiceSpace, {
      municipalityId: "ficticio", municipalityName: "Atarfe", offer, consultations: [], onOpenManager: () => {},
      lineSources: { [EMOTIONAL_WELLBEING_MODULE.id]: ["R3. Abordar el bienestar emocional"] },
      decision: { decidedAt: "2026-12-05T12:00:00.000Z", decidedBy: "Grupo Motor de Atarfe" },
    }));
    expect(html).toContain("Por qué se ofrece esta línea (decisión registrada por Grupo Motor de Atarfe, sesión del 05/12/2026)");
    expect(html).toContain("R3. Abordar el bienestar emocional");
  });

  it("sin decisión explica por qué se ofrece todo el catálogo", () => {
    const all = municipalChoiceOffer(catalog, [], undefined);
    const html = renderToStaticMarkup(createElement(MunicipalChoiceSpace, {
      municipalityId: "ficticio", municipalityName: "Atarfe", offer: all, consultations: [], onOpenManager: () => {},
    }));
    expect(html).toContain("no tiene una decisión del Grupo Motor registrada; por eso se ofrecen todas las líneas");
  });

  it("el diccionario lleva introducción, tarjeta por línea, preguntas destacadas, opciones en columna y cierre sin cambiar las variables", () => {
    const consultation = createMunicipalChoiceConsultation("ficticio", offer, AT, { municipalityName: "Atarfe" });
    const csv = municipalChoiceDictionary(consultation);
    expect(csv).toContain(`${consultation.id}_intro`);
    expect(csv).toContain("Cómo responder");
    expect(csv).toContain(`${consultation.id}_le1`);
    expect(csv).toContain("Línea 1 del Plan de Acción");
    expect(csv).toContain(`${consultation.id}_fin`);
    expect(csv).toContain("Gracias por participar en Atarfe elige");
    expect(csv).toMatch(new RegExp(`${consultation.id}_og1,[^\\n]*,LV,`));
    expect(csv).not.toMatch(/<script/i);
  });
});
