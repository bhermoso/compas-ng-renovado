import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { parseDecimal, rowToValue } from "../src/application/evaluation/measuredValueText";
import { MeasuredValuesEditor } from "../src/ui/components/MeasuredValuesEditor";
import { IndicatorWorksheetEditor } from "../src/ui/components/IndicatorWorksheetEditor";

const row = { series: "", value: "", period: "2026", source: "Fuente", n: "", low: "", high: "", sample: "", ageRange: "" };

describe("Valores por serie de la ficha", () => {
  it("lee decimales con coma o punto y rechaza lo que no es número", () => {
    expect(parseDecimal("61,04")).toBe(61.04);
    expect(parseDecimal("61.04")).toBe(61.04);
    expect(parseDecimal("-1,5")).toBe(-1.5);
    expect(parseDecimal("")).toBeUndefined();
    expect(parseDecimal("61,0 puntos")).toBeUndefined();
  });

  it("una fila sin valor numérico, con tamaño no entero o con intervalo invertido no se guarda", () => {
    expect(rowToValue({ ...row, value: "61,04" })).toEqual({ series: "Total", value: 61.04, period: "2026", source: "Fuente" });
    expect(rowToValue({ ...row, value: "" })).toBeUndefined();
    expect(rowToValue({ ...row, value: "5", n: "66,6" })).toBeUndefined();
    expect(rowToValue({ ...row, value: "5", low: "6", high: "4" })).toBeUndefined();
    expect(rowToValue({ ...row, series: "Menores de 16", value: "67,6", n: "145", low: "65", high: "70,2" }))
      .toEqual({ series: "Menores de 16", value: 67.6, period: "2026", source: "Fuente", n: 145, interval: { low: 65, high: 70.2 } });
  });

  it("muestra los valores con coma decimal y dice cuando no hay ninguno", () => {
    expect(renderToStaticMarkup(<MeasuredValuesEditor title="Línea base" onChange={() => undefined} />)).toContain("Sin valores anotados.");
    const html = renderToStaticMarkup(<MeasuredValuesEditor title="Meta" periodLabel="Horizonte" onChange={() => undefined}
      values={[{ series: "16 o más años", value: 64.5, period: "2030", source: "Acuerdo" }]} />);
    expect(html).toContain('value="64,5"');
    expect(html).toContain("Horizonte");
  });

  it("la ficha cerrada no muestra el editor; sus valores solo se cargan al abrirla", () => {
    const html = renderToStaticMarkup(<IndicatorWorksheetEditor reviewNotice="x" onChange={() => undefined}
      context={{ municipalityId: "m", moduleId: "bem", moduleVersion: "1", line: "L", generalObjective: "OG", objective: "OE", indicatorCode: "BEM-I1.1", indicator: "I", unit: "Puntos", source: "S" }} />);
    expect(html).toContain("Ficha del indicador · BEM-I1.1");
    expect(html).not.toContain("Valores para la evaluación");
  });
});
