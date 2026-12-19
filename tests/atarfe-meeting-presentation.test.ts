import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { atarfeMeetingSlides, ATARFE_MEETING_LABEL } from "../src/application/process/atarfeMeetingPresentation";
import { meetingPresentation } from "../src/application/process/meetingPresentations";
import type { Slide } from "../src/application/process/processPresentation";
import { ProcessPanel } from "../src/ui/components/ProcessPanel";

const profile = {
  id: "p14", municipalityId: "atarfe", title: "Perfil de Salud Local de Atarfe · revisión 0.14.0", status: "review",
  findings: ["C1. Las mujeres concentran más desempleo. Detalle.", "C2. El bienestar es bajo. Detalle."],
  areas: [{ id: "R1", title: "R1. Bienestar emocional. Tratar…", rationale: "Abordar · C1" }], choices: [],
  results: [
    { id: "r1", title: "Renta neta media por persona", value: "11.200", unit: "€/persona/año", period: "2024", source: "INE · ADRH", comparisons: [{ label: "Granada", value: 13509 }] },
    { id: "r2", title: "Prevalencia de diabetes", value: "8,4", unit: "%", period: "2024", source: "BPS", comparisons: [{ label: "Granada", value: 8.9 }, { label: "Andalucía", value: 9.1 }] },
    { id: "r8", title: "Prevalencia de asma", value: "5,1", unit: "%", period: "2024", source: "BPS" },
    { id: "r3", title: "Población total", value: "20.952", unit: "habitantes", period: "2025", source: "INE", scale: "Atarfe" },
    { id: "r6", title: "Población de 65 años o más", value: "13,4", unit: "%", period: "2025", source: "INE" },
    { id: "r7", title: "Recursos registrados en Localiza Salud", value: "20", unit: "recursos", period: "2026", source: "Localiza Salud" },
    { id: "r4", title: "Población", value: "20.952", unit: "habitantes", period: "2025", source: "INE, Padrón municipal" },
    { id: "r5", title: "IBSE total, 16 años o más", value: "61,0", unit: "puntos (0–100)", period: "2026", source: "Monitor de bienestar socioemocional Atarfe 2026 (REDCap)", topic: "Bienestar socioemocional" },
  ],
} as never;
const oldDeck: Slide[] = [
  { type: "cover", municipality: "Atarfe", province: "Granada", profileTitle: "Perfil 0.14.0" },
  { type: "journey", items: [] },
  { type: "timeline", items: [
    { date: "2024-11-28", kind: "otro", kindLabel: "Otro hito", title: "Adhesión" },
    { date: "2026-11-26", kind: "priorizacion", kindLabel: "Priorización", title: "Grupo Motor" },
  ] },
  { type: "comparison", eyebrow: "Perfil", title: "El municipio frente a su provincia y Andalucía", rows: [
    { id: "r3", title: "Población total", value: "20.952", unit: "habitantes", period: "2025", source: "INE", numeric: 20952, comparisons: [] },
  ], source: "INE" },
  { type: "ibse", n: 910, nValid: 880, factors: [], strata: [], highlights: [], source: "Monitor" },
  { type: "meeting", meeting: {} as never },
  { type: "closing", municipality: "Atarfe" },
];
const state = { groupMotorDecision: { decidedAt: "2026-11-26T10:00:00Z", lines: ["Bienestar emocional y salud mental"], stale: true },
  correspondenceValidated: false, validatedPlans: 0,
  assets: [{ nombre: "Centro de Participación Activa de Atarfe", tematicas: ["Envejecimiento activo"] }, { nombre: "Club deportivo", tematicas: ["Actividad física", "Envejecimiento activo"] }] };

