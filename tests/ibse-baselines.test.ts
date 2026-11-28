import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { computeIBSEBaselines } from "../src/application/ibse/ibseBaselines";

// El fixture es sintético (scripts/synthesise-ibse-fixture.py): conserva, dentro de
// cada estrato de validez × menores de 16 / 16 o más × sexo, los recuentos y la
// distribución de cada ítem. Por eso reproduce exactamente las líneas de base que
// se guardaron en Atarfe el 28/11/2026 para BEM-I1.1, I1.2 (sexo), I1.3 e I2.1.
// Las medias por grupo de edad no se conservan y no se comprueban aquí.
const csv = readFileSync("fixtures/ibse-atarfe.csv", "utf8");

describe("Líneas de base del Monitor IBSE en dos series", () => {
  const result = computeIBSEBaselines(csv, { surveyYear: 2026 })!;
  const [plus16, under16] = result.series;

  it("separa 16 o más años y menores de 16, sin registros fuera de ambas", () => {
    expect(result.series.map(s => s.key)).toEqual(["plus16", "under16"]);
    expect(plus16.label).toBe("16 o más años");
    expect(under16.label).toBe("Menores de 16 (13–15 años)");
    expect([plus16.n, under16.n]).toEqual([666, 145]);
    expect(result.withoutAge).toBe(0);
  });

  it("índice total medio de cada serie (BEM-I1.1)", () => {
    expect(plus16.meanTotal.toFixed(1)).toBe("61.0");
    expect(under16.meanTotal.toFixed(1)).toBe("67.6");
  });

  it("diferencia entre mujeres y hombres, sobre valores sin redondear (BEM-I1.2)", () => {
    expect([plus16.sex.women.n, plus16.sex.men.n]).toEqual([444, 222]);
    expect([plus16.sex.women.mean.toFixed(1), plus16.sex.men.mean.toFixed(1), plus16.sex.gap.toFixed(1)]).toEqual(["60.3", "62.5", "2.1"]);
    expect([under16.sex.women.n, under16.sex.men.n]).toEqual([73, 72]);
    expect([under16.sex.women.mean.toFixed(1), under16.sex.men.mean.toFixed(1), under16.sex.gap.toFixed(1)]).toEqual(["65.2", "69.9", "4.7"]);
  });

  it("grupos de edad: cuatro en 16 o más, uno en menores de 16 y sin diferencia por edad", () => {
    expect(plus16.ageGroups.map(g => g.label)).toEqual(["16–24", "25–44", "45–64", "65 o más"]);
    expect(plus16.ageGroups.reduce((s, g) => s + g.n, 0)).toBe(666);
    expect(plus16.ageGap!.gap).toBeCloseTo(plus16.ageGap!.high.mean - plus16.ageGap!.low.mean, 10);
    expect(under16.ageGroups).toHaveLength(1);
    expect(under16.ageGap).toBeUndefined();
  });

  it("tranquilidad buena parte del tiempo o casi siempre (BEM-I1.3)", () => {
    expect([plus16.calm.count, plus16.calm.n, plus16.calm.percent.toFixed(1)]).toEqual([322, 666, "48.3"]);
    expect([under16.calm.count, under16.calm.n, under16.calm.percent.toFixed(1)]).toEqual([78, 145, "53.8"]);
  });

  it("soledad buena parte del tiempo o casi siempre, por sexo (BEM-I2.1)", () => {
    expect([plus16.lonely.count, plus16.lonely.percent.toFixed(1)]).toEqual([125, "18.8"]);
    expect([plus16.lonely.men.count, plus16.lonely.men.n, plus16.lonely.women.count, plus16.lonely.women.n]).toEqual([40, 222, 85, 444]);
    expect([under16.lonely.count, under16.lonely.percent.toFixed(1)]).toEqual([24, "16.6"]);
    expect([under16.lonely.men.count, under16.lonely.men.n, under16.lonely.women.count, under16.lonely.women.n]).toEqual([17, 72, 7, 73]);
  });

  it("sin ítems no hay líneas de base", () => {
    const header = "record_id,sexo,edad,ibse_total,monitor_ibse_complete";
    expect(computeIBSEBaselines(`${header}\n1,1,30,70,2`)).toBeUndefined();
  });
});
