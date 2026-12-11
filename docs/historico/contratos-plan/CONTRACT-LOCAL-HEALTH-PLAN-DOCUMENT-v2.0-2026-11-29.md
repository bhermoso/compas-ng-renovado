# CONTRACT-LOCAL-HEALTH-PLAN-DOCUMENT

> COMPÁS — Contrato del Plan Local de Salud como documento institucional
> Versión 2.0 — 2026-11-29. Estado: VIGENTE (aprobado por el responsable el 2026-11-29).
> Sustituye a la versión de 2026-06-28 y a sus revisiones, conservadas en
> `docs/historico/contratos-plan/`.
>
> Se alinea con el contrato metodológico del Perfil v3.1.0 (2026-11-28) y con
> `CONTRACT-PROFILE-PRODUCTION-AND-CUSTODY` v1.1. Lo que produce el documento
> lo regula `CONTRACT-LOCAL-HEALTH-PLAN-COMPILER`.

---

## 1. Naturaleza

El Plan Local de Salud es el instrumento con el que un municipio formaliza compromisos explícitos y verificables para mejorar la salud de su población en un periodo definido.

- **Compromiso.** No es un estudio ni un análisis: vincula a quienes lo aprueban.
- **Explícito.** Cada línea, objetivo, indicador, actuación y responsable está nombrado con precisión suficiente para evaluarlo.
- **Verificable.** Define desde su origen los criterios con los que se juzgará su cumplimiento.

Un plan que no puede evaluarse es una declaración, no un plan.

---

## 2. Lugar en la cadena

El Plan Local de Salud no produce contenido propio: reúne, en el orden de la cadena del Art. 16 bis del contrato metodológico, lo que cada eslabón ha decidido y quién lo ha decidido.

| Eslabón | Autoría | Lo que el Plan recoge | Lo que no hace |
|---|---|---|---|
| Perfil de Salud Local | Equipo redactor; elección y validación del equipo técnico | La revisión vigente, con sus conclusiones y recomendaciones elegidas | No resume, no reinterpreta, no completa |
| Priorización | Grupo Motor | Su decisión registrada en «Priorización»: modalidad, líneas adoptadas y, si se citan, las recomendaciones del Perfil en que se apoyan | No deduce prioridades del Perfil ni de la consulta ciudadana |
| Plan de Acción | Grupo Motor, con el equipo técnico | Líneas, objetivos e indicadores de la versión validada, con su medición, su línea de base y su meta | No incluye actuaciones |
| Agenda anual | Entidades responsables | Actuaciones con responsable, plazo y recurso, y el indicador al que declaran contribuir | No atribuye el resultado de un indicador a una actuación |
| Evaluación | Según `CONTRACT-EVALUATION` | El marco de evaluación: preguntas, momentos y responsable | No evalúa |
| Aprobación | Órgano municipal | Fecha, órgano y referencia del acuerdo | No aprueba |

---

## 3. Objetos

Ninguno sustituye a otro.

| Objeto | Qué es | Dónde está |
|---|---|---|
| Perfil vigente | Revisión cargada que el expediente declara vigente, con las elecciones del equipo técnico | `externalProfileLibrary`, `ExternalHealthProfile.choices` |
| Decisión del Grupo Motor | Registro de la priorización | `DeliberativePrioritySelection` |
| Plan de Acción validado | Última versión guardada como validada | `PlanDocument` con `status: "validated"` |
| Actuaciones de la agenda | Registro de ejecución por entornos | `AgendaActuation` |
| Esbozo del Plan | Proyección de trabajo que se recalcula con el expediente | `LocalHealthPlanOutline` |
| Borrador del Plan | Documento de trabajo generado a demanda, no institucional | `compileInitialLocalHealthPlan` |
| Plan Local de Salud | Documento institucional congelado | `LocalHealthPlanDocument` (tipo definido; sin compilador) |

El esbozo y el borrador no son el Plan: no admiten aprobación, no reciben versión PLS/vN y no satisfacen ningún requisito del §5 por existir.

### 3.1 bis Plan de Acción y actuaciones: dos instrumentos

Se conserva el número de la versión anterior porque lo cita el contrato metodológico del Perfil.

