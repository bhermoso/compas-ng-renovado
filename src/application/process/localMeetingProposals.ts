import type { ProcessPresentationPage } from "../../domain/process/ProcessPresentationPackage";
import type { ProfileProposal } from "../health-profile/profileChoices";

interface LocalProposal {
  refs: readonly [string, string];
  topic: RegExp;
  line: string;
  general: string;
  specific: string;
  indicator: string;
  instrument: string;
  calculation: string;
  owner: string;
}

const proposals: Record<string, LocalProposal[]> = {
  padul: [
    {
      refs: ["C1", "R1"], topic: /bienestar emocional/i, line: "Bienestar emocional y acceso a los apoyos",
      general: "Mejorar el acceso a los recursos comunitarios de bienestar emocional.",
      specific: "Identificar los apoyos activos y comprobar si la población dispone de una vía clara de información y orientación.",
      indicator: "% de apoyos activos con vía de acceso verificada",
      instrument: "Ficha de inventario y verificación con cada recurso del mapa local.",
      calculation: "Recursos con requisitos, contacto y vía de orientación verificados / recursos activos identificados × 100. Corte inicial y anual.",
      owner: "Referente municipal de salud comunitaria y entidades responsables de los recursos.",
    },
    {
      refs: ["C2", "R2"], topic: /cardiovascular/i, line: "Prevención y seguimiento cardiovascular",
      general: "Mejorar el alcance de la prevención y el seguimiento cardiovascular.",
      specific: "Acordar con Atención Primaria qué seguimiento revisar y obtener un corte municipal reciente de cobertura y morbilidad.",
      indicator: "% de población elegible con seguimiento cardiovascular documentado",
      instrument: "Extracción municipal agregada de Atención Primaria y ficha de cobertura con corte y criterios de elegibilidad.",
      calculation: "Personas elegibles con seguimiento registrado en el periodo / total de elegibles del mismo ámbito × 100. Corte anual comparable.",
      owner: "UGC y Distrito Sanitario para definir y facilitar los agregados.",
    },
    {
      refs: ["C3", "R3"], topic: /desempleo/i, line: "Equidad y orientación ante el desempleo",
      general: "Mejorar el acceso a apoyos existentes ante el desempleo prolongado.",
      specific: "Comprobar el alcance de la orientación y las barreras en la sección 01-001 y en el resto del municipio.",
      indicator: "% de demandas elegibles con orientación documentada",
      instrument: "Registro agregado de orientación municipal y ficha breve de barreras de acceso.",
      calculation: "Demandas elegibles con orientación registrada / demandas elegibles registradas × 100. Corte semestral; separar secciones si el agregado lo permite.",
      owner: "Servicios Sociales y servicio de orientación laboral, con el referente municipal.",
    },
  ],
  churriana: [
    {
      refs: ["C1", "R1"], topic: /ocio|adolescentes/i, line: "Ocio activo y participación de adolescentes y familias",
      general: "Mejorar el acceso y aprovechamiento de los espacios comunitarios de ocio y actividad.",
      specific: "Contrastar qué espacios usan los distintos grupos de edad, con atención a adolescentes y familias.",
      indicator: "% de participantes en la consulta que declaran usar algún espacio identificado",
      instrument: "Cuestionario breve por edades y grupos de contraste con adolescentes y familias.",
      calculation: "Respuestas válidas con uso declarado en el periodo acordado / respuestas válidas × 100. Corte inicial y anual. Informar por edad, ámbito y método.",
      owner: "Áreas municipales de Juventud, Cultura y Deportes.",
    },
    {
      refs: ["C2", "R2"], topic: /barreras|accesibilidad/i, line: "Equidad en el acceso a la actividad física",
      general: "Reducir barreras económicas, de movilidad y de conciliación para la actividad física.",
      specific: "Revisar oferta y apoyos con las personas que encuentran barreras y acordar ajustes de acceso.",
      indicator: "% de recursos revisados con barreras identificadas y respuesta acordada",
      instrument: "Lista de comprobación de accesibilidad y registro municipal de ajustes acordados.",
      calculation: "Recursos con barrera detectada y ajuste acordado / recursos revisados con barrera detectada × 100. Corte inicial y semestral.",
      owner: "Deportes y Servicios Sociales, con responsables de los recursos.",
    },
    {
      refs: ["C4", "R3"], topic: /cribado/i, line: "Prevención y participación en cribados",
      general: "Mejorar el seguimiento del alcance de cada programa de cribado.",
      specific: "Revisar por programa la elegibilidad, la invitación y la participación, y contrastar las barreras detectadas.",
      indicator: "% de población elegible invitada y % de población invitada que participa, por cribado",
      instrument: "Agregados del programa por convocatoria y guion de contraste de barreras con la población destinataria.",
      calculation: "Invitadas / elegibles × 100 y participantes / invitadas × 100, en la misma convocatoria. Comparar cortes equivalentes por programa.",
      owner: "Responsables de cada programa de cribado, con apoyo municipal para el contraste.",
    },
  ],
};

export function localMeetingProposals(municipalityId: string, profileItems: ProfileProposal[], source: string): ProcessPresentationPage[] {
  const available = (proposals[municipalityId] ?? []).filter(({ refs, topic }) =>
    refs.every(ref => profileItems.some(item => item.id === ref)) &&
    profileItems.some(item => item.id === refs[1] && topic.test(item.text)));
  return available.flatMap(item => {
    const [conclusion, recommendation] = item.refs;
    return [{
      kind: "notes", title: `Propuesta local · ${item.line}`, source,
      introduction: `${conclusion} y ${recommendation} del Perfil vigente. Propuesta de Compás para deliberar.`,
      entries: [
        { heading: "Objetivo general", text: item.general },
        { heading: "Objetivo específico", text: item.specific },
        { heading: "Indicador", text: item.indicator },
      ],
    }, {
      kind: "notes", title: `Ficha de medición · ${item.line}`, source,
      entries: [
        { heading: "Instrumento y fuente", text: item.instrument },
        { heading: "Cálculo y frecuencia", text: item.calculation },
        { heading: "Responsable propuesto", text: item.owner },
        { heading: "Línea base y meta", text: "Levantar el primer corte comparable y acordar la meta tras revisarlo." },
      ],
    }] satisfies ProcessPresentationPage[];
  });
}
