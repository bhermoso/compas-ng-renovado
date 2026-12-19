import { describe, expect, it } from "vitest";
import { proposeAssetConnections } from "../src/application/localiza-assets/assetConnectionProposal";
import { createConnection } from "../src/application/localiza-assets/assetConnections";

describe("Propuesta de COMPÁS de conexiones de los activos", () => {
  const assets = [{ atomId: "a1", nombre: "GRUSE Padul", tematicas: ["Bienestar emocional", "Otros"] }];
  const conclusions = [{ id: "C1", text: "El malestar emocional destaca entre las preocupaciones." }, { id: "C2", text: "La morbilidad cardiovascular." }];
  const recommendations = [{ id: "R1", text: "Contrastar. Revisar los apoyos de bienestar emocional." }];
  const lines = [{ moduleId: "bem-2027-2030", title: "Bienestar emocional y salud mental" }];
  it("propone tema, conclusión, recomendación y línea, con su motivo", () => {
    const p = proposeAssetConnections(assets, conclusions, recommendations, lines);
    expect(p.map(x => `${x.target.kind}:${x.target.id}`)).toEqual(["tema:bienestar-emocional", "conclusion:C1", "recomendacion:R1", "linea:bem-2027-2030"]);
    expect(p.every(x => x.motivo.includes("«Bienestar emocional»"))).toBe(true);
  });
  it("una propuesta aceptada se registra como conexión validada con su destino", () => {
    const [first] = proposeAssetConnections(assets, conclusions, recommendations, lines).filter(x => x.target.kind === "recomendacion");
    const c = createConnection({ municipalityId: "padul", asset: first.asset, targetId: "", target: first.target, justification: first.motivo, by: "Blas", validate: true });
    expect(c.status).toBe("validada");
    expect(c.target.kind).toBe("recomendacion");
  });
});
