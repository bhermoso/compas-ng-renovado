# CONTRACT-LOCAL-HEALTH-PLAN-COMPILER

> COMPÁS — Contrato de producción del Plan Local de Salud
> Versión 2.2 — 2026-12-17. Estado: VIGENTE. El borrador sigue la estructura v3.1 del documento.
> Sustituye a la versión de 2026-06-28 y a sus revisiones, conservadas en
> `docs/historico/contratos-plan/`.
>
> Qué es el Plan y qué contiene lo regula `CONTRACT-LOCAL-HEALTH-PLAN-DOCUMENT`;
> este contrato regula cómo se produce. Los dos se leen juntos y no se solapan.

---

## 1. Qué se produce

COMPÁS produce tres representaciones del futuro Plan Local de Salud. Solo la tercera es institucional.

| Representación | Para qué | Implementación | Estado |
|---|---|---|---|
| Esbozo | Ver la forma que va tomando el Plan mientras se trabaja; su apartado 3 lista las prioridades del Grupo Motor | `LocalHealthPlanOutline` (pestaña «Plan Local de Salud», «Estructura y contenido del Plan») | Implementado |
| Borrador | Documento de trabajo completo para revisión del grupo, en pantalla, Word y PDF | `compileLocalHealthPlan` (estructura de `CONTRACT-LOCAL-HEALTH-PLAN-DOCUMENT` v3.1, desde el 11/12/2026) y `downloadInitialLocalHealthPlan`; `compileInitialLocalHealthPlan` queda como compilación anterior | Implementado |
| Documento institucional | Plan aprobado, congelado y versionado | `LocalHealthPlanDocument` | Tipo definido según la versión anterior; sin compilador |

Las tres leen lo mismo, la revisión vigente del Perfil, la decisión del Grupo Motor y el Plan de Acción validado, y ninguna escribe en el expediente.

---

## 2. Entradas

| Entrada | Fuente | Regla de lectura |
|---|---|---|
| Perfil vigente | `externalProfileLibrary` del municipio, revisión `activeId` | Solo la vigente (custodia §8.4). Lo descartado se rotula, no se suprime (§7.3). Si no hay revisión externa, el Perfil se declara no incorporado |
| Validación del Perfil | Estado de la revisión vigente y cambios de sus fuentes | Criterio de calidad que se declara; no bloquea (custodia §8.3) |
| Decisión del Grupo Motor | `deliberativePrioritySelection` del municipio | Se reproduce como está registrada. Si está desfasada respecto al Perfil vigente, se dice |
| Lectura con la que se decidió | `runtime.lectura` | Solo para dar título a las recomendaciones adoptadas |
| Plan de Acción validado | `latestValidatedPlan(validatedActionPlans)` | Última versión validada del municipio; los borradores no se leen |
| Actuaciones | Las que contiene el Plan de Acción validado (`traceabilityLinks`), tomadas de la agenda al validarlo | Agrupadas por indicador; no se atribuye a ninguna el resultado del indicador |
| Necesidades no abordadas y marco de evaluación | `PlanDocument.unaddressedNeeds` y `PlanDocument.evaluationFramework` | Se reproducen; su ausencia se declara |

El productor no lee el `EvidenceStore`, ni el repositorio documental, ni los motores de análisis, ni fuentes externas.

---

## 3. Borrador del Plan

1. **Requisito.** Solo exige un Plan de Acción validado del municipio (G-PLS-5). Sin él, no se genera y lo dice.
2. **Apartados.** Los del §3 de `CONTRACT-LOCAL-HEALTH-PLAN-DOCUMENT`. El capítulo 5 integra el cuadro de mando integral; el 6 reúne gobernanza, participación, seguimiento y evaluación. La estructura metodológica se comparte con el esbozo y cita el Manual RELAS de 2023. Se consignan únicamente hitos registrados (aprobación del Perfil por el Grupo Motor, decisión de priorización y validación del Plan de Acción); los acuerdos locales ausentes se declaran pendientes. Las agendas se mantienen como anexos.
3. **Prioridades.** El apartado «3. Prioridades del Grupo Motor» reproduce la decisión registrada en «Priorización»: quién la registró y cuándo, con la modalidad de la priorización; las líneas adoptadas, con las recomendaciones del Perfil en que se apoyan cuando se citan; la motivación de la decisión y la influencia de profesionales y ciudadanía. Una decisión anterior al 08/12/2026 se reproduce como se registró (recomendaciones elegidas y prioridades propias) y se indica que falta decidir las líneas adoptadas. Si la decisión está desfasada, lo dice; si no hay decisión, dice «El Grupo Motor no ha registrado su decisión en «Priorización»» y no toma prioridades de otra parte.
4. **Identificación.** Se rotula BORRADOR y el apartado de versiones registra la revisión del Perfil, la fecha del Plan de Acción validado y quién lo validó.
5. **Vigencia.** El modelo generado se conserva en memoria para consultarlo y descargarlo; no se guardan copias en el expediente. Si cambian las fuentes, hay que generarlo de nuevo antes de descargar.
6. **Mismo documento.** Pantalla, Word y PDF salen del mismo modelo.
7. **No institucional.** El borrador no satisface ni elude los requisitos del documento institucional.

