/**
 * Smoke/render tests para los componentes de captura de evaluación (Pieza 3).
 * Cubre el editor de necesidades no abordadas del Plan resultante. El editor
 * del marco de evaluación de MonitoringPanel se retiró el 29/11/2026 con el
 * componente, que no usaba ninguna vista.
 */
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { DefinitiveActionPlanPreview } from "../src/ui/components/DefinitiveActionPlanPreview";
import {
  AGING_FOUR_BLOCKS_BASE,
  createIncludedActionPlanDraft,
} from "../src/domain/action-plan-catalog/PlanPreparationDraft";

const noop = () => {};

// ── DefinitiveActionPlanPreview — unaddressedNeeds ────────────────────────

const centroDraft = createIncludedActionPlanDraft(AGING_FOUR_BLOCKS_BASE, "municipio-ensayo");

describe("DefinitiveActionPlanPreview — unaddressedNeeds editor (Pieza 3b)", () => {
  it("no muestra el editor cuando no se pasa onDraftChange", () => {
    const html = renderToStaticMarkup(
      <DefinitiveActionPlanPreview
        municipalityId="municipio-ensayo"
        modules={[AGING_FOUR_BLOCKS_BASE]}
        drafts={[centroDraft]}
      />
    );
    expect(html).not.toContain("G-PLS-7");
    expect(html).not.toContain("Necesidades no priorizadas");
  });

  it("muestra el editor cuando se pasa onDraftChange y hay un draft activo", () => {
    const html = renderToStaticMarkup(
      <DefinitiveActionPlanPreview
        municipalityId="municipio-ensayo"
        modules={[AGING_FOUR_BLOCKS_BASE]}
        drafts={[centroDraft]}
        onDraftChange={noop}
      />
    );
    expect(html).toContain("G-PLS-7");
    expect(html).toContain("Necesidades no priorizadas");
    expect(html).toContain("Ninguna necesidad quedó fuera");
    expect(html).toContain("Añadir necesidad no priorizada");
  });

  it("muestra estado 'pendiente de documentar' cuando unaddressedNeeds es undefined", () => {
    const draftWithoutNeeds = { ...centroDraft, unaddressedNeeds: undefined };
    const html = renderToStaticMarkup(
      <DefinitiveActionPlanPreview
        municipalityId="municipio-ensayo"
        modules={[AGING_FOUR_BLOCKS_BASE]}
        drafts={[draftWithoutNeeds]}
        onDraftChange={noop}
      />
    );
    expect(html).toContain("Pendiente de documentar");
  });

  it("muestra 'ninguna quedó fuera' cuando unaddressedNeeds es []", () => {
    const draftNoneLeft = { ...centroDraft, unaddressedNeeds: [] };
    const html = renderToStaticMarkup(
      <DefinitiveActionPlanPreview
        municipalityId="municipio-ensayo"
        modules={[AGING_FOUR_BLOCKS_BASE]}
        drafts={[draftNoneLeft]}
        onDraftChange={noop}
      />
    );
    expect(html).toContain("ninguna necesidad identificada quedó fuera");
  });

  it("muestra la lista cuando hay necesidades registradas", () => {
    const draftWithNeed = {
      ...centroDraft,
      unaddressedNeeds: [{
        id: "n-test",
        title: "Salud mental en jóvenes",
        justification: "Fuera del alcance de este ciclo.",
      }],
    };
    const html = renderToStaticMarkup(
      <DefinitiveActionPlanPreview
        municipalityId="municipio-ensayo"
        modules={[AGING_FOUR_BLOCKS_BASE]}
        drafts={[draftWithNeed]}
        onDraftChange={noop}
      />
    );
    expect(html).toContain("Salud mental en jóvenes");
    expect(html).toContain("Fuera del alcance de este ciclo.");
    expect(html).toContain("Eliminar");
  });

  it("no muestra el editor cuando no hay drafts activos", () => {
    const html = renderToStaticMarkup(
      <DefinitiveActionPlanPreview
        municipalityId="municipio-ensayo"
        modules={[AGING_FOUR_BLOCKS_BASE]}
        drafts={[]}
        onDraftChange={noop}
      />
    );
    expect(html).not.toContain("G-PLS-7");
  });

  it("los campos del formulario de añadir necesidad aparecen vacíos", () => {
    const html = renderToStaticMarkup(
      <DefinitiveActionPlanPreview
        municipalityId="municipio-ensayo"
        modules={[AGING_FOUR_BLOCKS_BASE]}
        drafts={[centroDraft]}
        onDraftChange={noop}
      />
    );
    // Input fields should be value=""
    // El identificador se deriva del título (F3, 28/11/2026): no se pide.
    expect(html).not.toContain("Identificador único");
    expect(html.indexOf("Título de la necesidad")).toBeGreaterThan(-1);
    // There should be empty inputs after the label
    expect(html).toContain('value=""');
  });
});
