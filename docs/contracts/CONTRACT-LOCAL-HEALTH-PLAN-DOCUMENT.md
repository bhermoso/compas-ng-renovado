# CONTRACT-LOCAL-HEALTH-PLAN-DOCUMENT

> COMPÁS — Contrato del Plan Local de Salud como documento oficial
> Versión 3.0 — 2026-12-11. Estado: VIGENTE (decisión del responsable del 2026-12-11).
> Sustituye a la versión 2.0 (2026-11-29), conservada en `docs/historico/contratos-plan/`.
>
> Se alinea con el contrato metodológico del Perfil v3.4.0 y con
> `CONTRACT-PROFILE-PRODUCTION-AND-CUSTODY`. Cómo se produce lo regula
> `CONTRACT-LOCAL-HEALTH-PLAN-COMPILER`.

---

## 1. Naturaleza

El Plan Local de Salud es el documento oficial con el que un municipio formaliza, para un periodo, qué ha decidido abordar para mejorar la salud de su población, cómo lo hará y cómo sabrá si mejora. Es un compromiso explícito y verificable: un plan que no puede evaluarse es una declaración, no un plan.

No es una sucesión de indicadores ni una reproducción del Perfil. El Perfil, el Plan de Acción y las agendas son instrumentos distintos; el Plan Local de Salud los sintetiza en un documento que pueda leer y aprobar el órgano municipal. Motivo del cambio de versión: el borrador de la v2.0 reproducía el Perfil entero, volcaba el Plan de Acción como lista de frases y metía las actuaciones en el cuerpo (decisiones del responsable del 10 y el 11/12/2026).

---

## 2. Lugar en la cadena

COMPÁS no redacta afirmaciones nuevas: selecciona, ordena y presenta lo que cada eslabón ha decidido o validado (Alcance, Art. 16), con su autoría.

| Eslabón | Autoría | Lo que el Plan recoge |
|---|---|---|
| Perfil de Salud Local | Equipo redactor; elección y validación del equipo técnico | Síntesis: cifras clave e indicadores del panel, activos y priorización ciudadana; conclusiones y recomendaciones elegidas |
| Priorización | Grupo Motor | Su decisión: fecha, modalidad, líneas adoptadas y recomendaciones en que se apoyan; necesidades que no se abordan |
| Plan de Acción | Grupo Motor, con el equipo técnico | La versión validada, línea a línea: objetivo estratégico, objetivos generales y específicos, indicadores con su ficha |
| Agendas anuales | Entidades responsables | Anexo A, año a año, a fecha de corte |
| Evaluación | `CONTRACT-EVALUATION` | Criterio semafórico respecto al punto de partida, momentos, responsable y preguntas |
| Aprobación | Órgano municipal | Fecha, órgano y referencia del acuerdo |

---

## 3. Estructura del documento

Pantalla, Word y PDF son el mismo documento (Art. 17 bis). Extensión del cuerpo: entre 12 y 15 páginas; los anexos crecen con el Plan.

| N.º | Apartado | Contenido | Procedencia |
|---|---|---|---|
| — | Portada | «Plan Local de Salud de {municipio} {periodo}», caja de logos, versión, fecha y estado (borrador o aprobado, con órgano y fecha del acuerdo) | Expediente |
| — | Presentación | Presentación institucional, firmada por la alcaldía | Redacción humana |
| 1 | El Plan de un vistazo | Una lámina: las líneas adoptadas con su objetivo estratégico, el número de objetivos e indicadores, el periodo y quién lo decidió y cuándo | Plan de Acción y decisión del Grupo Motor |
| 2 | De dónde partimos | Síntesis visual del Perfil vigente: resumen, cifras clave, indicadores del panel (hasta cuatro por ámbito, escala municipal), activos de Localiza Salud y lo que prioriza la ciudadanía. Remite al Perfil completo, que se publica aparte | Perfil vigente y expediente |
| 3 | Qué concluye y qué recomienda el Perfil | Lectura de conjunto; conclusiones elegidas (título y primer párrafo, literales); recomendaciones elegidas, agrupadas en Conocer, Contrastar y Abordar | Perfil vigente |
| 4 | Qué hemos priorizado | Decisión del Grupo Motor; tabla de la recomendación a la línea que la recoge; necesidades que no se abordan en este ciclo, con su justificación | Decisión del Grupo Motor y Plan de Acción |
| 5 | El Plan de Acción | Por cada línea: objetivo estratégico, a qué responde del Perfil y su procedencia; por cada objetivo general, una tabla con un objetivo específico por fila y su indicador, fuente o instrumento, línea de base y periodicidad. Sin metas | Plan de Acción validado y fichas de indicador |
| 6 | Cómo sabremos si avanzamos | El Plan no fija metas: cada indicador se valora respecto a su punto de partida (mejora, se mantiene, empeora). Momentos, responsable y preguntas de evaluación | Marco de evaluación del Plan de Acción |
| 7 | Gobernanza y seguimiento | Composición del Grupo Motor, seguimiento y memoria del proceso | Redacción humana |
| A | Agendas anuales | Una tabla por año (2027, 2028…): entorno, actuación, responsable, plazo, recurso, indicador al que contribuye y estado. Lectura a fecha de corte | Agenda |
| B | Trazabilidad | Línea, objetivo general, objetivo específico, indicador y recomendación del Perfil de origen | Plan de Acción validado |
| C | Versiones utilizadas | Revisión del Perfil, decisión del Grupo Motor, versión del Plan de Acción, fecha de corte de la agenda y de compilación | Expediente |
| D | Fuentes y bibliografía básica | Marco estratégico común registrado en COMPÁS y referencias de base sobre determinantes, desigualdades, salutogénesis y activos | COMPÁS |