---

## 4. Documento institucional

Pendiente de implementar. Cuando se implemente:

1. Comprobará los requisitos del §5 de `CONTRACT-LOCAL-HEALTH-PLAN-DOCUMENT` y devolverá, si falla alguno, la lista con su código y un mensaje legible, sin lanzar excepciones.
2. Producirá un `LocalHealthPlanDocument` congelado (`isCongealed: true`), con versión PLS/v{N+1} y un `CompilationManifest` que identifique las versiones de origen.
3. Se conservará acumulado por municipio; el anterior queda como sustituido. Si el documento completo no cabe en la persistencia, se guardan sus metadatos y el documento se descarga.
4. Saldrá del mismo modelo en pantalla, Word y PDF.

El tipo `LocalHealthPlanDocument` conserva los apartados de la versión anterior (resumen ejecutivo, marco institucional, contexto territorial, diagnóstico por referencia al PSL-C, articulación institucional). Antes de implementar el compilador debe redefinirse según el §4 de `CONTRACT-LOCAL-HEALTH-PLAN-DOCUMENT`.

---

## 5. Invariantes

- **I-PLSC-1.** Producir el Plan no modifica el expediente.
- **I-PLSC-2.** Ninguna representación genera ni completa contenido del Perfil, de la decisión del Grupo Motor ni del Plan de Acción: los reproduce.
- **I-PLSC-3.** Solo se lee la revisión vigente del Perfil y la última versión validada del Plan de Acción.
- **I-PLSC-4.** Las prioridades proceden solo de la decisión del Grupo Motor.
- **I-PLSC-5.** La validación del Perfil se declara; nunca se simula.
- **I-PLSC-6.** El documento institucional tiene `isCongealed: true` como tipo literal.

---

## 6. Desajustes conocidos

| Dónde | Desajuste | Corrección prevista |
|---|---|---|
| `LocalHealthPlanDocument` | Apartados de la versión anterior | Redefinir antes de implementar el compilador (§4) |
| Respaldo al Perfil generado | Si no hay revisión externa, el borrador puede leer `validatedPSL` y `compiledProfiles` | Retirar en la fase 5, con el generador |

---

## 7. Relaciones

- `CONTRACT-LOCAL-HEALTH-PLAN-DOCUMENT`: qué es el Plan y qué contiene.
- `CONTRACT-PROFILE-PRODUCTION-AND-CUSTODY`: revisión vigente, elección, validación.
- `CONTRACT-DELIBERATIVE-PRIORITISATION`: decisión del Grupo Motor.
- `CONTRACT-ACTION-PLAN-CATALOG` y `CONTRACT-AGENDA-ACTUATIONS`: Plan de Acción y actuaciones.
- `CONTRACT-INSTITUTIONAL-LIFECYCLE`: aprobación.
- `CONTRACT-EVALUATION`: marco de evaluación.

---

## Registro de revisiones

| Fecha | Versión | Cambio |
|---|---|---|
| 2026-06-28 | 1 | Contrato inicial del compilador terminal sobre el Perfil generado y el PSL-C |
| 2026-09-25 | 1 rev. | Esbozo como proyección previa |
| 2026-09-28 | 1 rev. | Compilación inicial para revisión |
| 2026-11-28 | 1 rev. | Prioridades del Grupo Motor en el borrador; nota v3 en la cabecera |
| 2026-11-29 | 2.0 | Reescritura conforme al contrato metodológico v3.1.0: tres representaciones, entradas vigentes, desajustes conocidos |
| 2026-11-29 | 2.0 | Aprobado por el responsable |
| 2026-11-29 | 2.0 | Corregidos dos desajustes del §6: prioridades del esbozo y redacción de las actuaciones en el borrador |
