/**
 * Recursos sanitarios de orientación comunitaria (decisión del responsable de 2026-12-14;
 * CONTRACT-ACTUATION-TEMPLATES §3 ter).
 *
 * Son actividades que ofrece el sistema sanitario público en materia de salud comunitaria y que constan
 * como activos validados en Localiza Salud: los grupos de afrontamiento de la ansiedad (GRAFA) y los
 * grupos socioeducativos (GRUSE). Cada recurso cita las medidas literales de los instrumentos estratégicos
 * que lo respaldan y las fichas de Localiza Salud de los municipios de los expedientes de COMPÁS.
 *
 * Las fichas se consultaron en https://localizasalud.sanidad.gob.es el 14/12/2026, en la búsqueda de
 * recursos/activos de la provincia de Granada. Nombre, descripción, temas y condiciones se copian
 * literalmente, erratas incluidas; los grupos de población, en orden de edad. No se copian teléfonos ni correos.
 */

export interface LocalizaResourceSheet {
  /** Número de la ficha de recurso en Localiza Salud. */
  readonly fichaId: number;
  readonly municipio: string;
  readonly ineCode: string;
  readonly nombre: string;
  readonly descripcion: string;
  readonly dirigidoA: string;
  readonly temas: string;
  readonly sexo: string;
  readonly condiciones?: string;
  /** «Ha sido identificado de forma participativa», tal como consta en la ficha. */
  readonly participativa: boolean;
}

export interface HealthSystemResource {
  readonly key: "grafa" | "gruse";
  readonly name: string;
  /** Medidas literales que lo respaldan: plantilla `epvsa:` o `estrategico:` y su rótulo de procedencia. */
  readonly supports: readonly { readonly id: string; readonly label: string }[];
  readonly sheets: readonly LocalizaResourceSheet[];
}

export const LOCALIZA_CHECKED_ON = "2026-12-14";
export const LOCALIZA_RESOURCE_URL = "https://localizasalud.sanidad.gob.es/maparecursos/main/ResourcesSearchDetail.action?id=";

const ADULTS = "Jóvenes (18-29 años), Adultos (30-64 años), Mayores de 64 años";

