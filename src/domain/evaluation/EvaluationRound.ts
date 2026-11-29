/**
 * Evaluación del Plan Local de Salud (CONTRACT-EVALUATION v1.0).
 *
 * Una ronda por momento de evaluación, con su fecha de corte. Evalúa objetivos a
 * través de sus indicadores; no evalúa actuaciones ni reparte el cambio entre
 * ellas (I-EVAL-1). El estado de cada indicador lo elige una persona (I-EVAL-3).
 */

export type EvaluationMoment = "intermediate" | "final";

export const EVALUATION_MOMENT_LABELS: Record<EvaluationMoment, string> = {
  intermediate: "Evaluación intermedia",
  final: "Evaluación final",
};

/** Estados del §3. «No evaluable»: sin tiempo cero, sin dato cerrado o sin comparabilidad. */
export type IndicatorEvaluationStatus = "target-reached" | "progress" | "no-change" | "setback" | "not-evaluable";

export const INDICATOR_EVALUATION_STATUS_LABELS: Record<IndicatorEvaluationStatus, string> = {
  "target-reached": "Meta alcanzada",
  progress: "Avance hacia la meta",
  "no-change": "Sin cambio apreciable",
  setback: "Retroceso",
  "not-evaluable": "No evaluable",
};

/** Resultado: objetivo específico. Impacto: objetivo general o estratégico (§2.3). */
export type IndicatorLevel = "result" | "impact";

export interface IndicatorAssessment {
  /** Clave de la ficha del indicador (`worksheetKey`). La evaluación lee la ficha; no la copia. */
  worksheetKey: string;
  indicatorCode: string;
  objectiveCode: string;
  level: IndicatorLevel;
  /**
   * Declaración humana: coinciden definición, instrumento, población y método de
   * cálculo en la línea base y en el periodo. `undefined` mientras no se declare.
   */
  comparable?: boolean;
  notComparableReason?: string;
  status?: IndicatorEvaluationStatus;
  statusBy?: string;
  statusAt?: string;
  note?: string;
}

/** Lectura en prosa de un objetivo (§4). No es una media ni un recuento. */
export interface ObjectiveReading {
  objectiveCode: string;
  dataShows: string;
  interpretation: string;
  cannotSay: string;
}

/** Respuesta a una pregunta del marco de evaluación del Plan (§4). */
export interface EvaluationQuestionAnswer {
  /** Texto literal de la pregunta en el marco del Plan validado. */
  question: string;
  /** Objetivos cuyos indicadores responden a la pregunta. */
  objectiveCodes: string[];
  /** Se contesta siempre, aunque sea para decir que no hay datos suficientes. */
  answer: string;
}

/**
 * Conclusión o recomendación para el ciclo siguiente (§6). La redacta el equipo
 * técnico y entra en el menú sin elegir: solo las elegidas van al informe.
 */
export interface EvaluationProposal {
  id: string;
  kind: "conclusion" | "recommendation";
  text: string;
  choice?: { decision: "chosen" | "discarded"; by: string; at: string };
}

export interface EvaluationRound {
  id: string;
  municipalityId: string;
  moment: EvaluationMoment;
  /** Rótulo del momento: «Evaluación intermedia 2028». */
  label: string;
  /** Fecha de corte (AAAA-MM-DD): solo entran las consolidaciones cerradas hasta ella. */
  cutoffDate: string;
  responsible: string;
  /** Versión validada del Plan de Acción que se evalúa (`PlanDocument.generatedAt`). */
  planGeneratedAt: string;
  status: "draft" | "validated";
  validatedBy?: string;
  validatedAt?: string;
  assessments: IndicatorAssessment[];
  objectiveReadings: ObjectiveReading[];
  questionAnswers?: EvaluationQuestionAnswer[];
  proposals?: EvaluationProposal[];
  createdAt: string;
  updatedAt: string;
}
