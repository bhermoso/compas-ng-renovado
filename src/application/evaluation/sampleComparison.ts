/**
 * Comparación de las muestras de dos mediciones de un indicador
 * (CONTRACT-EVALUATION §9, CONTRACT-SAM-ANY-SAMPLE). SAM describe cada muestra
 * frente al padrón y se señalan las diferencias de composición entre ellas. No
 * decide si la comparación es válida: eso lo declara el equipo técnico.
 */
import { assessSample, describeSAM, type SampleAssessmentResult } from "../sam";
import type { MeasuredValue } from "../../domain/action-plan-catalog/IndicatorWorksheet";

export interface SampleCellDifference {
  ageBand: string;
  sex: "male" | "female";
  /** % de la semi-celda sobre las respuestas de la línea base. */
  baselinePct: number;
  /** % de la semi-celda sobre las respuestas del periodo. */
  periodPct: number;
  /** periodPct − baselinePct, en puntos. */
  diffPp: number;
}

export interface SampleComparison {
  baseline: SampleAssessmentResult;
  period: SampleAssessmentResult;
  /** Descripción de SAM de cada muestra, o el motivo por el que no se describe. */
  baselineText: string;
  periodText: string;
  /** Diferencias entre las dos muestras, de mayor a menor valor absoluto. */
  differences: SampleCellDifference[];
  /** Las dos mediciones usan el mismo universo de edad. */
  sameAgeRange: boolean;
}

function assess(municipalityId: string, v: MeasuredValue): SampleAssessmentResult {
  const sample = v.sample!;
  return assessSample({
    instrumentId: "evaluacion-indicador",
    municipalityId,
    observedCells: sample.cells,
    nObserved: sample.cells.reduce((s, c) => s + c.male + c.female, 0),
    ...(sample.ageRange ? { ageRange: sample.ageRange } : {}),
  } as Parameters<typeof assessSample>[0]);
}

const text = (r: SampleAssessmentResult) => r.status === "evaluable" ? describeSAM(r.assessment) : `No evaluable: ${r.reasons.join(" ")}`;

/** Solo si las dos mediciones llevan la composición de su muestra. */
export function compareSamples(municipalityId: string, baseline?: MeasuredValue, period?: MeasuredValue): SampleComparison | undefined {
  if (!baseline?.sample?.cells.length || !period?.sample?.cells.length) return undefined;
  const a = assess(municipalityId, baseline), b = assess(municipalityId, period);
  const share = (v: MeasuredValue) => {
    const total = v.sample!.cells.reduce((s, c) => s + c.male + c.female, 0);
    const out = new Map<string, number>();
    for (const c of v.sample!.cells) {
      out.set(`${c.ageBand}|male`, total ? c.male / total * 100 : 0);
      out.set(`${c.ageBand}|female`, total ? c.female / total * 100 : 0);
    }
    return out;
  };
  const sa = share(baseline), sb = share(period);
  const keys = [...new Set([...sa.keys(), ...sb.keys()])];
  const differences = keys.map((k) => {
    const [ageBand, sex] = k.split("|") as [string, "male" | "female"];
    const baselinePct = sa.get(k) ?? 0, periodPct = sb.get(k) ?? 0;
    return { ageBand, sex, baselinePct, periodPct, diffPp: periodPct - baselinePct };
  }).sort((x, y) => Math.abs(y.diffPp) - Math.abs(x.diffPp));
  const range = (v: MeasuredValue) => v.sample!.ageRange ? `${v.sample!.ageRange.min}-${v.sample!.ageRange.max}` : "";
  return { baseline: a, period: b, baselineText: text(a), periodText: text(b), differences, sameAgeRange: range(baseline) === range(period) };
}
