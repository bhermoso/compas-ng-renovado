/**
 * Repertorio estratégico de COMPÁS.
 *
 * Objetivos e indicadores de las estrategias y planes de referencia, con su texto
 * literal y su referencia exacta. Es la base del catálogo del Plan de Acción: sus
 * objetivos reproducen literalmente una entrada de este repertorio y no se
 * reescriben (decisión del responsable del 30/11/2026; CONTRACT-ACTION-PLAN-CATALOG
 * §14).
 *
 * `verified` dice con qué se ha cotejado el texto: «pdf», con el texto extraído del
 * PDF que conserva COMPÁS (docs/source-material/strategic-frameworks/texto/); una
 * prueba comprueba que cada entrada aparece tal cual; «pdf-visual», con la página
 * del PDF inspeccionada visualmente cuando su fuente tipográfica impide extraer
 * algún carácter. «web», con la versión pública
 * del documento, pendiente de cotejo cuando su PDF se incorpore a COMPÁS.
 */

export type RepertoireEntryKind =
  | "objetivo-estrategico"
  | "objetivo-general"
  | "objetivo-especifico"
  | "objetivo-programa"
  | "linea-accion"
  | "linea-estrategica"
  | "indicador";

export interface RepertoireEntry {
  /** Identificador estable: documento y referencia. */
  id: string;
  /** Identificador del documento en SUPPORT_DOCUMENTS. */
  document: string;
  /** Referencia exacta en el documento (línea, objetivo, programa, indicador). */
  reference: string;
  kind: RepertoireEntryKind;
  /** Texto literal, sin comillas ni punto final añadidos. */
  text: string;
  verified: "pdf" | "pdf-visual" | "web";
}

const e = (id: string, document: string, reference: string, kind: RepertoireEntryKind, text: string, verified: "pdf" | "pdf-visual" | "web" = "pdf"): RepertoireEntry =>
  ({ id, document, reference, kind, text, verified });