El Plan de Acción es la planificación estratégica: líneas, objetivos e indicadores con su medición. Las actuaciones (programas, talleres, caminatas…) y las agendas anuales son el instrumento de ejecución y se registran en la agenda. Desde el 2026-11-28 la ficha de cada indicador es solo de medición, y las actuaciones declaran en la agenda a qué indicador contribuyen (`CONTRACT-AGENDA-ACTUATIONS` §4). Alimentan el resultado del indicador, pero no se sabe en qué medida contribuye cada una: el resultado se consolida por indicador y no se atribuye a actuaciones concretas. Este criterio difiere del de la guía rápida de planes locales de salud de la Junta de Andalucía (2014), que sitúa acciones y agendas dentro del Plan de Acción.

---

## 4. Estructura del documento

Pantalla, Word y PDF son el mismo documento (como el Perfil, Art. 17 bis).

| N.º | Apartado | Contenido | Procedencia |
|---|---|---|---|
| — | Portada | Municipio, periodo, versión, fecha, estado (borrador o aprobado) | Expediente |
| — | Resumen ejecutivo | Síntesis para el lector político, primera sección del documento y nunca documento aparte | Redacción humana; el sistema no la genera |
| 1 | Identidad y alcance | Qué es el documento y qué versiones reúne; criterio de calidad «Perfil validado» | Expediente |
| 2 | Perfil de Salud Local | La revisión vigente. Lo descartado por el equipo técnico se rotula y no se suprime (custodia §7.3); la versión institucional es la revisión que solo contiene lo elegido | Perfil vigente |
| 3 | Prioridades del Grupo Motor | Quién decidió y cuándo, y con qué modalidad; líneas adoptadas, con las recomendaciones del Perfil en que se apoyan cuando se citan; motivación de la decisión e influencia de profesionales y ciudadanía. Si la decisión es anterior al Perfil vigente, se dice | Decisión del Grupo Motor |
| 4 | Plan de Acción | Líneas, objetivos generales y específicos e indicadores con su medición, línea de base y meta | Plan de Acción validado |
| 5 | Actuaciones y agenda | Actuaciones agrupadas por indicador, con responsable, plazo y recurso | Agenda, en la versión que contenga el Plan de Acción validado |
| 6 | Seguimiento y evaluación | Marco de evaluación y necesidades identificadas que no se abordan, con su justificación | Plan de Acción validado |
| 7 | Gobernanza y memoria del proceso | Grupo Motor, participación y seguimiento; quién participó y cómo se acordó | Redacción humana; el sistema no la genera |
| 8 | Versiones utilizadas | Identificador y fecha de cada versión de origen | Expediente |
| — | Nota de aprobación | Fecha, órgano y referencia del acuerdo | Registro humano |

El documento no incluye nombres de tipos, identificadores internos ni estructuras técnicas fuera del apartado 8. Las actuaciones que ya garantiza el Sistema Sanitario Público de Andalucía se presentan como capacidades existentes, no como compromisos nuevos del municipio.

---

## 5. Requisitos del documento institucional

Se conservan los códigos de la versión anterior; los que leían el Perfil generado se redefinen. «Bloquea» significa que sin ese requisito no se compila el documento institucional; «Se declara», que el documento dice si se cumple.

| Código | Requisito | Efecto | Estado |
|---|---|---|---|
| G-PLS-1 | Hay un Perfil vigente del municipio y todas sus propuestas están elegidas o descartadas | Bloquea | Elección implementada; no comprobada por un compilador |
| G-PLS-2 | El documento identifica la misma revisión vigente que la pestaña Perfil y el expediente (custodia §10) | Bloquea | Implementado en el borrador |
| G-PLS-3 | Hay una decisión del Grupo Motor registrada en «Priorización» | Bloquea | El borrador lo declara |
| G-PLS-4 | La decisión del Grupo Motor no ha quedado desfasada respecto al Perfil vigente | Bloquea | El borrador lo declara |
| G-PLS-5 | Hay un Plan de Acción validado | Bloquea | Implementado en el borrador |
| G-PLS-6 | Cada indicador tiene al menos una actuación de la agenda con responsable, plazo y recurso | Bloquea | Pendiente; la agenda no tiene acto de validación |
| G-PLS-7 | Las necesidades no abordadas están documentadas, aunque sea para declarar que no hay ninguna | Bloquea | Comprobación disponible en el Plan de Acción (`PlanDocument`) |
| G-PLS-8 | La aprobación institucional está registrada | Bloquea | Pendiente |
| G-PLS-9 | Validación del Perfil vigente y cambios de sus fuentes después de validarlo | Se declara (custodia §8.3) | Implementado en el borrador |
| G-PLS-10 | El marco de evaluación tiene preguntas, momentos y responsable | Bloquea | Comprobación disponible en el Plan de Acción |