describe("Presentación del Grupo Motor de Atarfe según el modelo de Zagra", () => {
  const slides = atarfeMeetingSlides(oldDeck, profile, undefined, state);
  it("sigue la secuencia del modelo, sin fecha inventada", () => {
    expect(slides[0]).toMatchObject({ type: "cover", meetingLabel: ATARFE_MEETING_LABEL });
    expect(slides[1]).toMatchObject({ type: "zagra-story", title: "Hoy no partimos de cero" });
    expect(slides.find(s => s.type === "zagra-pyramid")).toMatchObject({ municipality: "Atarfe", year: 2025 });
    expect(slides.some(s => s.type === "ibse")).toBe(true);
    expect(slides.some(s => s.type === "meeting" || s.type === "closing" || s.type === "journey")).toBe(false);
    expect(slides.at(-1)).toMatchObject({ type: "proposal-review", actionLabel: "Abrir Priorización" });
    expect(JSON.stringify(slides)).not.toMatch(/17 de diciembre|Zagra/);
  });
  it("no repite cifras ya proyectadas y rotula la serie propia con el municipio", () => {
    const evidence = slides.filter((s): s is Extract<Slide, { type: "zagra-evidence" }> => s.type === "zagra-evidence");
    const ids = evidence.flatMap(s => s.metrics.map(m => m.id));
    expect(ids).not.toContain("r3");
    expect(ids).not.toContain("r4");
    expect(ids).not.toContain("r5");
    expect(ids).not.toContain("r6");
    expect(ids).not.toContain("r7");
    // Un dato comparable sin comparativa publicada no se proyecta (19/12/2026).
    expect(ids).not.toContain("r8");
    expect(ids).toEqual(expect.arrayContaining(["r1", "r2"]));
    expect(evidence.every(s => s.municipality === "Atarfe")).toBe(true);
  });
  it("cierra con lo pendiente leído del expediente", () => {
    const last = slides.at(-1);
    if (last?.type !== "proposal-review") throw new Error("cierre ausente");
    expect(last.notes.join(" ")).toContain("1. Validar el Perfil (Perfil de Salud Local de Atarfe · revisión 0.14.0): falta la validación técnica");
    expect(last.notes.join(" ")).toContain("Confirmar o cambiar la decisión del Grupo Motor del 26/11/2026 (Bienestar emocional y salud mental)");
    expect(last.notes.join(" ")).toContain("tabla de correspondencias");
    expect(slides.some(s => s.type === "zagra-story" && s.title === "Los 2 activos de Atarfe, por temática")).toBe(true);
    expect(slides.some(s => s.type === "zagra-story" && s.title === "2 activos y 0 recursos en Atarfe")).toBe(true);
  });
  it("muestra los hitos posteriores al recorrido resumido", () => {
    const later: Slide = { type: "timeline", items: [{ date: "2027-01-15", kind: "otro", kindLabel: "Otro hito", title: "Validación" }] };
    const withLater = atarfeMeetingSlides([...oldDeck, later], profile, undefined, state);
    expect(withLater.filter(s => s.type === "timeline")).toHaveLength(1);
    expect(slides.filter(s => s.type === "timeline")).toHaveLength(0);
  });
  it("Proceso ofrece el guion del modelo y lleva a Priorización", () => {
    expect(meetingPresentation(oldDeck, profile, undefined, state)?.planApproved).toBe(false);
    const loja = meetingPresentation([{ type: "cover", municipality: "Loja" }], undefined, undefined, {
      milestones: [{ id: "h1", kind: "impulso", date: "2025-03-04", title: "Taller de impulso", place: "Casa de la Cultura", note: "Asociaciones y centro de salud", createdAt: "2025-03-04" }] });
    expect(loja?.planApproved).toBe(false);
    expect(loja?.slides.map(s => s.type)).toEqual(["cover", "zagra-story", "zagra-story", "zagra-story", "proposal-review"]);
    expect(JSON.stringify(loja?.slides)).toContain("Taller de impulso");
    expect(JSON.stringify(loja?.slides)).toContain("Por incorporar");
    expect(JSON.stringify(loja?.slides)).not.toMatch(/Zagra|Atarfe|17 de diciembre/);
    const markup = renderToStaticMarkup(createElement(ProcessPanel, { municipalityName: "Atarfe", milestones: [], slides: oldDeck, profile, decisionState: state, authorName: "", onGoToCycle: () => undefined, section: "presentacion" }));
    expect(markup).toContain(`Presentación del Grupo Motor · fecha por fijar · ${slides.length} diapositivas`);
    expect(markup).toContain("Abrir Priorización");
    expect(markup).not.toContain("Presentar el recorrido y la próxima reunión");
  });
});

it("proyecta una vez el mismo dato registrado dos veces en el Perfil", async () => {
  const { liveEvidence } = await import("../src/application/process/meetingPresentation");
  const twice = { municipalityId: "atarfe", title: "P", status: "review", findings: [], areas: [], results: [
    { id: "m1", title: "Mediana de renta por unidad de consumo", value: "16.450", unit: "€", period: "2024", source: "INE", comparisons: [{ label: "Granada", value: 17150 }] },
    { id: "m2", title: "Mediana de la renta por unidad de consumo", value: "16.450", unit: "euros", period: "2024", source: "INE", comparisons: [{ label: "Granada", value: 17150 }, { label: "España", value: 19950 }] },
  ] } as never;
  const ids = liveEvidence(twice, "atarfe", "Atarfe", [], []).flatMap(s => s.type === "zagra-evidence" ? s.metrics.map(m => m.id) : []);
  expect(ids).toHaveLength(1);
});

it("reconoce como repetido el mismo dato con unidades equivalentes (€/persona/año y euros/persona)", async () => {
  const { shownInPanel } = await import("../src/application/process/meetingPresentation");
  const panel = [{ id: "c", title: "Renta neta media por persona", value: "11.741", unit: "€/persona/año", period: "2024", source: "INE", numeric: 11741, comparisons: [], historical: false }];
  expect(shownInPanel(panel, { id: "r", title: "Renta neta media por persona", value: "11.741", unit: "euros/persona", period: "2024", source: "INE" } as never)).toBe(true);
  expect(shownInPanel(panel, { id: "r", title: "Renta", value: "11.741", unit: "euros/persona", period: "2023", source: "INE" } as never)).toBe(false);
});