Lo descartado por el equipo técnico no aparece si el Perfil está validado; si no lo está, se rotula como descartado. Las actuaciones que ya garantiza el Sistema Sanitario Público de Andalucía se presentan como capacidades existentes, no como compromisos nuevos.

---

## 4. Requisitos

| Código | Requisito | Efecto |
|---|---|---|
| G-PLS-1 | Hay un Perfil vigente cargado | Bloquea |
| G-PLS-2 | Hay una versión validada del Plan de Acción | Bloquea |
| G-PLS-3 | Propuestas del Perfil sin resolver por el equipo técnico | Se declara como pendiente |
| G-PLS-4 | Decisión del Grupo Motor registrada y vigente respecto al Perfil | Se declara como pendiente |
| G-PLS-5 | Ficha de cada indicador con instrumento, periodicidad y línea de base | Se declara como pendiente |
| G-PLS-6 | Marco de evaluación | Se declara como pendiente |
| G-PLS-7 | Presentación institucional y gobernanza redactadas | Se declara como pendiente |
| G-PLS-8 | Aprobación del órgano municipal | Se declara en la portada |

Mientras haya pendientes, el documento se presenta como «Borrador para revisión del Grupo Motor» y la pantalla los enumera. La validación del Perfil es criterio de calidad, no candado: el documento dice si está validado.

---

## 5. Contenido humano

El sistema no genera ni completa: la presentación institucional; la gobernanza y la memoria del proceso; la decisión del Grupo Motor y su motivación; la justificación de las necesidades que no se abordan; las conclusiones y recomendaciones del Perfil; las preguntas de evaluación; los responsables, plazos y recursos de las agendas; la aprobación.

---

## 6. Invariantes

- **I-PLS-1.** El Plan sintetiza el Perfil vigente y remite a él; no lo reproduce entero ni lo reescribe.
- **I-PLS-2.** Las prioridades del Plan son las del Grupo Motor.
- **I-PLS-3.** El Plan de Acción del documento es la versión validada, con su estructura de líneas, objetivos e indicadores.
- **I-PLS-4.** Las actuaciones no están en el cuerpo del Plan: están en las agendas anuales, en anexo, y no se les atribuye el resultado de un indicador.
- **I-PLS-5.** El Plan no fija metas: evalúa cada indicador respecto a su punto de partida.
- **I-PLS-6.** Compilar no modifica el expediente.
- **I-PLS-7.** El documento no muestra información técnica interna fuera del anexo de versiones.

---

## 7. Pendientes

| Pendiente | Qué desbloquea |
|---|---|
| Registro de la aprobación del órgano municipal | Portada del documento aprobado y versión PLS/vN congelada |
| Caja de logos y estética COMPÁS en Word y PDF | Paridad visual con la pantalla |
| Paneles gráficos de la síntesis del Perfil (pirámide, mapa de secciones) | Capítulo 2 plenamente infográfico |

---

## Registro de revisiones

| Fecha | Versión | Cambio |
|---|---|---|
| 2026-06-28 | 1 | Contrato inicial sobre el Perfil generado y su versión compilada (PSL-C) |
| 2026-09-25 | 1 rev. | Esbozo evolutivo del Plan |
| 2026-10-19 | 1 rev. | Plan de Acción y actuaciones, dos instrumentos |
| 2026-11-28 | 1 rev. | Nota v3 en la cabecera |
| 2026-11-29 | 2.0 | Reescritura conforme al contrato metodológico v3.1.0: Perfil vigente cargado, decisión del Grupo Motor, actuaciones de la agenda; requisitos redefinidos |
| 2026-11-29 | 2.0 | Aprobado por el responsable |
| 2026-12-11 | 3.0 | Documento oficial: síntesis del Perfil, conclusiones y recomendaciones, priorización, Plan de Acción línea a línea con indicadores en tabla, evaluación semafórica sin metas, gobernanza; agendas anuales en anexo. Decisión del responsable: «el plan es el plan» |
