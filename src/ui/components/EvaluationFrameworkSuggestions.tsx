import type { PLSEvaluationFramework } from "../../domain/health-plan";

const QUESTIONS = [
  "¿Qué objetivos de la línea muestran avances respecto al punto de partida?",
  "¿Qué indicadores se mantienen, cuáles mejoran y cuáles empeoran?",
  "¿A qué grupos de población han llegado las actuaciones?",
  "¿Qué diferencias se observan por edad, sexo o zona, cuando los datos permiten distinguirlas?",
  "¿Qué barreras han limitado el acceso o la participación?",
  "¿Qué factores del contexto ayudan a interpretar los cambios observados?",
  "¿Qué lagunas de información limitan la evaluación?",
  "¿Qué conviene mantener, ajustar o revisar para el siguiente periodo?",
];

const MOMENTS = [
  "Antes de iniciar la implantación",
  "Al cierre del primer trimestre de implantación",
  "A los seis meses de implantación",
  "Al cierre de cada año del Plan",
  "Evaluación intermedia",
  "Evaluación final",
  "En la siguiente actualización de la fuente oficial del indicador",
  "Tras un periodo de seguimiento acordado al cierre del Plan",
];

const RESPONSIBLES = [
  "Coordinación del Grupo Motor",
  "Equipo técnico municipal de salud",
  "Responsable municipal de la línea",
  "Equipo de Atención Primaria de referencia",
  "Profesional de referencia de la Red Local de Acción en Salud",
  "Comisión de seguimiento y evaluación del Plan Local de Salud",
  "Servicios Sociales Comunitarios",
  "Equipo mixto del Ayuntamiento y el centro de salud",
];

const BASELINES = [
  "Usar el último valor municipal comparable anterior a la implantación y anotar su fuente y periodo en la ficha de cada indicador.",
  "Realizar una primera medición antes de iniciar las actuaciones y guardarla en la ficha del indicador.",
  "Revisar el Perfil de Salud Local y trasladar a la ficha solo los valores comparables con el indicador acordado.",
  "Cotejar los registros municipales del periodo anterior con el equipo responsable del dato.",
  "Usar la primera edición comparable del instrumento de encuesta y conservar su ficha técnica.",
  "Acordar con Atención Primaria el periodo y la definición de la medida de partida.",
  "Documentar las series que carecen de línea base y acordar cuándo se obtendrá la primera medición.",
  "Comprobar que la población, la definición y la unidad de medida coinciden entre el dato de partida y el seguimiento.",
];

function SuggestionSelect({label, options, selected, onAdd}: {
  label: string;
  options: string[];
  selected: string[];
  onAdd: (value: string) => void;
}) {
  const available = [...new Set(options)].filter(option => !selected.some(value => value.trim() === option));
  return (
    <label>{label}
      <select value="" disabled={!available.length} onChange={event => {
        if (available.includes(event.target.value)) onAdd(event.target.value);
      }}>
        <option value="">{available.length ? "Elige una opción para añadir" : "Todas las opciones están añadidas"}</option>
        {available.map(option => <option key={option} value={option}>{option}</option>)}
      </select>
    </label>
  );
}

export function EvaluationFrameworkSuggestions({framework, questions, baselineNotes, onAdd}: {
  framework?: PLSEvaluationFramework;
  questions: string[];
  baselineNotes: string[];
  onAdd: (patch: Partial<PLSEvaluationFramework>) => void;
}) {
  const selectedQuestions = framework?.evaluationQuestions ?? [];
  const selectedMoments = framework?.evaluationMoments ?? [];
  const responsible = framework?.evaluationResponsible ?? "";
  const baselineNote = framework?.baselineNote ?? "";
  return (
    <details>
      <summary>Elegir propuestas de Compás</summary>
      <p className="panel-note">Cada selección se añade al campo correspondiente. Puedes elegir varias opciones y ajustar lo incorporado en el borrador.</p>
      <SuggestionSelect label="Añadir pregunta de evaluación" options={[...questions, ...QUESTIONS]}
        selected={selectedQuestions} onAdd={value => onAdd({evaluationQuestions: [...selectedQuestions, value]})}/>
      <SuggestionSelect label="Añadir momento de medición" options={MOMENTS}
        selected={selectedMoments} onAdd={value => onAdd({evaluationMoments: [...selectedMoments, value]})}/>
      <SuggestionSelect label="Añadir responsable de evaluación" options={RESPONSIBLES}
        selected={responsible.split(" · ")} onAdd={value => onAdd({evaluationResponsible: [responsible, value].filter(Boolean).join(" · ")})}/>
      <SuggestionSelect label="Añadir nota sobre línea base" options={[...baselineNotes, ...BASELINES]}
        selected={baselineNote.split(/\r?\n/)} onAdd={value => onAdd({baselineNote: [baselineNote, value].filter(Boolean).join("\n")})}/>
    </details>
  );
}
