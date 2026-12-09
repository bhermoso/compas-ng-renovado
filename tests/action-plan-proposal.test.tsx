import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { readProcessPresentationPackage } from "../src/domain/process/ProcessPresentationPackage";
import type { ExternalHealthProfile } from "../src/domain/health-profile/ExternalHealthProfile";
import { ActionPlanProposalPanel } from "../src/ui/components/ActionPlanProposalPanel";

const entry = {
  moduleId: "env-2027-2030",
  moduleVersion: "literal-1.0",
  objectiveCode: "ENV-L-OE3.1",
  status: "propuesto",
  reason: "Aprovechar la oferta municipal, tras revisar la accesibilidad.",
};

const deck = {
  schema: "compas-process-presentation/v1",
  municipalityId: "otro-municipio",
  profileTitle: "Perfil — revisión de trabajo",
  pages: [{ kind: "notes", title: "Preparación", source: "Perfil", entries: [{ heading: "Inicio", text: "Revisar el catálogo" }] }],
};

function render(entries: unknown[], profileId = "perfil-vigente") {
  const presentation = readProcessPresentationPackage(JSON.stringify({ ...deck, actionPlanProposal: entries }));
  return renderToStaticMarkup(<ActionPlanProposalPanel
    presentation={{ ...presentation, profileId: "perfil-vigente" }}
    profile={{ id: profileId } as ExternalHealthProfile}
    onOpenProcess={() => undefined}
  />);
}

describe("propuesta deliberativa del Plan de Acción", () => {
  it("admite las presentaciones anteriores y conserva solo los campos previstos", () => {
    expect(readProcessPresentationPackage(JSON.stringify(deck))).toEqual(deck);
    const proposal = { ...deck, actionPlanProposal: [{ ...entry, adopted: true }] };
    expect(readProcessPresentationPackage(JSON.stringify(proposal)).actionPlanProposal).toEqual([entry]);
    expect(() => render([entry, entry])).toThrow();
  });

  it("muestra los literales del catálogo y la justificación municipal", () => {
    const html = render([entry]);
    expect(html).toContain("Mejorar la autonomía personal y el autocuidado");
    expect(html).toContain("Incrementar la práctica de ejercicio físico en personas mayores de 55 años");
    expect(html).toContain(entry.reason);
  });

  it("marca los cambios de Perfil u objetivo sin mostrar la candidatura como actual", () => {
    expect(render([entry], "perfil-nuevo")).toContain("vinculada a otro Perfil");
    expect(render([{ ...entry, moduleVersion: "anterior" }])).toContain("ya no coincide");
    expect(render([{ ...entry, objectiveCode: "retirado" }])).not.toContain(entry.reason);
  });
});
