import { useState } from "react";
import type { MeasuredValue } from "../../domain/action-plan-catalog/IndicatorWorksheet";
import { measuredValueToText, rowToValue, type MeasuredValueText } from "../../application/evaluation/measuredValueText";

function Row({ value, periodLabel, onCommit, onRemove }: {
  value: MeasuredValue; periodLabel: string; onCommit: (v: MeasuredValue) => void; onRemove: () => void;
}) {
  const [row, setRow] = useState<MeasuredValueText>(measuredValueToText(value));
  const parsed = rowToValue(row);
  const set = (key: keyof MeasuredValueText) => (event: React.ChangeEvent<HTMLInputElement>) => setRow({ ...row, [key]: event.target.value });
  const commit = () => { if (parsed) onCommit(parsed); };
  return <tr>
    <td><input aria-label="Serie" value={row.series} onChange={set("series")} onBlur={commit} /></td>
    <td><input aria-label="Valor" inputMode="decimal" value={row.value} aria-invalid={row.value.trim() !== "" && parsed === undefined} onChange={set("value")} onBlur={commit} /></td>
    <td><input aria-label={periodLabel} value={row.period} onChange={set("period")} onBlur={commit} /></td>
    <td><input aria-label="Fuente" value={row.source} onChange={set("source")} onBlur={commit} /></td>
    <td><input aria-label="Tamaño (n)" inputMode="numeric" value={row.n} onChange={set("n")} onBlur={commit} /></td>
    <td><input aria-label="Intervalo: límite inferior" inputMode="decimal" value={row.low} onChange={set("low")} onBlur={commit} />
      {" – "}
      <input aria-label="Intervalo: límite superior" inputMode="decimal" value={row.high} onChange={set("high")} onBlur={commit} /></td>
    <td><button type="button" onClick={onRemove}>Quitar</button></td>
  </tr>;
}

/**
 * Valores por serie de la ficha (CONTRACT-EVALUATION §3): línea base, meta o
 * valor de una consolidación. Los anota una persona desde la fuente; COMPÁS no
 * los deduce del texto. Una fila con valor no numérico no se guarda.
 */
export function MeasuredValuesEditor({ title, values = [], periodLabel = "Periodo", onChange }: {
  title: string;
  values?: readonly MeasuredValue[];
  periodLabel?: string;
  onChange: (values: MeasuredValue[]) => void;
}) {
  const [pending, setPending] = useState(0);
  return <div className="measured-values">
    <p className="measured-values__title"><strong>{title}</strong></p>
    {values.length + pending === 0
      ? <p className="panel-note">Sin valores anotados.</p>
      : <table className="measured-values__table">
        <thead><tr><th>Serie</th><th>Valor</th><th>{periodLabel}</th><th>Fuente</th><th>Tamaño (n)</th><th>Intervalo de la fuente</th><th /></tr></thead>
        <tbody>
          {values.map((v, i) => <Row key={`${i}-${v.series}`} value={v} periodLabel={periodLabel}
            onCommit={(next) => onChange(values.map((old, j) => j === i ? next : old))}
            onRemove={() => onChange(values.filter((_, j) => j !== i))} />)}
          {Array.from({ length: pending }, (_, k) => <Row key={`new-${values.length + k}`} periodLabel={periodLabel}
            value={{ series: values.length + k === 0 ? "Total" : "", value: NaN, period: "", source: "" }}
            onCommit={(next) => { setPending(p => p - 1); onChange([...values, next]); }}
            onRemove={() => setPending(p => p - 1)} />)}
        </tbody>
      </table>}
    <button type="button" onClick={() => setPending(p => p + 1)}>Añadir serie</button>
  </div>;
}
