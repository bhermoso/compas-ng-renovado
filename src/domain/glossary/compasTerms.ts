/**
 * Términos propios de COMPÁS explicados dentro de la aplicación (punto 5 del plan
 * del 15/12/2026). Cada definición resume el contrato que se cita en `source`;
 * si el contrato cambia, se cambia aquí.
 */
export type CompasTermId =
  | "informe" | "perfil" | "regla-n1" | "revision" | "perfil-vigente" | "actualizador"
  | "validacion-tecnica" | "nucleo" | "conclusiones" | "recomendaciones" | "version-institucional"
  | "activo" | "grupo-motor" | "priorizacion" | "municipio-elige" | "tabla-correspondencias"
  | "propuesta-compas" | "plan-accion" | "plan-local" | "agenda" | "actuaciones-tipo" | "evaluacion";

export interface CompasTerm {
  id: CompasTermId;
  term: string;
  definition: string;
  source: string;
}

export const COMPAS_TERMS: readonly CompasTerm[] = [
  { id: "informe", term: "Informe sobre la situación de salud",
    definition: "Documento epidemiológico de partida. El Perfil lo contextualiza sin modificarlo.",
    source: "Contrato metodológico del Perfil, Art. 7 bis A" },
  { id: "perfil", term: "Perfil de Salud Local",
    definition: "Lectura integrada de la salud del municipio: el Informe más los determinantes sociales, los estudios complementarios, los activos y la priorización ciudadana. Concluye y recomienda; no decide. Se elabora fuera de COMPÁS y se incorpora con su PDF y su paquete de resultados.",
    source: "Contrato metodológico del Perfil, Alcance y Art. 16" },
  { id: "regla-n1", term: "Regla N+1",
    definition: "El Informe solo no es un Perfil. Hace falta el Informe y, al menos, estudios complementarios, activos o priorización ciudadana.",
    source: "Contrato metodológico del Perfil, Art. 7 bis A" },
  { id: "revision", term: "Revisión del Perfil",
    definition: "Cada versión del Perfil que se incorpora o que crea el Actualizador. Las anteriores se conservan y se puede volver a ellas desde «Gestión y versiones».",
    source: "Contrato de producción y custodia del Perfil" },
  { id: "perfil-vigente", term: "Perfil vigente",
    definition: "La revisión del Perfil que está en uso. La priorización y el Plan de Acción leen solo esta revisión.",
    source: "Contrato metodológico del Perfil, I-LHPM-23" },
  { id: "actualizador", term: "Actualizador de perfiles",
    definition: "Herramienta que aplica a un Perfil cambios de modelo o de datos con reglas fijas, iguales en todos los expedientes. Crea una revisión nueva, que no está en uso hasta que el equipo técnico la valida.",
    source: "Contrato del Actualizador de perfiles" },
  { id: "validacion-tecnica", term: "Validación técnica del Perfil",
    definition: "Registro, con nombre y fecha, de que el equipo técnico asume la revisión del Perfil, con sus conclusiones y recomendaciones. Lo que no asume se corrige en una revisión nueva. Se puede retirar y restaurar con historial.",
    source: "Contrato metodológico del Perfil, Art. 16 ter" },
  { id: "nucleo", term: "Núcleo del Perfil",
    definition: "Indicadores comunes a todos los municipios: morbilidad, causas de muerte, cribados, vacunación y vigilancia que publica el Informe de salud, y renta, desigualdad y determinantes sociales de la estadística oficial. Si el Perfil recoge uno sin vincularlo a ninguna conclusión, COMPÁS lo avisa al validar; el equipo técnico lo lleva a una revisión nueva o deja constancia de que lo conserva sin conclusión.",
    source: "Contrato metodológico del Perfil, Art. 17 quater; contrato de producción y custodia, §8.6" },
  { id: "conclusiones", term: "Conclusiones del Perfil",
    definition: "Lo que el Perfil afirma a partir de la evidencia, numerado C1, C2… y precedido por una lectura de conjunto.",
    source: "Contrato metodológico del Perfil, Art. 16 quater" },
  { id: "recomendaciones", term: "Recomendaciones del Perfil",
    definition: "Lo que conviene conocer, contrastar o abordar, derivado de las conclusiones y de lo que no se sabe. Están numeradas R1, R2… No son prioridades: priorizar corresponde al Grupo Motor.",
    source: "Contrato metodológico del Perfil, Art. 8 quater" },
  { id: "version-institucional", term: "Versión institucional",
    definition: "El Perfil tal como se publica una vez validado. Omite lo que se descartó en esa revisión.",
    source: "Contrato de producción y custodia del Perfil, §7" },
  { id: "activo", term: "Activo para la salud",
    definition: "Recurso registrado en Localiza Salud cuya validación consta conforme a los criterios andaluces. Localiza Salud es la única fuente de los activos del Perfil.",
    source: "Contrato metodológico del Perfil, Art. 9" },
  { id: "grupo-motor", term: "Grupo Motor",
    definition: "Decide las prioridades del plan local de salud y adopta las líneas del Plan de Acción. Las recomendaciones del Perfil le sirven de información previa.",
    source: "Contrato metodológico del Perfil, Art. 16 bis" },
  { id: "priorizacion", term: "Priorización",
    definition: "Elección de las líneas del Plan de Acción. La hace el Grupo Motor por su cuenta o con consulta a profesionales y ciudadanía, y COMPÁS registra la modalidad.",
    source: "Contrato del catálogo del Plan de Acción, §17" },
  { id: "municipio-elige", term: "«Municipio elige»",
    definition: "Consulta ciudadana sobre líneas y objetivos del Plan de Acción, con todo el catálogo, que se recoge en REDCap. Informa al Grupo Motor; no decide.",
    source: "Contrato del catálogo del Plan de Acción, §15" },
  { id: "tabla-correspondencias", term: "Tabla de correspondencias",
    definition: "Relación entre cada recomendación del Perfil y las líneas del Plan de Acción. COMPÁS la declara para cada revisión, con el motivo escrito, y el responsable puede corregirla.",
    source: "Contrato del catálogo del Plan de Acción, §22" },
  { id: "propuesta-compas", term: "Propuesta de Plan de Acción de COMPÁS",
    definition: "Borrador del Plan que sale de la tabla de correspondencias cuando no hay decisión vigente del Grupo Motor. Al aceptarlo se crea el Plan completo, que se puede retirar. No es una priorización.",
    source: "Contrato del catálogo del Plan de Acción, §17 bis" },
  { id: "plan-accion", term: "Plan de Acción",
    definition: "Líneas estratégicas, objetivos e indicadores, con sus herramientas de medición. No incluye actuaciones.",
    source: "Contrato del catálogo del Plan de Acción, §8" },
  { id: "plan-local", term: "Plan Local de Salud",
    definition: "Documento oficial con el que el municipio formaliza qué va a abordar, cómo y cómo sabrá si mejora. Reúne la síntesis del Perfil y el Plan de Acción con su cuadro de mando integral.",
    source: "Contrato del documento del Plan Local de Salud" },
  { id: "agenda", term: "Agenda anual",
    definition: "Actuaciones de un año, con su responsable, su plazo y sus recursos. Es un instrumento aparte del Plan de Acción.",
    source: "Contrato de agenda y actuaciones" },
  { id: "actuaciones-tipo", term: "Actuaciones-tipo",
    definition: "Catálogo de actuaciones de referencia para componer la agenda, ordenado por entorno y área temática. Consultarlas no las incorpora al Plan.",
    source: "Contrato de plantillas de actuación, §3 quater" },
  { id: "evaluacion", term: "Evaluación",
    definition: "Compara el valor de cada indicador con su punto de partida (la línea base de su ficha), con el marco de evaluación del Plan validado.",
    source: "Contrato de evaluación" },
];

export const compasTerm = (id: CompasTermId): CompasTerm => {
  const found = COMPAS_TERMS.find(t => t.id === id);
  if (!found) throw new Error(`Término de COMPÁS desconocido: ${id}`);
  return found;
};