export const HEALTH_SYSTEM_RESOURCES: readonly HealthSystemResource[] = [
  {
    key: "grafa",
    name: "Grupo de Afrontamiento de la Ansiedad en Atención Primaria (GRAFA)",
    supports: [{ id: "estrategico:pesma-a:n:335", label: "I Plan Estratégico de Salud Mental y Adicciones de Andalucía 2026–2029, programa P.05.01, p. 138" }],
    sheets: [
      {
        fichaId: 47600, municipio: "Atarfe", ineCode: "18022",
        nombre: "Grupo de Afrontamiento de la Ansiedad en Atención Primaria (GRAFA)",
        descripcion: "Grupo de afrontamiento de la ansiedad (GRAFA) en el Centro de Salud de Atarfe dirigidos a hombres y mujeres con la finalidad de mejorar la gestión emocional y aliviar los niveles de estrés.",
        dirigidoA: ADULTS, temas: "Bienestar emocional", sexo: "Cualquiera",
        condiciones: "Usuarios/as del SSPA mayores de 18 años", participativa: true,
      },
      {
        fichaId: 48317, municipio: "Alfacar", ineCode: "18011",
        nombre: "Grupo de afrontamiento de la Ansiedad (GRAFA)",
        descripcion: "Intervención grupal psicoeducativa para afrontar la ansiedad leve y moderada. El objetivo general de los grupos GRAFA es aumentar la capacidad de afrontamiento ante la ansiedad e incrementar el bienestar de las personas incluidas en el programa. En los grupos GRAFA se combina la relajación y la psicoeducación sobre la ansiedad a lo largo de 8 sesiones, una por semana, de 2 horas de duración y la participación de entre 6 y 12 personas",
        dirigidoA: ADULTS, temas: "Bienestar emocional, Escuela de salud/formación", sexo: "Cualquiera", participativa: true,
      },
      {
        fichaId: 63476, municipio: "Churriana de la Vega", ineCode: "18062",
        nombre: "Grupo de Afrontamiento de la Ansiedad en Atención Primaria (GRAFA)",
        descripcion: "Intervención grupal psicoeducativa para afrontar la ansiedad leve y moderada. El objetivo general de los grupos GRAFA es aumentar la capacidad de afrontamiento ante la ansiedad e incrementar el bienestar de las personas incluidas en el programa. En los grupos GRAFA se combina la relajación y la psicoeducación sobre la ansiedad a lo largo de 8 sesiones, una por semana, de 2 horas de duración y la participación de entre 6 y 12 personas.",
        dirigidoA: ADULTS, temas: "Bienestar emocional, Participación y acción comunitaria, Escuela de salud/formación", sexo: "Cualquiera", participativa: true,
      },
      {
        // Localiza Salud tiene dos fichas iguales de este recurso (46037 y 26017); se cita la más reciente.
        fichaId: 46037, municipio: "Padul", ineCode: "18150",
        nombre: "Grupo de Afrontamiento del Estres Valle de Lecrín (GRAFA)",
        descripcion: "Los Grupos de afrontamiento de la ansiedad en Atención Primaria son espacios educativos donde se aprende a afrontar el estrés y la ansiedad. ¿Para qué sirven los GRAFA? Facilitar conocimientos sobre el manejo de la ansiedad. Aprender la técnica de relajación de Jacobson. Disminuir los niveles de ansiedad. Disminuir o eliminar la medicación para la ansiedad. Mejorar la capacidad de resolver problemas. Aumentar la autoestima.",
        dirigidoA: ADULTS, temas: "Bienestar emocional", sexo: "Cualquiera",
        condiciones: "Adscripción médica en la Zona Básica de Salud \"El Valle\" (Centros de Salud de Dúrcal, Padul y sus consultorios)", participativa: true,
      },
    ],
  },
  {
    key: "gruse",
    name: "Grupo Socioeducativo de Atención Primaria (GRUSE)",
    supports: [
      { id: "epvsa:P03-38", label: "EPVSA 2024-2030, programa P03, medida 38, p. 5" },
      { id: "epvsa:P03-39", label: "EPVSA 2024-2030, programa P03, medida 39, p. 5" },
      { id: "epvsa:P03-40", label: "EPVSA 2024-2030, programa P03, medida 40, p. 5" },
      { id: "estrategico:pesma-a:n:335", label: "I Plan Estratégico de Salud Mental y Adicciones de Andalucía 2026–2029, programa P.05.01, p. 138" },
    ],
    sheets: [
      {
        fichaId: 61584, municipio: "Atarfe", ineCode: "18022",
        nombre: "Grupo Socioeducativo (GRUSE - Centro de Salud de Atarfe)",
        descripcion: "Los Grupos Socioeducativos de Atención Primaria de Salud (GRUSE) son grupos de ayuda para personas con malestar emocional que proporcionan recursos para resolver los problemas del día a día. Se trata de grupos de 8 a 15 personas (hombres o mujeres) que se reúnen en sesiones semanales, moderadas por el trabajador o la trabajadora social del Centro de Salud y en las que se abordan temas como la comunicación, la autoestima, la resolución de problemas, etc…",
        dirigidoA: ADULTS, temas: "Bienestar emocional, Participación y acción comunitaria, Género/identidad", sexo: "Cualquiera",
        condiciones: "Usuarios del SSPA", participativa: true,
      },
      {
        fichaId: 48322, municipio: "Alfacar", ineCode: "18011",
        nombre: "Grupo socioeducativo -GRUSE- del Centro de Salud de Alfacar",
        descripcion: "Grupo Socioeducativo GRUSE del Centro de Salud Alfacar: Intervención grupal de promoción de la salud y el bienestar emocional destinada a personas con malestar emocional y dificultades para enfrentarse a situaciones de la vida cotidiana. Los grupos GRUSE se desarrollan en ediciones de 8 a 10 sesiones de 90 minutos, una cada semana, para un grupo de mujeres o un grupo de hombres, con 15 participantes como máximo, que han sido previamente entrevistados y seleccionados.",
        dirigidoA: `${ADULTS}, Población general`, temas: "Bienestar emocional, Otros (Autoestima; afrontamiento de problemas.)", sexo: "Cualquiera",
        condiciones: "Centro de Salud. Dirigidos a hombres y mujeres; para mejorar sus habilidades en la vida cotidiana; poder mejorar su malestar emocional y fomentar la salud.", participativa: true,
      },
      {
        fichaId: 26164, municipio: "Alhama de Granada", ineCode: "18013",
        nombre: "Grupo socioeducativo (GRUSE- Centro de Salud de Alhama de Granada",
        descripcion: "GRUPOS SOIOEDUCATIVOS para mejora emocional utilizando activos en salud personales y comunitarios.",
        dirigidoA: ADULTS, temas: "Parentalidad positiva, Participación y acción comunitaria, Género/identidad, Envejecimiento activo, Prevención del suicidio, Bienestar emocional, Personas cuidadoras", sexo: "Mujeres",
        condiciones: "Mujeres en situación de malestar emocional y con dificultades para el afrontamiento de las adversidades de la vida diaria. Solicitar un cita de trabajo social.", participativa: true,
      },
      {
        fichaId: 26157, municipio: "Loja", ineCode: "18122",
        nombre: "Grupo socioeducativo (GRUSE),Centro de Salud de Loja",
        descripcion: "estrategia grupal socio-educativa para potenciar talentos y habilidades personales, se desarrollan por trabajadoras sociales de atención primaria, en horario de mañana.",
        dirigidoA: ADULTS, temas: "Bienestar emocional, Escuela de salud/formación, Género/identidad", sexo: "Mujeres",
        condiciones: "Mujeres en situación de malestar emocional y con dificultades para el afrontamiento de las adversidades de la vida diaria. Solicitar un cita de trabajo social.", participativa: true,
      },
      {
        fichaId: 26166, municipio: "Padul", ineCode: "18150",
        nombre: "Grupos Socioeducativos GRUSE Padul",
        descripcion: "Los grupos Socioeducativos de Atención Primaria de Salud (GRUSE) son grupos de ayuda para personas con malestar emocional que proporcionan recursos para resolver los problemas del día a día. Se trata de grupos de 8 a 15 personas (hombres o mujeres) que se reúnen en sesiones semanales, moderadas por el trabajador o la trabajadora social del Centro de Salud y en las que se abordan temas como la comunicación, la autoestima, la resolución de problemas, etc…",
        dirigidoA: ADULTS, temas: "Bienestar emocional, Parentalidad positiva, Género/identidad, Participación y acción comunitaria, Prevención del suicidio", sexo: "Mujeres",
        condiciones: "Mujeres mayores de 18 años con dificultades para enfrentarse a las dificultades de la vida cotidiana", participativa: true,
      },
    ],
  },
];
