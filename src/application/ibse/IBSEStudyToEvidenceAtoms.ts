/**
 * Conversión de IBSEStudy → EvidenceAtom (dos niveles diferenciados)
 *
 * IBSE_FACTORES — 5 átomos, kind: "indicator"
 *   Evidencia cuantitativa primaria. Fuente directa del instrumento IBSE.
 *   Un átomo por valor: índice total + 4 dimensiones de Bericat (2014): Estatus, Situación, Persona y Poder.
 *   Son la base de cualquier análisis territorial que use datos IBSE.
 *   El MIT los utiliza como evidencia principal.
 *
 * IBSE_RESUMEN — 1 átomo, kind: "qualitative-observation"
 *   Síntesis automática derivada del procesamiento de IBSE_FACTORES.
 *   No es fuente primaria de conocimiento ni interpretación experta.
 *   Solo puede emplearse como observación contextual de apoyo.
 *   Nunca debe prevalecer sobre los datos cuantitativos cuando exista discrepancia.
 *   Toda heurística incorporada (umbrales de nivel, alertas de dispersión)
 *   es una regla del sistema, no una conclusión metodológica del instrumento IBSE.
 *
 * Contrato arquitectónico:
 *   IBSE_RESUMEN constituye una síntesis automática derivada del procesamiento
 *   de los resultados del estudio y requiere validación técnica humana antes de
 *   utilizarse como apoyo a la interpretación territorial o a la planificación.
 */

import { createEvidenceAtom, IBSE_DERIVED_TAG, type EvidenceAtom } from "../../domain/evidence";
import type { IBSEStudy } from "../../domain/ibse";
import { IBSE_PARTICIPANT_MEAN_LABEL } from "../../domain/ibse";

interface IBSEFactorDef {
  title: string;
  field: keyof Pick<
    IBSEStudy["aggregates"],
    "meanTotal" | "meanFactorVinculo" | "meanFactorSituacion" | "meanFactorControl" | "meanFactorPersona"
  >;
  description: string;
}

const IBSE_FACTOR_DEFS: IBSEFactorDef[] = [
  {
    title: "IBSE – Índice total de bienestar socioemocional",
    field: "meanTotal",
    description: "Índice total (media de los 8 ítems IBSE). Escala 0–100, mayor = mejor bienestar.",
  },
  {
    title: "IBSE – Dimensión Estatus",
    field: "meanFactorVinculo",
    description: "Estatus (Bericat, 2014): evaluación emocional de la estima y el reconocimiento que se reciben de los demás; su carencia se expresa en tristeza, depresión y soledad (ítems: deprimido, solo). Escala 0–100 de COMPÁS.",
  },
  {
    title: "IBSE – Dimensión Situación",
    field: "meanFactorSituacion",
    description: "Situación (Bericat, 2014): evaluación emocional de las condiciones generales de vida, en disfrute y felicidad (ítems: feliz, disfrutar). Escala 0–100 de COMPÁS.",
  },
  {
    title: "IBSE – Dimensión Poder",
    field: "meanFactorControl",
    description: "Poder (Bericat, 2014): evaluación emocional de los recursos para afrontar la vida social; se expresa en sentirse descansado, tranquilo y con energía (ítems: energía, tranquilo). Escala 0–100 de COMPÁS.",
  },
  {
    title: "IBSE – Dimensión Persona",
    field: "meanFactorPersona",
    description: "Persona (Bericat, 2014): evaluación emocional de uno mismo, en autoestima y optimismo (ítems: optimista, bien consigo mismo). Escala 0–100 de COMPÁS.",
  },
];

export function ibseStudyToEvidenceAtoms(study: IBSEStudy): EvidenceAtom[] {
  if (study.aggregates.nValid === 0) return [];

  const { nValid, n } = study.aggregates;
  const confidence = nValid >= 30 ? "medium" : "low";

  // IBSE_FACTORES — 5 atoms, one per factor + total index (kind: "indicator")
  const factorAtoms = IBSE_FACTOR_DEFS.map((def) => {
    const value = study.aggregates[def.field];
    return createEvidenceAtom({
      id: `ibse:${study.municipalityId}:${def.field}`,
      municipalityId: study.municipalityId,
      kind: "indicator",
      title: def.title,
      content: `${def.description} ${IBSE_PARTICIPANT_MEAN_LABEL}: ${value} (n=${nValid} registros válidos de ${n} totales). Fuente: ${study.sourceFileName}.`,
      confidence,
      provenance: {
        origin: "ibse",
        sourceLabel: study.sourceFileName,
        extractedAt: study.createdAt,
      },
      methodology: {
        description:
          "Agregado municipal calculado desde exportación REDCap. Instrumento IBSE (Bericat, 2014) adaptado para planificación local de salud.",
        limitations: study.methodologicalCautions,
        requiresHumanValidation: true,
      },
      tags: ["ibse", "indicator", def.field],
    });
  });

  // IBSE_RESUMEN — 1 atom, interpretación estructural de los factores (kind: "qualitative-observation")
  const resumenAtom = buildIBSEResumen(study, confidence);

  const atoms = [...factorAtoms, resumenAtom];
  const adjustment = study.demographicAdjustment;
  if (!adjustment) return atoms;
  const trace = adjustment.status === "blocked"
    ? `Ajuste demográfico no calculado: ${adjustment.reasons.join(" ")}`
    : `Resultado ajustado separado, pendiente de validación humana. Fuente: ${adjustment.reference.source}; universo: ${adjustment.reference.ageGroupLabel}; método: ${adjustment.method}; SHA-256 del texto importado: ${adjustment.sampleFingerprint}. Los valores principales siguen siendo observados.`;
  return atoms.map((atom) => ({
    ...atom,
    methodology: {
      ...atom.methodology!,
      limitations: [...(atom.methodology?.limitations ?? []), trace],
    },
  }));
}