export const STRATEGIC_REPERTOIRE: readonly RepertoireEntry[] = Object.freeze([
  // Hábitos saludables · objetivos e indicadores de alimentación, actividad física y sueño.
  e("plan-infancia-andalucia:L1.HVS.OE1", "plan-infancia-andalucia", "Línea de actuación 1, área Promoción de salud / Hábitos de Vida Saludable (HVS), objetivo específico 1, p. 66", "objetivo-especifico", "Promocionar HVS en el ámbito comunitario"),
  e("plan-infancia-andalucia:A2.L1.HVS.comunitario.I3", "plan-infancia-andalucia", "Anexo 2, sistema de indicadores, línea de actuación 1, HVS, ámbito comunitario, indicador 3, p. 103", "indicador", "Incremento de población infantil y adolescente beneficiada de acciones de promoción de hábitos de vida saludable llevadas a cabo en el marco del programa RELAS"),
  e("epvsa:LE1", "epvsa", "LE 1, p. 86", "linea-estrategica", "Promoción de hábitos de vida saludable mediante intervenciones en políticas y entornos y dinamización de activos comunitarios para la salud"),
  e("epvsa:OE1.1", "epvsa", "LE 1, OE 1.1, p. 86", "objetivo-estrategico", "Incrementar los niveles de lactancia materna y el consumo de alimentos saludables en detrimento de los no saludables"),
  e("epvsa:OE1.2", "epvsa", "LE 1, OE 1.2, p. 86", "objetivo-estrategico", "Aumentar los niveles de actividad física y disminuir los hábitos sedentarios"),
  e("epvsa:OE1.3", "epvsa", "LE 1, OE 1.3, p. 86", "objetivo-estrategico", "Incrementar las horas y la calidad del sueño en la población"),
  e("epvsa-p04:O4", "epvsa-p04", "P04, objetivo del programa 4, p. 1 (p. 120 de la EPVSA)", "objetivo-programa", "Generar un sistema de información y monitoreo que permita el registro, la catalogación, el mapeo y la posterior utilización de los activos para la salud, a nivel comunitario y en el trabajo clínico asistencial de la consulta en los centros sanitarios"),
  e("epvsa-p01:O4", "epvsa-p01", "P01, objetivo del programa 4, p. 1", "objetivo-programa", "Facilitar el desarrollo de hábitos saludables en la población, mediante el uso de instalaciones deportivas, otros equipamientos municipales y espacios públicos al aire libre, tanto en zonas urbanas como en el medio natural"),
  e("epvsa-p01:O5", "epvsa-p01", "P01, objetivo del programa 5, p. 1", "objetivo-programa", "Fomentar el consumo de productos primarios y aquellos mínimamente transformados, incentivando su venta en mercados locales o comercios minoristas"),
  e("epvsa-p01:A17", "epvsa-p01", "P01, acción 17, p. 3", "linea-accion", "Potenciación del uso de las instalaciones deportivas y otros equipamientos municipales para fomentar la actividad física, con énfasis en hacer la oferta deportiva atractiva para las mujeres adolescentes para disminuir la brecha de género existente"),
  e("epvsa-p03:A5", "epvsa-p03", "P03, acción 5, p. 2", "linea-accion", "Aumento de abordajes psicosociales en los centros sanitarios para la promoción de la salud mental, haciendo énfasis en los hábitos de sueño saludable, salud emocional y uso positivo de TRIC, y en las recomendaciones de activos comunitarios para un disfrute saludable del tiempo libre"),
  e("en-plan-bien:LE2", "en-plan-bien", "Línea estratégica 2, p. 43", "linea-estrategica", "Generar un ecosistema social promotor de una alimentación saludable"),
  e("en-plan-bien:LE3", "en-plan-bien", "Línea estratégica 3, p. 43", "linea-estrategica", "Generar un ecosistema social promotor del bienestar emocional y el descanso adecuado"),
  e("epvsa-indicadores:I1.1.3", "epvsa-indicadores", "Indicador 1.1.3, p. 5", "indicador", "Porcentaje de menores con buena adherencia a la dieta mediterránea"),
  e("epvsa-indicadores:I1.1.5", "epvsa-indicadores", "Indicador 1.1.5, p. 6", "indicador", "Porcentaje de personas adultas con buena adherencia a la dieta mediterránea"),
  e("epvsa-seguimiento:I1.2.1", "epvsa-seguimiento", "Indicador 1.2.1, pp. 14–16", "indicador", "Porcentaje de población infantil que realiza entrenamiento deportivo o físico varias veces por semana en su tiempo libre"),
  e("epvsa-seguimiento:I1.2.2", "epvsa-seguimiento", "Indicador 1.2.2, pp. 16–17", "indicador", "Porcentaje de personas adultas que realizan entrenamiento físico varias veces a la semana en su tiempo libre"),
  e("epvsa-indicadores:I1.3.1", "epvsa-indicadores", "Indicador 1.3.1, p. 7", "indicador", "Porcentaje de población infantil que duerme las horas de sueño recomendadas"),
  e("epvsa-indicadores:I1.3.3", "epvsa-indicadores", "Indicador 1.3.3, p. 8", "indicador", "Porcentaje de población adulta que descansa lo suficiente"),

  // ── PESMA-A 2026–2029 ─────────────────────────────────────────────────────
  e("pesma-a:OE01", "pesma-a", "Línea 1, OE01", "objetivo-estrategico", "Aumentar el bienestar emocional de la población andaluza"),
  e("pesma-a:OE02", "pesma-a", "Línea 1, OE02", "objetivo-estrategico", "Mejorar la detección y atención precoz de las personas con problemas de adicciones y/o salud mental"),
  e("pesma-a:OE04", "pesma-a", "Línea 1, OE04", "objetivo-estrategico", "Disminuir las conductas suicidas y su impacto social"),
  e("pesma-a:OE05", "pesma-a", "Línea 2, OE05", "objetivo-estrategico", "Fomentar un modelo comunitario y mejorar la coordinación Salud Mental, Adicciones y Atención Primaria (proceso asistencial de ansiedad, depresión y somatizaciones)"),
  e("pesma-a:OE10", "pesma-a", "Línea 5, OE10", "objetivo-estrategico", "Mejorar la inclusión social de las personas con problemas de salud mental y/o adicciones en colaboración con el tejido asociativo, mediante la reducción del estigma y la discriminación y fomentando la participación social"),
  e("pesma-a:OE1.I1", "pesma-a", "OE1, indicador 1", "indicador", "Índice Bienestar Emocional de la población Infantil (KIDSCREEN). Población de 8 a 16 años"),
  e("pesma-a:OE1.I2", "pesma-a", "OE1, indicador 2", "indicador", "Índice de Bienestar Emocional (IBSE). Población > 16 años"),
  e("pesma-a:OE4.I1", "pesma-a", "OE4, indicador 1", "indicador", "Tasa de suicidios por 100.000 habitantes"),
  e("pesma-a:OE10.I2", "pesma-a", "OE10, indicador 2", "indicador", "Porcentaje de personas andaluzas con una percepción negativa de las personas con problemas de adicciones"),
  e("pesma-a:P.01.01.O", "pesma-a", "Programa P.01.01, objetivo", "objetivo-programa", "Planificar y coordinar todas las actuaciones que en materia de prevención de adicciones se desarrollen a nivel local"),
  e("pesma-a:P.01.01.I1", "pesma-a", "Programa P.01.01, indicador 1", "indicador", "Porcentaje de municipios adheridos al Programa con respecto al total de municipios de Andalucía"),
  e("pesma-a:P.01.01.I2", "pesma-a", "Programa P.01.01, indicador 2", "indicador", "Porcentaje de población beneficiaria de acciones preventivas en el marco del Programa con respecto al total de la población de Andalucía"),
  e("pesma-a:P.01.02.O2", "pesma-a", "Programa P.01.02, objetivo 2", "objetivo-programa", "Potenciar entre el profesorado, equipos directivos, equipos de orientación e inspección educativa la formación específica en alfabetización e indicadores en bienestar emocional y en salud mental que contribuya a la detección temprana de casos y a crear un ambiente escolar positivo y seguro, con especial atención a la figura del coordinador del bienestar y protección de la infancia y la adolescencia en los centros docentes"),
  e("pesma-a:P.01.02.O6", "pesma-a", "Programa P.01.02, objetivo 6", "objetivo-programa", "Difundir actuaciones para sensibilizar y prevenir sobre el abuso y el mal uso de las TIC en la infancia y adolescencia y las conductas adictivas con y sin sustancias"),
  e("pesma-a:P.01.02.O8", "pesma-a", "Programa P.01.02, objetivo 8", "objetivo-programa", "Impulsar acciones dirigidas a fomentar y facilitar la colaboración de las familias en la vida del centro y desarrollar sentimiento de pertenencia"),
  e("pesma-a:P.01.02.I1", "pesma-a", "Programa P.01.02, indicador 1", "indicador", "Aumento paulatino de la tasa de docentes con formación específica en bienestar emocional y protección de la infancia y adolescencia"),
  e("pesma-a:P.01.02.I3", "pesma-a", "Programa P.01.02, indicador 3", "indicador", "Número de actuaciones difundidas para sensibilizar y prevenir sobre el abuso y el mal uso de las TIC en la infancia y adolescencia y las conductas adictivas, con y sin sustancias"),
  e("pesma-a:P.01.02.I4", "pesma-a", "Programa P.01.02, indicador 4", "indicador", "Número de centros escolares en los que se implanta el Programa de Gestión Emocional para Adolescentes (GEA) y el Grupo de Bienestar Emocional en Adolescentes (GRUBEA)"),
  e("pesma-a:P.01.02.I6", "pesma-a", "Programa P.01.02, indicador 6", "indicador", "Número del alumnado de 12 a 18 años que han mejorado su Bienestar Emocional en Centros Educativos tras participar en el programa GRUBEA (tras reevaluar la escala GAD7)"),
  e("pesma-a:P.04.01.OE6", "pesma-a", "Programa P.04.01, objetivo específico 6", "objetivo-programa", "Sensibilizar a la población andaluza sobre la conducta suicida como un problema social, mejorando su alfabetización para contribuir a desafiar mitos, prejuicios y actitudes estigmatizantes asociadas al suicidio y a las personas que presentan conductas suicidas (sobrevivientes y supervivientes)"),
  e("pesma-a:P.04.01.OE7", "pesma-a", "Programa P.04.01, objetivo específico 7", "objetivo-programa", "Identificar poblaciones vulnerables, de mayor fragilidad y riesgo de suicidio con el fin de mejorar su asistencia sanitaria, social y comunitaria a través de procedimientos de detección proactiva de riesgo y su coordinación con agentes implicados"),
  e("pesma-a:P.04.01.OE8", "pesma-a", "Programa P.04.01, objetivo específico 8", "objetivo-programa", "Mejorar la coordinación entre agentes sociales e instituciones implicadas en la prevención del suicidio en Andalucía"),
  e("pesma-a:P.04.01.I-alfabetizacion", "pesma-a", "Programa P.04.01, indicador «Alfabetización en suicidio»", "indicador", "Alfabetización en suicidio: N.º de campañas de sensibilización realizadas y % de población alcanzada con mensajes educativos sobre la conducta suicida"),
  e("pesma-a:P.04.01.I-deteccion", "pesma-a", "Programa P.04.01, indicador «Detección de poblaciones vulnerables»", "indicador", "Detección de poblaciones vulnerables: Porcentaje de aumento en la identificación de personas en riesgo mediante cribado en entornos sanitarios y sociales"),
  e("pesma-a:P.04.01.I-coordinacion", "pesma-a", "Programa P.04.01, indicador «Coordinación interinstitucional»", "indicador", "Coordinación interinstitucional: Número de acuerdos y protocolos firmados entre instituciones y agentes sociales implicados en la prevención del suicidio"),
  e("pesma-a:P.05.02.O1", "pesma-a", "Programa P.05.02, objetivo 1", "objetivo-programa", "Mejorar el espacio de colaboración entre Atención Primaria, Salud Mental y Adicciones, para garantizar una atención sanitaria basada en la continuidad asistencial, en la mejor evidencia científica disponible y en los principios del paradigma de la recuperación y potenciación de las áreas sanas de la persona"),
  e("pesma-a:P.05.02.I1", "pesma-a", "Programa P.05.02, indicador 1", "indicador", "Espacios de colaboración y coordinación entre SM, adicciones y AP (SÍ/NO)"),
  e("pesma-a:P.10.01.O", "pesma-a", "Programa P.10.01, objetivo", "objetivo-programa", "Encontrar soluciones y alternativas que contribuyan a la reducción del estigma y la discriminación social que sufren las personas con problemas de adicciones contando para ello con el tejido asociativo local, mediante la creación de espacios en los que se comparta el conocimiento, las experiencias vividas e inquietudes de las personas participantes"),
  e("pesma-a:P.10.01.I2", "pesma-a", "Programa P.10.01, indicador 2", "indicador", "Número de propuestas resultantes en cada comunidad de aprendizaje"),
  e("pesma-a:P.10.05.O1", "pesma-a", "Programa P.10.05, objetivo 1", "objetivo-programa", "Mejorar el bienestar y la recuperación de las personas usuarias de los servicios de salud mental y adicciones mediante actividades de apoyo mutuo realizadas por personas expertas por experiencia"),
  e("pesma-a:P.10.05.I2", "pesma-a", "Programa P.10.05, indicador 2", "indicador", "Resultados obtenidos en cuestionarios de satisfacción pasados a personas usuarias o receptoras de apoyo mutuo, agentes y profesionales en el primer trimestre de 2027 y el primer trimestre de 2029"),

  // ── EPVSA (líneas e indicadores, 02/04/2024) ──────────────────────────────
  e("epvsa:OE1.4", "epvsa", "LE 1, OE 1.4", "objetivo-estrategico", "Incrementar la percepción de calidad de vida y de bienestar emocional"),
  e("epvsa:OE1.6", "epvsa", "LE 1, OE 1.6", "objetivo-estrategico", "Disminuir el tiempo dedicado al uso de aparatos electrónicos, en detrimento del tiempo dedicado a familiares y amistades"),
  e("epvsa:OE1.7", "epvsa", "LE 1, OE 1.7", "objetivo-estrategico", "Incrementar las recomendaciones a la ciudadanía sobre activos comunitarios que facilitan una vida saludable"),
  e("epvsa:I1.4.3.a", "epvsa", "Indicador 1.4.3.a", "indicador", "Media del índice de calidad de vida relacionada con la salud en población adulta en su componente mental"),
  e("epvsa:I1.4.5.a", "epvsa", "Indicador 1.4.5.a", "indicador", "Porcentaje de población adulta que percibe como bajo su apoyo social y afectivo"),
  e("epvsa:I1.6.3.a", "epvsa", "Indicador 1.6.3.a", "indicador", "Porcentaje de población infantil de entre 8-15 años que usa más de dos horas al día aparatos electrónicos"),
  e("epvsa:I1.7.1.a", "epvsa", "Indicador 1.7.1.a", "indicador", "Número de recomendaciones a la ciudadanía sobre activos comunitarios para la salud desde el SSPA"),
  e("epvsa-indicadores:P04.I2", "epvsa-indicadores", "Programa P04, indicador 2", "indicador", "Número acumulativo de activos registrados y validados en el mapa de activos para la salud de Andalucía"),

  // ── ESA 2030, equidad ─────────────────────────────────────────────────────
  // ── Redacción literal de envejecimiento y adicciones ────────────────────
  e("esa-2030:LE1.O3", "esa-2030", "Línea estratégica 1, objetivo 3, p. 73", "objetivo-estrategico", "Mejorar la autonomía personal y el autocuidado"),
  e("mayores:LE4", "mayores", "Línea estratégica 4, pp. 130–131", "linea-estrategica", "Fomento del buen trato a las personas mayores"),
  e("mayores:P4.1.O1", "mayores", "Programa P4_1, objetivo general 1, pp. 130–131", "objetivo-programa", "Dar mayor visibilización social al maltrato hacia las personas mayores en general y hacia la mujer mayor en particular"),
  e("mayores:P4.1.I1", "mayores", "Programa P4_1, indicador de realización, pp. 130–131", "indicador", "N.º de campañas de sensibilización realizadas"),
  e("mayores:LE5", "mayores", "Línea estratégica 5, p. 136", "linea-estrategica", "Lucha contra la Soledad no deseada"),
  e("mayores:OE5.1", "mayores", "Apartado 7, objetivo estratégico 5.1, pp. 74–75", "objetivo-estrategico", "Reducir el porcentaje de personas mayores que sufren soledad no deseada"),
  e("mayores:OE1.1", "mayores", "Apartado 7, objetivo estratégico 1.1, pp. 74–75", "objetivo-estrategico", "Incrementar la práctica de ejercicio físico en personas mayores de 55 años"),
  e("mayores:I1", "mayores", "Apartado 12.4.1, indicador 1, pp. 150–151", "indicador", "Práctica de actividad física regular en el tiempo libre entre la población andaluza de 55 y más años"),
  e("mayores:P5.2.O1", "mayores", "Programa de promoción y fomento del voluntariado entre las personas mayores, objetivo general 1, pp. 138–139", "objetivo-programa", "Aumentar el n.º de personas mayores voluntarias en Andalucía"),
  e("mayores:P5.2.O2", "mayores", "Programa de promoción y fomento del voluntariado entre las personas mayores, objetivo general 2, pp. 138–139", "objetivo-programa", "Aumentar el n.º de voluntarios/as entre las personas mayores que viven solas"),
  e("mayores:P5.2.I1", "mayores", "Programa de promoción y fomento del voluntariado entre las personas mayores, indicador de realización, pp. 138–139", "indicador", "Nº de programas subvencionados que actúen sobre la soledad no deseada"),
  e("ena-2017-2024:OG2", "ena-2017-2024", "Apartado 5, objetivo general 2, p. 24", "objetivo-general", "Disminuir la presencia y el consumo de sustancias con potencial adictivo y las adicciones comportamentales"),
  e("ena-2017-2024:OG3", "ena-2017-2024", "Apartado 5, objetivo general 3, p. 24", "objetivo-general", "Retrasar la edad de inicio a las adicciones"),
  e("pesma-a:P.02.01.O1", "pesma-a", "Programa P.02.01, objetivo 1, p. 150", "objetivo-programa", "Implementar sistemas de detección temprana para identificar a adolescentes y jóvenes en riesgo de desarrollar adicciones mediante la realización de evaluaciones periódicas en entornos educativos, sanitarios y comunitarios"),
  e("pesma-a:P.02.01.I1", "pesma-a", "Programa P.02.01, indicador de evaluaciones, p. 150", "indicador", "Número de evaluaciones realizadas en entornos educativos, sanitarios y comunitarios (desagregado por sexo y año) mediante la siguiente batería diagnóstica"),
  e("pesma-a:P.02.01.I3", "pesma-a", "Programa P.02.01, indicador de asesoramiento familiar, p. 150", "indicador", "Número de familias que solicitan información y asesoramiento en torno a problemas derivados de conductas adictivas de sus hijos e hijas"),
  e("pesma-a:P.02.01.O2", "pesma-a", "Programa P.02.01, objetivo 2, p. 150", "objetivo-programa", "Aumentar el número de adolescentes y jóvenes y familias con esta problemática derivados al programa"),

  e("esa-2030:LE2", "esa-2030", "Línea estratégica 2, p. 74", "linea-estrategica", "Fortalecer la equidad, reducir las desigualdades en salud y fomentar la participación para conseguir personas y comunidades más resilientes"),

  // ── ESCA 2026–2030 ────────────────────────────────────────────────────────
  e("esca:OE2.1", "esca", "OE 2.1, p. 86", "objetivo-especifico", "Realizar diagnóstico de salud comunitaria en cada UGC"),
  e("esca:OE2.2", "esca", "OE 2.2, p. 86", "objetivo-especifico", "Fortalecer el nivel individual y familiar de orientación comunitaria"),
  e("esca:OE2.3", "esca", "OE 2.3, p. 86", "objetivo-especifico", "Potenciar el abordaje grupal con enfoque de Determinantes Sociales de la Salud"),
  e("esca:LA2.2.2", "esca", "Línea de acción 2.2.2, p. 86", "linea-accion", "Identificar y registrar DSS en la HCD"),
  e("esca:LA2.3.3", "esca", "Línea de acción 2.3.3, p. 86", "linea-accion", "Realizar actividades grupales de educación para la salud con perspectiva de DSS"),
  e("esca:I2.1.1.3", "esca", "Tabla 32, indicador 2.1.1.3, p. 100", "indicador", "Porcentaje UGC que incluyen en el estudio la perspectiva de Género"),
  e("esca:I2.2.2.1", "esca", "Tabla 32, indicador 2.2.2.1, p. 100", "indicador", "Porcentaje de personas con registros de DSS en la HCD"),
  e("esca:I2.3.3.1", "esca", "Tabla 32, indicador 2.3.3.1, p. 100", "indicador", "Número de actividades de EpS grupal con enfoque de determinantes sociales que ha realizado cada EAP"),
  e("esca:LA2.1.1", "esca", "Línea 2, línea de acción 2.1.1", "linea-accion", "Realizar un estudio de necesidades de salud comunitaria por UGC que incluya: información sobre las estructuras de participación comunitaria, grupos en situación de vulnerabilidad, actores y recursos con la participación de los agentes locales (en coordinación con los Planes Locales de Salud en aquellos municipios adheridos a RELAS)"),
  e("esca:LA2.1.2", "esca", "Línea 2, línea de acción 2.1.2", "linea-accion", "Actualizar anualmente el mapa de activos para la salud de cada UGC"),
  e("esca:LA2.2.3", "esca", "Línea 2, línea de acción 2.2.3", "linea-accion", "Realizar la recomendación de activos para la salud por parte de todos los profesionales de APyC"),

  // ── Estrategia de Salud Mental del SNS 2022–2026 ──────────────────────────
  e("sns-salud-mental:2.1", "sns-salud-mental", "Línea 2, objetivo general 2.1", "objetivo-general", "Promover la salud mental de la comunidad y de grupos específicos"),
  e("sns-salud-mental:2.2", "sns-salud-mental", "Línea 2, objetivo general 2.2", "objetivo-general", "Prevenir la aparición de problemas de salud mental, trastornos por uso de sustancias y adicciones en la comunidad"),
  e("sns-salud-mental:2.2.4", "sns-salud-mental", "Línea 2, objetivo 2.2.4", "objetivo-especifico", "Potenciar el desarrollo de lo que se ha denominado “capital social”, apoyando aquellas actividades que supongan un aumento de la participación ciudadana, fomentando los grupos de apoyo mutuo, movimientos en primera persona, así como todo tipo de iniciativas comunitarias para la prevención de la soledad, la mejora en la gestión de las situaciones vitales estresantes, así como el fomento de la resiliencia"),
  e("sns-salud-mental:2.2.5a", "sns-salud-mental", "Línea 2, objetivo 2.2.5 (el primero con ese número)", "objetivo-especifico", "Establecer y evaluar intervenciones colaborativas entre servicios sociales, atención primaria y salud mental para prevenir problemas de salud mental, incidiendo especialmente en población de mayor vulnerabilidad (exclusión social, violencia de género, antecedentes de problemas de salud mental en la familia, personas cuidadoras, personas con problemas crónicos de salud, discapacidad, etc.)"),
  e("sns-salud-mental:2.2.6", "sns-salud-mental", "Línea 2, objetivo 2.2.6", "objetivo-especifico", "Incluir programas específicos de prevención y sensibilización en los centros escolares, incorporándolos en los programas educativos, siempre con una perspectiva transversal, y utilizando materiales, recursos y experiencias en primera persona"),
  e("sns-salud-mental:8.2.1", "sns-salud-mental", "Línea 8, objetivo 8.2.1", "objetivo-especifico", "Establecer mecanismos de participación efectiva en el diseño, planificación y evaluación de los servicios"),
  // ── Marco Estratégico Estatal de las Soledades 2026–2030 ─────────────────
  e("marco-soledades:2.1", "marco-soledades", "Eje 2, objetivo específico 2.1", "objetivo-especifico", "Promover entornos físicos, sociales y digitales inclusivos y accesibles que faciliten la participación, mejoren la interacción cotidiana y contribuyan a prevenir las soledades en todos los territorios"),
  e("marco-soledades:2.2", "marco-soledades", "Eje 2, objetivo específico 2.2, p. 39", "objetivo-especifico", "Potenciar la comunidad como espacio cotidiano de encuentro, relación y participación, generando oportunidades accesibles y diversas para formar parte de la vida social y fortalecer el sentido de pertenencia"),
  e("marco-soledades:2.3", "marco-soledades", "Eje 2, objetivo específico 2.3, p. 40", "objetivo-especifico", "Favorecer redes y estructuras comunitarias de apoyo mutuo (formales y convivenciales) que refuercen la solidaridad, la corresponsabilidad social y nuevas formas de convivencia, en complementariedad con los apoyos públicos y profesionales, con atención a que estas iniciativas no reproduzcan ni refuercen brechas de género"),
  e("marco-soledades:3.1", "marco-soledades", "Eje 3, objetivo específico 3.1", "objetivo-especifico", "Impulsar sistemas y estrategias de detección temprana que permitan identificar situaciones emergentes o desencadenantes de soledad a lo largo del ciclo vital, activando apoyos de forma ágil y coordinada"),
  e("marco-soledades:3.2", "marco-soledades", "Eje 3, objetivo específico 3.2", "objetivo-especifico", "Reforzar los modelos de acompañamiento relacional y afectivo en situaciones de soledad emergente o mantenida en el tiempo, promoviendo vínculos significativos, la recuperación de sentido y pertenencia y atendiendo a las distintas trayectorias a lo largo del ciclo vital"),
  e("marco-soledades:3.3", "marco-soledades", "Eje 3, objetivo específico 3.3", "objetivo-especifico", "Desarrollar servicios profesionales de proximidad, accesibles y adaptados al territorio, que apoyen la vida cotidiana, faciliten la permanencia en el entorno habitual y reduzcan el riesgo de desconexión social mediante apoyos continuos, personalizados y de base comunitaria"),
  e("marco-soledades:4.2", "marco-soledades", "Eje 4, objetivo específico 4.2", "objetivo-especifico", "Transformar la percepción social de las soledades en el debate público, promoviendo una narrativa desestigmatizante que visibilice su diversidad e impulse la corresponsabilidad social y una cultura de cuidado, incorporando enfoques intergeneracionales y de género que reconozcan el impacto de las desigualdades estructurales"),
  e("marco-soledades:I-soledad-general", "marco-soledades", "Sistema de seguimiento, indicador «Sentimiento de soledad de la población española en general»", "indicador", "Porcentaje de personas que dicen sentirse “Siempre” o “Casi siempre” solas. Tomando como referencia a la población española en general"),
  e("marco-soledades:I-soledad-65", "marco-soledades", "Sistema de seguimiento, indicador «Sentimiento de soledad de la población española de 65 y más años»", "indicador", "Porcentaje de personas que dicen sentirse “Siempre” o “Casi siempre” solas. Tomando como referencia a la población española de 65 y más años"),

  // Fuentes de las parejas propuestas al Grupo Motor de Zagra (17/12/2026).
  // El PDF de Mayores en P5_1 corrompe los dígitos en la extracción; cotejo visual público.
  e("mayores:P5.1.OG4", "mayores", "Programa P5_1, objetivo general 4, pp. 136–137", "objetivo-general", "Establecer mecanismos y criterios para la detección, intervención, seguimiento y protección sobre la soledad no deseada y el aislamiento social entre las personas de 55 y más años residentes en Andalucía", "web"),
  e("mayores:P5.1.I-deteccion", "mayores", "Programa P5_1, indicadores de resultados, pp. 136–137", "indicador", "N.º de personas de 55 y más años detectadas en situación de soledad no deseada, desagregado por sexo", "web"),
  e("mayores:OE1.2", "mayores", "Apartado 7, objetivo estratégico 1.2, pp. 74–75", "objetivo-estrategico", "Mejorar hábitos de alimentación en personas mayores de 55 años"),
  e("mayores:I2", "mayores", "Apartado 12.4.1, indicador 2, pp. 150–151", "indicador", "Consumo de frutas entre las personas de 55 y más años"),
  e("marco-soledades:I-voluntariado-organizaciones", "marco-soledades", "Sistema de seguimiento, p. 65", "indicador", "Participación en actividades de voluntariado en organizaciones sin ánimo de lucro o benéficas"),
  e("marco-soledades:I-reuniones-amigos", "marco-soledades", "Sistema de indicadores, p. 64", "indicador", "Personas que nunca se reúnen con amigos en España, 2022"),
  e("marco-soledades:I-posibilidad-ayuda", "marco-soledades", "Sistema de seguimiento, p. 65", "indicador", "Posibilidad de pedir ayuda a familiares, amigos o vecinos de la población española en 2022"),
  e("esca:I2.1.2.1", "esca", "Tabla 32, indicador de proceso 2.1.2.1, p. 100", "indicador", "Porcentaje de UGC con mapa de activos actualizado"),
  e("esca:I2.2.A", "esca", "Tabla 32, indicador de resultado 2.2.A, p. 100", "indicador", "Porcentaje de profesionales que realizan recomendación de activos y recursos comunitarios"),

  // Revisión de adecuación objetivo–indicador de Zagra (17/12/2026).
  e("mayores:I12", "mayores", "Apartado 12.4.1, indicador de impacto 12, p. 156", "indicador", "Personas de 55 y más años que se encuentran en situación de soledad no deseada"),
  e("mayores:P5.2.I-voluntariado", "mayores", "Programa P5_2, indicador de resultados, p. 139", "indicador", "Incremento porcentual del voluntariado social por parte de personas mayores de 55 años", "pdf-visual"),
  e("mayores:OE2.1", "mayores", "Apartado 7, objetivo estratégico 2.1, pp. 74–75", "objetivo-estrategico", "Incrementar el porcentaje de personas mayores de 65 años con prestación de la dependencia reconocida"),
  e("mayores:I6", "mayores", "Apartado 12.4.1, indicador de impacto 6, p. 153", "indicador", "Personas con prestación de dependencia reconocida"),
  e("mayores:P1.1.O2", "mayores", "Programa P1_1, objetivo general 2, p. 82", "objetivo-programa", "Incrementar el porcentaje de personas de 55 y más años que siguen una alimentación saludable", "pdf-visual"),
  e("mayores:P1.1.I-alimentacion", "mayores", "Programa P1_1, indicador de resultados, p. 83", "indicador", "Incremento de personas de 55 y más años que siguen una alimentación saludable, desagregado por sexo", "pdf-visual"),

  // ── Plan de Acción para la Prevención del Suicidio 2025–2027 ─────────────
  e("plan-suicidio-2025-2027:O4", "plan-suicidio-2025-2027", "Objetivos del Plan, objetivo 4", "objetivo-estrategico", "Reducir el estigma asociado a la conducta suicida"),
  e("plan-suicidio-2025-2027:O6", "plan-suicidio-2025-2027", "Objetivos del Plan, objetivo 6", "objetivo-estrategico", "Fortalecer el liderazgo y la participación multisectorial"),
  e("plan-suicidio-2025-2027:O9", "plan-suicidio-2025-2027", "Objetivos del Plan, objetivo 9", "objetivo-estrategico", "Promover los factores ambientales, comunitarios y el apoyo social para prevenir el suicidio"),
  e("plan-suicidio-2025-2027:O11", "plan-suicidio-2025-2027", "Objetivos del Plan, objetivo 11", "objetivo-estrategico", "Proporcionar apoyo adecuado a los familiares y allegados de personas afectadas por suicidio"),
]);

export function repertoireEntry(id: string): RepertoireEntry | undefined {
  return STRATEGIC_REPERTOIRE.find((entry) => entry.id === id);
}
