import type { ActivityType, AgendaSetting } from "./AgendaActuation";

/**
 * Actuación-tipo: plantilla reutilizable de actuación. Contrato: CONTRACT-ACTUATION-TEMPLATES.
 * Solo recoge lo descriptivo y transferible entre municipios. No lleva fechas, responsables,
 * participantes ni resultados: esos son del municipio y se rellenan al adaptar.
 */
/** «epvsa»: medida literal de un programa de la EPVSA, verificada contra su PDF (13/12/2026). */
/** «estrategico»: acción literal de otro instrumento estratégico (ESA, ESCA, PESMA-A, planes…), verificada contra su PDF. */
/** «recurso-sanitario»: recurso sanitario de orientación comunitaria con ficha de Localiza Salud en el municipio (14/12/2026). */
export type ActuationTemplateOrigin = "historico" | "propia" | "epvsa" | "estrategico" | "recurso-sanitario";

export interface ActuationTemplate {
  id: string;
  origin: ActuationTemplateOrigin;
  name: string;
  /** Rótulo de procedencia visible. En las propias, el municipio de origen. */
  sourceLabel: string;
  code?: string;
  program?: string;
  description?: string;
  activityType?: ActivityType;
  mainTopic?: string;
  collective?: string;
  lifeStage?: string;
  ageGroups?: string;
  /** Sugerencia de entorno. No se aplica sola: lo decide una persona. */
  suggestedSetting?: AgendaSetting;
  /** Población a la que se dirige, tal como la describe la fuente. */
  population?: string;
  /** Marco estratégico de la plantilla cuando no es la EPVSA (ESA 2030, ESCA, PESMA-A…). Sin él, la línea es de la EPVSA. */
  framework?: string;
  /** Línea y objetivo del marco que la fuente atribuye a la actuación (EPVSA, o el marco indicado). En las heredadas, no verificados. */
  epvsaLine?: string;
  epvsaObjective?: string;
  /** Indicador que la fuente atribuía. Solo referencia visible: no se copia a la actuación. */
  indicator?: string;
  resources?: string;
  professionals?: string;
  frequency?: string;
  /** Base de evidencia citada por la fuente. Solo se muestra; no se copia a la actuación. */
  evidenceBase?: string;
  createdAt?: string;
  updatedAt?: string;
}

/** Referencia que guarda una actuación creada desde una plantilla. La plantilla no se modifica al adaptar. */
export interface ActuationTemplateRef {
  id: string;
  origin: ActuationTemplateOrigin;
  name: string;
}
