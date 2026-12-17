/** Identificación institucional común de COMPÁS, sin limitar el repertorio de otros marcos. */
export const CORE_STRATEGIC_FRAMEWORKS = [
  "Estrategia de Salud Comunitaria de Andalucía (ESCA)",
  "Estrategia de Promoción de una Vida Saludable en Andalucía (EPVSA)",
  "Red Local de Acción en Salud (RELAS)",
] as const;

export const STRATEGIC_IDENTITY_LABEL = `Marco estratégico · ${CORE_STRATEGIC_FRAMEWORKS.join(" · ")}`;
export const COMPAS_PURPOSE = "Herramienta para la planificación local en salud";
