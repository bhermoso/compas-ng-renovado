import type { IndicatorMeasureReference } from "./ActionPlanCatalog";

const surveyTiming = "Línea base antes de las actuaciones. Repetir en la evaluación con la misma época, población e instrumento.";
const adultCustody = "Equipo técnico RELAS coordina la encuesta con Atención Primaria; el equipo designado custodia y consolida los resultados.";
const childCustody = "Equipo técnico RELAS coordina la encuesta a hogares con Educación y Atención Primaria; la persona adulta informante responde por cada menor seleccionado.";

export const HEALTHY_HABITS_MEASURES = {
  "HAB-I1.1": {
    correspondence: "parcial",
    measureUnit: "% de personas con cuestionario válido",
    instrument: "VI EAS 2022/23, adultos, P.36b.1–P.36b.14 (PREDIMED-14, versión EAS; equipo EAS/EASP). Validado en España en PREDIMED. El seguimiento EPVSA emplea ≥9 de 14.",
    population: "Personas residentes de 16 o más años, sin institucionalizar, con las 14 respuestas válidas.",
    calculation: "Puntuar cada ítem según la versión EAS. Sumar los 14 ítems de 0 o 1 y dividir quienes alcancen ≥9 entre cuestionarios completos; multiplicar por 100. Conservar la edición y la clave de corrección.",
    timing: surveyTiming,
    suggestedCustodian: adultCustody,
    limitation: "Mide el patrón de consumo, no la compra en mercados o comercios ni la disponibilidad de alimentos. El cuestionario adulto EAS contiene categorías propias, entre ellas la de pescado. Cotejar su clave completa antes de comparar con Andalucía. El ítem de alcohol es una pregunta de medición.",
  },
  "HAB-I1.2": {
    correspondence: "parcial",
    measureUnit: "% de menores con cuestionario válido",
    instrument: "VI EAS 2022/23, menores, P.31a (KIDMED-16, versión EAS; Serra-Majem y colaboradores, desarrollado en la población española enKid). El seguimiento EPVSA emplea ≥8.",
    population: "Menores residentes de 1 a 15 años con cuestionario completo; responde una persona adulta informante.",
    calculation: "Puntuar +1 si se cumple un ítem favorable y −1 si se cumple uno desfavorable; los demás puntúan 0. En la versión EAS son desfavorables la comida rápida, omitir el desayuno, la bollería industrial en el desayuno y las golosinas varias veces al día. Dividir puntuaciones ≥8 entre cuestionarios completos y multiplicar por 100.",
    timing: surveyTiming,
    suggestedCustodian: childCustody,
    limitation: "Es un resultado de alimentación infantil. Por sí solo no mide acceso, disponibilidad ni el uso de comedores escolares. Usar P.31a íntegra y conservar las edades de aplicación.",
  },
  "HAB-I2.1": {
    correspondence: "parcial",
    measureUnit: "% de respuestas válidas",
    instrument: "VI EAS 2022/23, adultos, P.34a (Junta de Andalucía/EASP). Pregunta de encuesta; el seguimiento EPVSA identifica el entrenamiento semanal mediante la categoría 4.",
    population: "Personas residentes de 16 o más años, sin institucionalizar, con respuesta válida.",
    calculation: "100 × respuestas P.34a = 4 / respuestas P.34a con códigos 0 a 4. Excluir no sabe, no contesta y ausentes. Conservar la distribución completa de categorías.",
    timing: surveyTiming,
    suggestedCustodian: adultCustody,
    limitation: "Capta entrenamiento en ocio. La actividad regular de varias veces al mes y el entrenamiento semanal se contabilizan en categorías distintas. El dato no mide uso de instalaciones ni cumplimiento de los minutos recomendados por la OMS.",
  },
  "HAB-I2.2": {
    correspondence: "parcial",
    measureUnit: "% de respuestas clasificables",
    instrument: "VI EAS 2022/23, menores, P.24 (Junta de Andalucía/EASP). Pregunta por informante; el seguimiento EPVSA identifica el entrenamiento varias veces por semana con la categoría 4.",
    population: "Menores residentes. Usar 2–15 años en el corte municipal propuesto, según el cuadro EPVSA 2024. Presentar resultados por edad y sexo con base válida suficiente.",
    calculation: "100 × respuestas P.24 = 4 / respuestas P.24 con códigos 0 a 4. Documentar aparte «Otros», no sabe, no contesta y ausentes. Si el ámbito de actuación se centra en adolescentes, desglosar ese grupo.",
    timing: surveyTiming,
    suggestedCustodian: childCustody,
    limitation: "Mide ejercicio en tiempo libre. La diferencia entre chicas y chicos se analiza por separado, con sus bases válidas. El seguimiento agrupa población menor de 16 años y el cuadro de 2024 fija 2–15 para contexto. Verificar el filtro y el tratamiento de «Otros» para cualquier comparación territorial.",
  },
  "HAB-I3.1": {
    correspondence: "parcial",
    measureUnit: "% de menores con edad y horas válidas",
    instrument: "VI EAS 2022/23, menores, P.23 (Junta de Andalucía/EASP), con rangos de la Sociedad Española de Sueño publicados en su consenso de 2016.",
    population: "Menores residentes de 0 a 15 años. Responde una persona adulta informante; registrar la edad en meses durante el primer año.",
    calculation: "100 × menores dentro del intervalo recomendado para su edad / menores con edad y horas de sueño válidas. Rangos inclusivos: 0–3 meses 14–17 h; 4–11 meses 12–15 h; 1–2 años 11–14 h; 3–5 años 10–13 h; 6–13 años 9–11 h; 14–15 años 8–10 h.",
    timing: surveyTiming,
    suggestedCustodian: childCustody,
    limitation: "Mide duración habitual declarada. No evalúa la continuidad del sueño ni el bienestar emocional. La tabla aplica los intervalos recomendados por el consenso; cotejar la recodificación de la EAS antes de presentar comparaciones con su explotación regional.",
  },
  "HAB-I3.2": {
    correspondence: "parcial",
    measureUnit: "% de respuestas válidas",
    instrument: "VI EAS 2022/23, adultos, P.33a (Junta de Andalucía/EASP). Ítem de descanso percibido; respuesta dicotómica. Se recoge aparte de las horas (P.33).",
    population: "Personas residentes de 16 o más años, sin institucionalizar, con respuesta válida.",
    calculation: "100 × respuestas «Sí» / respuestas «Sí» o «No». Códigos del cuestionario: 1 = Sí, 2 = No. En microdatos recodificados comprobar el diccionario antes de aplicar ese código. Excluir no sabe, no contesta y ausentes.",
    timing: surveyTiming,
    suggestedCustodian: adultCustody,
    limitation: "Mide descanso percibido. El alcance de las intervenciones sanitarias se documenta con sus propios registros y no se deduce de este porcentaje.",
  },
} satisfies Record<string, IndicatorMeasureReference>;
