/** Estructura metodológica del capítulo, no acuerdos ni hechos locales.
 * Fuente: Manual para la elaboración de planes locales de salud, Junta de
 * Andalucía y EASP (2023), capítulos 3–9; en particular pp. 43–46 y 112–116.
 */
export const RELAS_MANUAL = {
  title: "Manual para la elaboración de planes locales de salud",
  year: "2023",
  url: "https://www.juntadeandalucia.es/servicios/publicaciones/detalle/493168.html",
} as const;

export const RELAS_GOVERNANCE_TITLE = "Gobernanza, participación, seguimiento y evaluación";

export const RELAS_GOVERNANCE_SECTIONS = [
  {
    title: "Gobernanza y trabajo intersectorial",
    method: "RELAS articula el liderazgo municipal, la coordinación técnica del Grupo Motor, la colaboración de los sectores y la ciudadanía en una red local. El Grupo Motor coordina el proceso, moviliza recursos y facilita la evaluación.",
    pending: "Por documentar: composición y representación del Grupo Motor y de los grupos de trabajo si existen, coordinación, funciones, compromisos de cada entidad y mecanismo de toma de decisiones.",
  },
  {
    title: "Participación y comunicación",
    method: "La participación se incorpora al diagnóstico, la priorización, el diseño del Plan de Acción, su implantación y su valoración; se devuelve a la ciudadanía la información sobre acuerdos, avances y resultados.",
    pending: "Por documentar: actores y colectivos participantes, mecanismos de consulta y deliberación, aportaciones y devolución de resultados.",
  },
  {
    title: "Funcionamiento y memoria de las reuniones",
    method: "La coordinación técnica prepara la convocatoria y el orden del día y documenta los acuerdos en acta. Como esquema de trabajo: en la fase de Perfil, contrastar hallazgos y aportaciones; en la de priorización, deliberar sobre las necesidades; en la del Plan de Acción, acordar líneas, objetivos, indicadores y responsabilidades; durante la implantación, revisar agendas e informes; y en la evaluación, valorar resultados y acordar mejoras. Separar las sesiones celebradas de las previstas.",
    pending: "Por documentar: calendario y periodicidad acordados, sesiones sobre el Perfil de Salud Local, priorización y Plan de Acción, aprobación, implantación y seguimiento; fechas, participantes, acuerdos, responsables y referencias de las actas.",
  },
  {
    title: "Seguimiento y evaluación del proceso",
    method: "El seguimiento comprueba el desarrollo de las actuaciones y la evaluación valora el proceso y los resultados. RELAS prevé revisión continuada de las actuaciones, evaluación intermedia de las agendas y una evaluación final del Plan; incluye la valoración del funcionamiento de la red, la participación y la comunicación.",
    pending: "Por acordar y documentar: quién reúne las evidencias, calendario local de seguimiento, informes y devolución pública, revisión de la participación, y procedimiento para trasladar los aprendizajes al siguiente ciclo.",
  },
] as const;