La validación del Perfil es criterio de calidad, no candado: el documento declara si la revisión vigente estaba validada y, si no, dice «no validado». No se simula.

---

## 6. Contenido humano

El sistema no genera ni completa:

- la aprobación del Plan por el órgano municipal;
- los compromisos: responsables con nombre y cargo, plazos reales y recursos asignados;
- la decisión del Grupo Motor y su motivación;
- la justificación de las necesidades que no se abordan;
- las conclusiones y recomendaciones del Perfil, que proceden de su equipo redactor;
- las preguntas de evaluación;
- la memoria del proceso participativo.

---

## 7. Congelación y versiones

1. El documento institucional queda congelado al compilarse (`isCongealed: true`). Si el plan cambia, se abre un ciclo nuevo.
2. Cada ciclo produce un documento nuevo (PLS/v1, PLS/v2…); el anterior se conserva como sustituido.
3. El documento identifica la revisión del Perfil, la decisión del Grupo Motor y la versión del Plan de Acción que reúne.
4. Si después cambian el Perfil, la decisión o el Plan, el documento compilado no cambia. Reabrir el ciclo es una decisión humana.

---

## 8. Exclusiones

El Plan Local de Salud no es el Perfil, ni el Plan de Acción, ni la agenda, ni el Informe de Salud, ni una salida automática del sistema. COMPÁS reúne lo decidido; el Grupo Motor y el órgano municipal deciden.

---

## 9. Invariantes

- **I-PLS-1.** El Plan no sustituye al Perfil ni lo reescribe: lo reproduce en su revisión vigente.
- **I-PLS-2.** Las prioridades del Plan son las del Grupo Motor. Una prioridad que no procede del Perfil figura como propia, con su origen y su motivación.
- **I-PLS-3.** El Plan de Acción del documento es la versión validada, no un borrador.
- **I-PLS-4.** El Plan documenta las necesidades que no aborda.
- **I-PLS-5.** La aprobación es un acto humano externo: COMPÁS la registra, no la produce.
- **I-PLS-6.** Compilar no modifica el expediente.
- **I-PLS-7.** Cada actuación puede rastrearse hasta su indicador, su objetivo, su línea, la prioridad del Grupo Motor y, si procede de él, la recomendación del Perfil.
- **I-PLS-8.** El documento no muestra información técnica interna fuera del apartado de versiones.
- **I-PLS-9.** Las actuaciones ya garantizadas por el sistema sanitario público se presentan como referencias.

---

## 10. Relación con la evaluación

El Plan cierra la planificación y abre la evaluación, que regula `CONTRACT-EVALUATION` (implementación pendiente). Desde su compilación debe contener lo que hará posible evaluarlo: indicadores con línea de base, preguntas de evaluación, momentos de medición y responsable. Cómo alimentará la evaluación el diagnóstico del ciclo siguiente queda sin diseñar (hueco H-8).

---

## 11. Pendientes

| Pendiente | Qué desbloquea |
|---|---|
| Compilador del documento institucional | §5 completo, versiones PLS/vN, congelación |
| Acto de validación de la agenda, o decisión de que no lo necesita | G-PLS-6 |
| Registro de la aprobación institucional del Plan | G-PLS-8 y nota de aprobación |
| Resumen ejecutivo y apartado 7, gobernanza y memoria | Documento completo |
| Articulación con las estrategias (EPVSA, ESCA, RELAS) a partir de las líneas del catálogo | Apartado propio, si el responsable lo decide |

---

## 12. Relaciones

| Contrato | Relación |
|---|---|
| `CONTRACT-LOCAL-HEALTH-PROFILE-METHODOLOGY` | Cadena (Art. 16 bis), menú elegible (Art. 16 ter), modelo canónico único (Art. 17 bis) |
| `CONTRACT-PROFILE-PRODUCTION-AND-CUSTODY` | Revisión vigente, elección (§7), validación como criterio de calidad (§8), identidad de la revisión (§10) |
| `CONTRACT-DELIBERATIVE-PRIORITISATION` | Decisión del Grupo Motor |
| `CONTRACT-ACTION-PLAN-CATALOG` | Líneas, objetivos e indicadores |
| `CONTRACT-AGENDA-ACTUATIONS` | Actuaciones y su indicador (§4) |
| `CONTRACT-EVALUATION` | Marco de evaluación |
| `CONTRACT-INSTITUTIONAL-LIFECYCLE` | Estados y registros de aprobación |
| `CONTRACT-LOCAL-HEALTH-PLAN-COMPILER` | Cómo se produce el documento |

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