// ── IBSE_RESUMEN — Síntesis automática derivada ───────────────────────────
// Nivel secundario. No es fuente primaria de evidencia.
// El MIT usa IBSE_FACTORES como evidencia principal; IBSE_RESUMEN es apoyo contextual.


function buildIBSEResumen(study: IBSEStudy, confidence: "low" | "medium"): EvidenceAtom {
  const agg = study.aggregates;

  const factores = [
    { nombre: "Estatus",   valor: agg.meanFactorVinculo   },
    { nombre: "Situación", valor: agg.meanFactorSituacion },
    { nombre: "Poder",     valor: agg.meanFactorControl   },
    { nombre: "Persona",   valor: agg.meanFactorPersona   },
  ];

  const min = factores.reduce((a, b) => (a.valor < b.valor ? a : b));
  const max = factores.reduce((a, b) => (a.valor > b.valor ? a : b));

  const partes: string[] = [
    // Header: mark as auto-generated derivative, not primary evidence
    "Síntesis automática derivada de IBSE_FACTORES. No es fuente primaria de evidencia cuantitativa.",
    // Factual description of quantitative results
    `Índice IBSE total: ${agg.meanTotal} puntos sobre 100.`,
    `Dimensión con menor puntuación: ${min.nombre} (${min.valor}/100).`,
    `Dimensión con mayor puntuación: ${max.nombre} (${max.valor}/100).`,
  ];

  partes.push(
    `Muestra: ${agg.nValid} registro(s) válido(s) de ${agg.n} totales.`,
    // Architectural contract note (verbatim from spec)
    "[Contrato arquitectónico] IBSE_RESUMEN constituye una síntesis automática derivada del " +
    "procesamiento de los resultados del estudio y requiere validación técnica humana antes de " +
    "utilizarse como apoyo a la interpretación territorial o a la planificación."
  );

  return createEvidenceAtom({
    id: `ibse:${study.municipalityId}:resumen-interpretativo`,
    municipalityId: study.municipalityId,
    kind: "qualitative-observation",
    title: "IBSE – Resumen interpretativo estructural (derivado)",
    content: partes.join(" "),
    confidence,
    provenance: {
      origin: "ibse",
      sourceLabel: study.sourceFileName,
      extractedAt: study.createdAt,
    },
    methodology: {
      description:
        "Síntesis automática derivada del procesamiento de los resultados de IBSE_FACTORES. " +
        "Identifica la dimensión de menor y la de mayor puntuación (Bericat, 2014: Estatus, Situación, Persona, Poder). " +
        "IBSE_RESUMEN no es una fuente primaria de conocimiento ni una interpretación experta. " +
        "No debe prevalecer sobre los datos cuantitativos (IBSE_FACTORES) cuando exista discrepancia. " +
        "IBSE_RESUMEN constituye una síntesis automática derivada del procesamiento de los resultados " +
        "del estudio y requiere validación técnica humana antes de utilizarse como apoyo a la " +
        "interpretación territorial o a la planificación.",
      limitations: [
        "Escala 0–100 calculada por COMPÁS desde los ítems: no es la escala de Bericat (2014), con 0 en la media de la población de referencia, ni permite aplicar sus tipos de bienestar.",
        "El cuestionario municipal usa 8 de los 10 estados emocionales del índice: faltan «triste» (Estatus) y «descansado» (Poder).",
        "La interpretación es comparativa dentro de la muestra municipal, sin referencias poblacionales externas.",
        "IBSE_RESUMEN debe emplearse solo como observación contextual de apoyo; IBSE_FACTORES constituye la fuente primaria de evidencia cuantitativa.",
        ...study.methodologicalCautions,
      ],
      requiresHumanValidation: true,
    },
    // `IBSE_DERIVED_TAG` marca esta pieza como SÍNTESIS AUTOMÁTICA DERIVADA:
    // se conserva como resumen técnico trazable, pero LT1 no la cuenta como
    // hallazgo cualitativo ni participativo (ver domain/evidence/derivedSynthesis).
    tags: ["ibse", "qualitative-observation", "ibse-resumen", IBSE_DERIVED_TAG],
  });
}
