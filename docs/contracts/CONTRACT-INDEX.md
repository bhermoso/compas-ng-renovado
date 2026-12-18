# CONTRACT-INDEX — Índice maestro de contratos arquitectónicos

> COMPÁS NG — Referencia de arquitectura contractual
> Última actualización: 2026-11-23 — reforma de los contratos del Perfil: cuatro documentos vigentes; los demás, a `docs/historico/contratos-perfil/`

Este documento es la puerta de entrada a la arquitectura contractual de COMPÁS NG.
No duplica contenido de los contratos. Cada entrada contiene: propósito, alcance, estado y relaciones.

---

## Cómo usar este índice

Los contratos se ordenan por **nivel arquitectónico**, de infraestructura base a motores superiores.

**Estados posibles:**
- `VIGENTE` — Implementado y en producción. Modificar solo con revisión explícita.
- `CONCEPTUAL` — Diseñado pero sin implementación activa. Define el qué, no el cómo.
- `FUTURO` — Investiga o reserva una línea para sprints posteriores.
- `LEGACY` — Conservado como registro histórico o compatibilidad, pero no como ruta canónica visible.
- `ARCHIVADO` — Supersedido por otro contrato vigente. No usar como base de implementación nueva.

---

## Nivel 1 — Repositorio y persistencia

### CONTRACT-REPOSITORY
**Estado:** VIGENTE — revisado 2026-07-07

Contrato del Repositorio Documental Municipal (`MunicipalDocumentRepository`). Define los 12 tipos de documento (`DocumentKind`, incluido `strategic-framework` añadido en Sprint 3), el ciclo de vida de un documento y la regla de trazabilidad. Incluye reglas de visibilidad en el selector documental: `community-asset` es tipo interno/legado (no visible); `localiza-salud` es la vía visible única para activos; `eas-variable` y `cmi-indicator` no están expuestos sin parser real; `other` no se expone como opción cómoda. `health-report` admite DOCX y PDF; `canGenerateEvidence = false`; no genera EvidenceAtom (D-HR-01).

**Productores:** UI (carga de documentos por el equipo técnico).
**Consumidores:** EvidenceStore, MIT.
**Relacionado con:** CONTRACT-EVIDENCE, CONTRACT-PERSISTENCE.

---

### CONTRACT-PERSISTENCE
**Estado:** VIGENTE

Contrato de persistencia y rehidratación del workspace municipal en localStorage. Define el esquema de serialización (versión 1.0.0), las reglas de migración inline y las garantías de consistencia al recargar.

**Productores:** `LocalStorageWorkspacePersistence`.
**Consumidores:** UI (rehidratación al arrancar).
**Relacionado con:** CONTRACT-REPOSITORY.

---

### CONTRACT-PROFILE-UPDATER
**Estado:** VIGENTE — 1.3.0, 2026-11-24

Actualizador de perfiles: aplica cambios declarados (rótulos del modelo, páginas de datos compiladas desde la estadística territorial, indicadores de la descarga, cifras enlazadas y condiciones, paquetes de texto redactados fuera de COMPÁS) al Perfil vigente de cualquier expediente y crea en cada uno una revisión en revisión. Mantiene el resumen, las conclusiones y las recomendaciones del paquete derivados del texto; una corrección sin cambio de texto sube solo el número de corrección. Registra sus cambios en el historial de la revisión, fuera del texto del Perfil. No redacta conclusiones.

**Relacionado con:** CONTRACT-LOCAL-HEALTH-PROFILE-METHODOLOGY (Art. 4 quater, 17 ter), CONTRACT-TERRITORIAL-STATISTICS, CONTRACT-EXTERNAL-PSL-FIDELITY-AND-PUBLICATION (histórico).

---

### CONTRACT-TERRITORIAL-STATISTICS
**Estado:** VIGENTE — 1.3.0, 2026-11-23

Búsqueda, descarga, conservación e integración de la estadística territorial oficial (Atlas de Renta y Censo anual del INE; BADEA y malla de 250 m del IECA) para los indicadores de determinantes sociales y desigualdad del Art. 17 quater. Catálogo de 37 indicadores con ficha; regla del valor literal, secreto estadístico y derivados declarados; comparadores solo publicados; una sola instantánea inmutable en el expediente, la última guardada; paquete para la revisión con cobertura frente al Perfil vigente. No modifica el Perfil vigente ni genera evidencia.

**Productores:** panel «Estadística territorial» del expediente.
**Consumidores:** equipo redactor de la revisión del Perfil.
**Relacionado con:** CONTRACT-LOCAL-HEALTH-PROFILE-METHODOLOGY (Art. 17 quater), CONTRACT-EXTERNAL-PSL-FIDELITY-AND-PUBLICATION (histórico), CONTRACT-SOURCE-CAPABILITY-MATRIX.

---

## Nivel 1 tardío — Evidencia estructurada

### CONTRACT-EVIDENCE
**Estado:** VIGENTE — revisado 2026-07-07

Contrato de `EvidenceAtom`, `EvidenceStore` y `EvidenceStoreIntegrityGuard`. Define los tipos de átomo (`EvidenceAtomKind`), los niveles de confianza, la clave estable de deduplicación, y las 5 reglas de integridad (A–E) que el Guard aplica antes de exponer el store al MIT. Incluye la tabla actualizada de `EvidenceOrigin` con `territorial-documentation`, `qualitative-material` y `strategic-framework`. `health-report` se mantiene como origen reconocido en el tipo pero **no genera EvidenceAtom en el flujo activo del producto** (D-HR-01 resuelta; §5.1 actualizado).

**Productores:** Parsers de estudios complementarios, cargadores del selector documental.
**Consumidores:** MIT, PSL.
**Relacionado con:** CONTRACT-COMPLEMENTARY-STUDIES, CONTRACT-EVIDENCE-QUALITY, CONTRACT-MIT-PSL (histórico), CONTRACT-EVIDENCE-GROUPING.

---

### CONTRACT-COMPLEMENTARY-STUDIES
**Estado:** VIGENTE — revisado 2026-07-13

Contrato de los estudios complementarios como pipeline. Define el flujo canónico (CSV → Parser → Study → EvidenceAtoms → EvidenceStore), los 13 instrumentos vigentes (7 EAS + 6 REDCap municipales), los invariantes de aislamiento municipal y la regla de no almacenamiento de registros individuales. H-01 cerrado: todos los instrumentos tienen `MethodologicalModule` en el registry.

**Productores:** Parsers CSV (IBSE, DUKE-EAS, PREDIMED-EAS, SF-12 EAS, Sueño EAS, CAGE-EAS, IPAQ-EAS, AUDIT-C, GHQ-12, PHQ-9, PSQI, Fagerström, SBQ).
**Consumidores:** EvidenceStore, CONTRACT-SCALE-PANELS (gramática visual).
**Relacionado con:** CONTRACT-SCALE-PANELS, CONTRACT-EVIDENCE.

---

### CONTRACT-SCALE-PANELS
**Estado:** VIGENTE

Gramática editorial de los paneles de estudios complementarios. Distingue tres categorías: bloques obligatorios en UI (metadatos, barras, referencias, recordatorio), bloques condicionales (interpretación asistida, cautelas) y bloques de referencia de sistema (identidad, integraciones). Define también para qué instrumentos aplica la interpretación asistida (solo IBSE entre los actuales).

**Productores:** Paneles React (IBSEPanel, DUKEPanel, PREDIMEDPanel, SF12Panel, SuenoPanel, CAGEPanel, IPAQPanel, AUDITCPanel, GHQ12Panel, PHQ9Panel, PSQIPanel, FagerstromPanel, SBQPanel).
**Consumidores:** Equipo técnico (UI).
**Relacionado con:** CONTRACT-COMPLEMENTARY-STUDIES, CONTRACT-EVIDENCE-QUALITY.

---

### CONTRACT-EVIDENCE-QUALITY
**Estado:** VIGENTE

Define las cuatro dimensiones de calidad de la evidencia: documental, muestral, metodológica e inferencial. Establece cómo se mapean a `confidence: "high" | "medium" | "low" | "not-evaluable"` en EvidenceAtom y justifica mantener `kind: "sample-quality"` sin evolucionar a `EvidenceQualityAssessment` en Sprint 1.

**Productores:** Parsers de estudios (calculan confianza), CONTRACT-DYNAMIC-TRIPYRAMID (calidad muestral futura).
**Consumidores:** MIT (priorización por confianza), PSL (validación de capítulos).
**Relacionado con:** CONTRACT-EVIDENCE, CONTRACT-DYNAMIC-TRIPYRAMID, CONTRACT-SAM-ANY-SAMPLE.

---

### CONTRACT-SAM-ANY-SAMPLE
**Estado:** VIGENTE (entrada genérica) — creado 2026-10-19

Obliga a evaluar con `assessSample` toda muestra con sexo y edad, sea cual sea la herramienta que la produce. Fija las condiciones de evaluabilidad (sin padrón verificado no hay estimación ni imputación), lo que aporta cada productor y el estado de vinculación de cada uno (IBSE y priorización ciudadana vinculados; Gestor de Encuestas y CSV manual pendientes).

**Productores:** IBSE, priorización ciudadana; pendientes Gestor de Encuestas y CSV manual.
**Consumidores:** Tripirámide SAM, Perfil de Salud Local.
**Relacionado con:** CONTRACT-DYNAMIC-TRIPYRAMID, CONTRACT-EVIDENCE-QUALITY.

---

### CONTRACT-EVIDENCE-GROUPING
**Estado:** CONCEPTUAL — creado 2026-10-19

Vista de presentación que agrupa los átomos en ocho dimensiones rotuladas «marco propio de COMPÁS», sin pesos ni puntuaciones. No sustituye las familias de evidencia del Art. 7 de la metodología. Declara vacía la dimensión sin dato en NG (Cuadro de Mando Integral) y deja «sin asignar» lo que no encaja (activos).

**Productores:** `groupEvidenceByTaxonomy` (función pura).
**Consumidores:** ninguno todavía.
**Relacionado con:** CONTRACT-EVIDENCE, CONTRACT-LOCAL-HEALTH-PROFILE-METHODOLOGY.

---

---

### CONTRACT-ACTUATION-TEMPLATES
**Estado:** CONCEPTUAL — creado 2026-10-20

Repositorio de actuaciones-tipo para la agenda: plantillas descriptivas (sin fechas, responsables ni resultados) que se adaptan a cada municipio por copia. Origen heredado del histórico (125 actuaciones, no verificado) y propias del equipo. Desde 2026-10-21 pueden llevar un vínculo potencial a objetivo e indicador, editable solo por el autor (§4 bis, I-ACT-TPL-5). Compartirlas entre municipios queda como decisión pendiente.

**Productores:** equipo técnico (actuaciones-tipo propias); catálogo heredado del histórico.
**Consumidores:** vista Agenda.
**Relacionado con:** CONTRACT-AGENDA-ACTUATIONS, CONTRACT-ACTION-PLAN-CATALOG.

---

### CONTRACT-AGENDA-ACTUATIONS
**Estado:** CONCEPTUAL — creado 2026-10-19

Registro de actuaciones por cuatro entornos (sanitario, comunitario, educativo, laboral) con ficha completa por bloques, alta manual y volcado desde el Plan de Acción. El bloque de resultado vive en el expediente y alimenta agenda y seguimiento y evaluación sin duplicarse. El sistema no genera actuaciones, trimestres ni prioridades.

**Productores:** equipo técnico (alta manual); volcado desde las actuaciones del Plan de Acción vigente; repositorio de actuaciones-tipo.
**Consumidores:** vista Agenda, vista Evaluación.
**Relacionado con:** CONTRACT-ACTION-PLAN-CATALOG, CONTRACT-LOCAL-HEALTH-PLAN-DOCUMENT, CONTRACT-INSTITUTIONAL-LIFECYCLE, CONTRACT-DYNAMIC-TRIPYRAMID, CONTRACT-ACTUATION-TEMPLATES.

---

### CONTRACT-SOURCE-CAPABILITY-MATRIX
**Estado:** VIGENTE — creado 2026-09-24

Matriz contractual de capacidades de fuente. Define qué tipos de información puede soportar, cargar e incorporar COMPÁS NG; qué ruta de entrada tienen; si son fuentes fijas o variables; si generan `EvidenceAtom`; qué papel desempeñan en la salida interpretativa COMPÁS y qué efecto tienen en el Perfil. Incluye la ruta para fuentes nuevas como ERACIS, estrategias autonómicas, planes estratégicos temáticos, estudios complementarios, activos, priorizaciones ciudadanas, documentación territorial, material cualitativo y evidencia longitudinal.

**Productores:** Repositorio Documental, parsers de estudios, cargadores de documentos, importadores GES/REDCap.
**Consumidores:** Perfil de Salud Local, compiladores documentales, equipo técnico.
**Relacionado con:** CONTRACT-REPOSITORY, CONTRACT-EVIDENCE, CONTRACT-COMPLEMENTARY-STUDIES, CONTRACT-LOCAL-HEALTH-PROFILE-METHODOLOGY.

---

## Nivel 1 tardío — Lectura clínico-asistencial UGC

> **Nota de estado (2026-07-13):** Las capas N1b y N3 (interpretación integrada) están implementadas
> en producción pero sin contrato independiente en el índice. Se documentan aquí como productores/consumidores
> dentro de los contratos vigentes. No requieren contratos nuevos en esta fase.

**N1b — Lectura clínico-asistencial por UGC** (`src/application/ugc-clinical-assistance/`):
productor `buildUGCClinicalAssistanceReading(workspace)` — extrae 384 señales de los informes Vigía
(fuentes `territorial-documentation` con `sourceText`). NO crea EvidenceAtoms. Consume: `MunicipalityWorkspace`.
Es producido por `buildDiagnosticAnswers` → `answers.ugcAssistanceQuestions` y consumido por `integratedInterpretation`
únicamente como preguntas de contraste (gate «solo preguntas»).

**N3 — Interpretación integrada** (`src/application/health-profile/integratedInterpretation.ts`):
productor `buildIntegratedInterpretation(answers)` — genera `IntegratedInterpretation` con unidades por tema
cruzando señales N1a + N2 + determinantes + desigualdades + capacidades + conocimiento humano.
Consumido por `buildProfileIntegratedEditorialView` como fuente principal de `territorialReadings` (N4).

---

## Nivel 2 — Interpretación territorial

### CONTRACT-INTERPRETATION
**Estado:** VIGENTE

Contrato de qué significa "interpretar" dentro de COMPÁS NG. Define los límites epistemológicos del sistema: qué constituye una interpretación válida, qué nunca lo constituye, y la distinción entre interpretación asistida y decisión territorial.

**Productores:** No tiene productor de código directo (es un contrato normativo).
**Consumidores:** MIT, PSL, equipo técnico como referencia.
**Relacionado con:** CONTRACT-MIT-PSL (histórico).

---

## Metodología del Perfil de Salud Local

### CONTRACT-LOCAL-HEALTH-PROFILE-METHODOLOGY
**Estado:** VIGENTE — versión 3.0.1 (2026-11-24). Contrato rector del Perfil.

Qué es el Perfil de Salud Local, qué puede afirmar, cómo se estructura y cuándo es aceptable. Rige el Perfil de COMPÁS lo redacte quien lo redacte: quien redacta propone, el equipo técnico valida y COMPÁS conserva, muestra y comprueba. Estructura de seis páginas de datos y cuerpo de siete apartados (Art. 16 quater, 17 ter); recomendaciones Conocer, Contrastar y Abordar (Art. 8 quater); conclusiones y recomendaciones aceptadas con la validación, sin menú de elección (Art. 16 ter, v3.5.0); clasificación única de las afirmaciones por los tipos del Art. 8 y los grados del Art. 8 bis; Localiza Salud, fuente exclusiva de activos (Art. 9); la priorización y el Plan leen solo el Perfil vigente (Art. 16 bis).

**Relacionado con:** CONTRACT-PROFILE-PRODUCTION-AND-CUSTODY, CONTRACT-PROFILE-UPDATER, guía de escritura, CONTRACT-SOURCE-CAPABILITY-MATRIX, CONTRACT-TERRITORIAL-STATISTICS, CONTRACT-LOCAL-HEALTH-PLAN-DOCUMENT.

---


### CONTRACT-ASSET-CAPACITY
**Estado:** VIGENTE — versión 1.0 (2026-12-09), certificado por el responsable; implementación por partes.

Desarrolla en COMPÁS los Art. 9, 9 bis y 9 ter del contrato metodológico: registro de candidatos pendientes de alta en Localiza Salud, conexión declarada entre activo y determinante o tema, su paso al encargo externo y a la auditoría del Perfil, y mapeo de activos sobre las líneas priorizadas. No registra ni valida recursos en Localiza ni infiere conexiones.
### CONTRACT-PROFILE-PRODUCTION-AND-CUSTODY
**Estado:** VIGENTE — versión 1.0 (2026-11-23), aprobado por el responsable.

Cómo llega un Perfil a COMPÁS y qué ocurre con él: encargo, paquete de entrega (PDF, JSON `compas-profile-package/v1` y acta), carga y custodia del original, cotejo entre representaciones, menú de elección, validación como criterio de calidad y publicación. Integra el antiguo contrato externo, la guía de entrega, EXTERNAL-PROFILE y el criterio «Perfil validado».

**Relacionado con:** CONTRACT-LOCAL-HEALTH-PROFILE-METHODOLOGY, CONTRACT-PROFILE-UPDATER, CONTRACT-REPOSITORY, CONTRACT-PERSISTENCE.

---

### Guía de escritura del Perfil (`docs/guides/GUIA-ESCRITURA-PERFIL.md`)
**Estado:** VIGENTE — versión 1.0 (2026-11-23).

Cómo se escribe el Perfil: lector, voz, prosa, citas, qué va al anexo y comprobación antes de entregar. Procede del §0 del antiguo contrato de escritura y de las referencias del antiguo marco científico.

---

### Contratos del Perfil pasados a histórico (2026-11-23)

En `docs/historico/contratos-perfil/`, como historial y sin vigencia: CONTRACT-PSL-COMPAS (Producto 3), CONTRACT-MIT-PSL, CONTRACT-LOCAL-HEALTH-PROFILE-COMPILER, CONTRACT-EXTERNAL-PSL-FIDELITY-AND-PUBLICATION, CONTRACT-PROFILE-VALIDATION-QUALITY, PROFILE-WRITING-CONTRACT, PROFILE-VISUAL-CONTRACT, PROFILE-SCIENTIFIC-FRAMEWORK, EXTERNAL-PROFILE y ENTREGA-PERFIL-EXTERNO. Describían el Perfil que COMPÁS generaba antes del 29/10/2026 o se han integrado en los contratos vigentes. El código que los cita (generador, compilador, verificador de escritura) se conserva como herramienta de pruebas, no como producto.

---

## PSL-NHS — retirado (antiguo «Producto 4»)

`CONTRACT-NHS-HEALTH-PROFILE` queda **retirado** el 2026-10-23, por decisión del autor de trabajar solo con el Perfil de Salud Local general. Se eliminan el contrato, el proyector `projectNHSDerived`, el renderer `NHSHealthProfileView` y la «salida comparativa breve tipo OHID/Fingertips». El Perfil tiene una sola salida (`CONTRACT-LOCAL-HEALTH-PROFILE-METHODOLOGY`, Art. 17 ter). Los documentos de certificación, benchmark y blueprint que lo mencionan se conservan como registro histórico fechado.

---

## Nivel 2 tardío — Compiladores de diagnóstico

## Nivel de compilación — Documentos institucionales exportables

### CONTRACT-LOCAL-HEALTH-PLAN-DOCUMENT
**Estado:** VIGENTE 2.0 (aprobado por el responsable el 2026-11-29). Versión anterior en `docs/historico/contratos-plan/`.

Qué es el Plan Local de Salud y qué contiene, conforme al contrato metodológico del Perfil v3.1.0: lugar en la cadena del Art. 16 bis, objetos que reúne (Perfil vigente, decisión del Grupo Motor, Plan de Acción validado, actuaciones de la agenda), estructura del documento, requisitos del documento institucional (G-PLS-1 a G-PLS-10, redefinidos), contenido humano, congelación, invariantes (I-PLS-1 a I-PLS-9) y pendientes.

**Productores:** `compileInitialLocalHealthPlan` (borrador); documento institucional pendiente.
**Consumidores:** Equipo técnico, Grupo Motor, corporación municipal, Distrito Sanitario.
**Relacionado con:** CONTRACT-LOCAL-HEALTH-PROFILE-METHODOLOGY, CONTRACT-PROFILE-PRODUCTION-AND-CUSTODY, CONTRACT-DELIBERATIVE-PRIORITISATION, CONTRACT-ACTION-PLAN-CATALOG, CONTRACT-AGENDA-ACTUATIONS, CONTRACT-EVALUATION, CONTRACT-INSTITUTIONAL-LIFECYCLE, CONTRACT-LOCAL-HEALTH-PLAN-COMPILER.

---

### CONTRACT-LOCAL-HEALTH-PLAN-COMPILER
**Estado:** VIGENTE 2.0 (aprobado por el responsable el 2026-11-29). Versión anterior en `docs/historico/contratos-plan/`.

Cómo se produce el Plan Local de Salud: tres representaciones (esbozo, borrador y documento institucional), entradas y su regla de lectura, reglas del borrador, condiciones del documento institucional pendiente, invariantes (I-PLSC-1 a I-PLSC-6) y desajustes conocidos.

**Productores:** `LocalHealthPlanOutline`, `compileInitialLocalHealthPlan`, `downloadInitialLocalHealthPlan`; compilador del documento institucional pendiente.
**Tipos:** `src/domain/health-plan/LocalHealthPlanDocument.ts` (apartados de la versión anterior; redefinir antes de implementar), `src/domain/compilation/CompilationManifest.ts`.
**Relacionado con:** CONTRACT-LOCAL-HEALTH-PLAN-DOCUMENT, CONTRACT-PROFILE-PRODUCTION-AND-CUSTODY, CONTRACT-DELIBERATIVE-PRIORITISATION, CONTRACT-ACTION-PLAN-CATALOG, CONTRACT-AGENDA-ACTUATIONS, CONTRACT-INSTITUTIONAL-LIFECYCLE, CONTRACT-EVALUATION.

---

## Modelo de ciclo de vida institucional

### CONTRACT-INSTITUTIONAL-LIFECYCLE
**Estado:** VIGENTE

Contrato del modelo canónico de ciclos de vida institucional de los objetos de COMPÁS NG. Define los tres tipos de objeto por ciclo de vida (efímero, vivo con estados, artefacto institucional), el ciclo completo del PSL (6 estados, transiciones, irreversibilidad), la validación formal de objetos efímeros del Nivel 3 (`FormalValidationRecord`), la aprobación institucional del PSL (`PSLApprovalRecord`) y el actor model completo (5 roles con tabla de permisos por transición).

**Productores:** `src/application/institutional-lifecycle/approvePSL.ts`, `createFormalValidation.ts`.
**Consumidores:** `handleApprovePSL` y `handleFormalValidation` en `src/App.tsx`; paneles `PSLApproveAction` y `FormalValidationForm`; `LocalHealthPlanCompiler` (futuro: gates G-PLS-1, G-PLS-5, G-PLS-6).
**Relacionado con:** CONTRACT-MIT-PSL (histórico) (PSL y sus 6 estados), CONTRACT-LOCAL-HEALTH-PROFILE-COMPILER (histórico) (gate G-LHC-1), CONTRACT-LOCAL-HEALTH-PLAN-COMPILER (gates G-PLS-1, G-PLS-5, G-PLS-6), CONTRACT-LOCAL-HEALTH-PLAN-DOCUMENT (aprobación institucional del PLS), CONTRACT-AGENDA-ACTUATIONS, CONTRACT-PROFILE-VALIDATION-QUALITY (histórico) (FVAL-01).

---

## Nivel 3 — Planificación y acción

### CONTRACT-DELIBERATIVE-PRIORITISATION
**Estado:** VIGENTE

Contrato de la cadena canónica vigente para producir borradores técnicos del Plan de Acción: `PSL validado → Lectura Estratégica Local → selección del Grupo Motor → borrador del Plan de Acción`. Distingue la generación automática —bloqueada hasta selección deliberativa explícita— de la edición territorial directa del catálogo, que guarda texto vigente en el expediente local sin revisión administrativa intermedia.

**Productores:** UI del espacio Plan de Acción; registros de selección deliberativa.
**Consumidores:** Catálogo del Plan de Acción, generación futura de borradores técnicos, compilación del PLS.
**Relacionado con:** CONTRACT-MTE, CONTRACT-ACTION-PLAN-CATALOG, CONTRACT-LOCAL-HEALTH-PLAN-DOCUMENT.

---

### CONTRACT-ACTION-PLAN-CATALOG
**Estado:** VIGENTE

Contrato del catálogo temático del Plan de Acción. Define módulos reutilizables, elegibilidad por selección deliberativa, revisión humana por elemento, trazabilidad y preparación editable previa. Desde la actualización de 2026-09-09, permite preparar y revisar la propuesta Zaidín en cuatro bloques sin trasladar aprobación formal entre versiones. Desde 2026-10-21 (§9) la EPVSA entra como módulo más y el catálogo es ampliable por el autor, en el expediente. Versión 1.2 (2026-11-21, §12): retirada del expediente Granada-Zaidín; el Plan Local del Distrito Zaidín queda como origen declarado de los módulos y sin rama territorial propia.

**Productores:** Catálogo de módulos de Plan de Acción, preparación territorial (`planPreparationDrafts`).
**Consumidores:** UI de preparación del Plan, fichas de indicadores y actuaciones, proyección del Plan de Acción resultante.
**Relacionado con:** CONTRACT-DELIBERATIVE-PRIORITISATION, CONTRACT-LOCAL-HEALTH-PLAN-DOCUMENT, CONTRACT-AGENDA-ACTUATIONS.

---

### CONTRACT-ACTION-PLAN
**Estado:** LEGACY — sustituido como ruta visible por CONTRACT-DELIBERATIVE-PRIORITISATION

Contrato histórico del bloque de Nivel 3: Priorización temática, EPVSATranslator, Plan de Acción, Agenda y Seguimiento. Sus invariantes siguen siendo útiles como compatibilidad y reserva doctrinal —ningún motor produce compromisos institucionales sin validación humana—, pero no define la ruta visible vigente del Plan de Acción.

**Productores:** Motores históricos de Nivel 3.
**Consumidores:** Compatibilidad, material de transición, CONTRACT-COMPILER como reserva histórica.
**Relacionado con:** CONTRACT-MIT-PSL (histórico), CONTRACT-COMPILER, CONTRACT-DELIBERATIVE-PRIORITISATION, CONTRACT-ACTION-PLAN-CATALOG.

---

### CONTRACT-COMPILER
**Estado:** VIGENTE (declarado, sin implementación activa)

Contrato del Compilador del Plan Local de Salud. Define los gates obligatorios (`G-C1`: PSL en estado `"approved"`) y la posición como último stage del pipeline. El compiler no implementado bloquea el estado `"approved"` del PSL.

**Productores:** Sin implementación activa.
**Consumidores:** Equipo técnico (exportación documental futura).
**Relacionado con:** CONTRACT-MIT-PSL (histórico), CONTRACT-ACTION-PLAN.

---

## Infraestructura metodológica

### CONTRACT-DYNAMIC-TRIPYRAMID
**Estado:** VIGENTE — revisado 2026-10-26 (v3.0: Cochran descriptivo sin confianza automática; SAM describe la composición y no califica la representatividad; v2.1: pirámide superpuesta y animada, sin semáforo)

Define el Sistema de Ajuste Muestral (SAM) como capacidad metodológica transversal: `PopulationReference`, `SampleQualityAssessment`, Cochran+FPC como algoritmo por defecto, confianza SAM «No evaluable» (ADR-SAM-001, 2026-10-28), sin clasificación por tamaño. Motor puro implementado y certificado (Producto 2, 2026-06-29). `populationReferenceRegistry.ts` añadido (2026-07-13): IBSEPanel consume el motor SAM cuando existe referencia verificada para el municipio activo (actualmente Atarfe). Tripirámide visual, EvidenceAtoms desde SAM y estratificación pendientes.

**Productores:** `computeSampleQualityAssessment()` (motor puro); `assess*Study()` (capa de integración); `populationReferenceRegistry.ts` (lookup de referencias).
**Consumidores:** `IBSEPanel` (dictamen SAM cuando ref. disponible). EvidenceStore (futuro: átomos `kind: "sample-quality"`), `SamObservedAssessment` (Tripirámide superpuesta y animada, en IBSE y en el resumen de participación ciudadana).
**Relacionado con:** CONTRACT-EVIDENCE-QUALITY, CONTRACT-EVIDENCE, CONTRACT-COMPLEMENTARY-STUDIES, CONTRACT-AGENDA-ACTUATIONS.

---

### CONTRACT-STRATEGIC-REPOSITORY
**Estado:** CONCEPTUAL

Define el Repositorio Estratégico Territorial: recursos normativos supramunicipales con denominaciones canónicas fijadas (ESCA = Estrategia de Salud Comunitaria de Andalucía 2026–2030; RELAS = Red Local de Acción en Salud; RELAS-G, EBE, PSMA, PEM, EPVSA). Establece la diferencia respecto al MunicipalDocumentRepository. Sin implementación en Sprint 1.

**Productores futuros:** Carga manual por el equipo técnico.
**Consumidores futuros:** Motor de Traducción Estratégica.
**Relacionado con:** CONTRACT-MTE, CONTRACT-STRATEGIC-TRANSLATION (archivado), CONTRACT-REPOSITORY.

---

### CONTRACT-MTE
**Estado:** VIGENTE — implementación certificada

Contrato canónico del Motor de Traducción Estratégica. Supersede `CONTRACT-STRATEGIC-TRANSLATION`. Define la `LecturaEstrategicaLocal` como artefacto producido desde un `LocalHealthProfile` validado o aprobado y un `FrameworkProvider`, con `EscenarioEstratégico[]`, vacíos institucionales, cautelas, trazabilidad completa y `requiresHumanValidation: true`.

**Productores:** Motor de Traducción Estratégica (`MTE`), `FrameworkProvider`.
**Consumidores:** Selección deliberativa, Producto 6/Plan de Acción, futuro compilador del PLS.
**Relacionado con:** CONTRACT-MIT-PSL (histórico), CONTRACT-STRATEGIC-SCENARIO, CONTRACT-DELIBERATIVE-PRIORITISATION, CONTRACT-ACTION-PLAN-CATALOG, CONTRACT-PROFILE-VALIDATION-QUALITY (histórico) (G-MTE-1), CONTRACT-STRATEGIC-TRANSLATION (archivado).

---

### CONTRACT-STRATEGIC-TRANSLATION
**Estado:** ARCHIVADO — supersedido por CONTRACT-MTE (2026-06-30)

Diseño conceptual previo del Motor de Traducción Estratégica. Se conserva como registro histórico de restricciones de no sustitución y trazabilidad, pero no debe usarse como contrato de implementación nueva. La ruta vigente está en `CONTRACT-MTE`.

**Productores:** Ninguno nuevo.
**Consumidores:** Consulta histórica.
**Relacionado con:** CONTRACT-MTE, CONTRACT-STRATEGIC-REPOSITORY, CONTRACT-MIT-PSL (histórico).

---

### CONTRACT-GES-EAS-COMPATIBILITY
**Estado:** VIGENTE

Principio de Compatibilidad EAS del Gestor de Encuestas de Salud. Define el criterio metodológico
permanente que rige la definición de instrumentos en el catálogo de COMPÁS NG: cuando un instrumento
tiene equivalente en la EAS, su implementación debe ser compatible en preguntas, categorías, códigos,
recodificaciones y algoritmos. Establece tres invariantes arquitectónicos (I-EAS-1: independencia de
origen en parsers; I-EAS-2: transparencia en EvidenceStore; I-EAS-3: verificación contra codebook oficial),
las adaptaciones documentadas (`sexo` extendido a 4 categorías; `anio_nacimiento` vs `ED_01`), y la
especificación del Bloque de Identificación y Clasificación (6 variables: `fecha_encuesta`, `municipio_cod`,
`sexo`, `anio_nacimiento`, `nivel_educativo`, `situacion_laboral`).

**Productores:** GES — `buildRedcapDictionary`, `SociodemographicRedcapBlock`.  
**Consumidores:** Toda futura definición de instrumento del catálogo de COMPÁS NG.  
**Relacionado con:** CONTRACT-COMPLEMENTARY-STUDIES, CONTRACT-EVIDENCE, CONTRACT-DYNAMIC-TRIPYRAMID.

---

### CONTRACT-TERRITORIAL-STRUCTURAL-INFERENCE
**Estado:** FUTURO

Investiga la posibilidad de construir hipótesis estructurales sobre determinantes territoriales de salud. No autoriza implementación hasta Gate 1. Preserva la línea de investigación para fundamentar futuras capacidades interpretativas.

**Productores futuros:** Investigación metodológica pendiente.
**Consumidores futuros:** MIT (extensión futura).
**Relacionado con:** CONTRACT-INTERPRETATION, CONTRACT-MIT-PSL (histórico).

---

## Gobernanza editorial transversal

### CONTRACT-AUTHORIAL-STYLE
**Estado:** VIGENTE — versión 0.1 (2026-10-05)

Contrato transversal de estilo, razonamiento y edición. Convierte el script
maestro del autor en una secuencia de trabajo, una jerarquía, una matriz de
aplicación y ocho invariantes. Se aplica a la prosa generada y editada por
COMPÁS sin alterar datos, citas, redacciones finales aprobadas ni las fronteras
metodológicas de cada producto. La fuente literal versionada se conserva en
`docs/contracts/sources/AUTHORIAL-STYLE-SCRIPT-v0.1.md`.

**Productores:** Autor y equipo responsable de la edición.
**Consumidores:** Generadores narrativos, documentación, contratos, interfaz y asistentes de IA.
**Relacionado con:** PROFILE-WRITING-CONTRACT, CONTRACT-PMO, CONTRACT-NAVIGATION, CONTRACT-LOCAL-HEALTH-PROFILE-METHODOLOGY, CONTRACT-LOCAL-HEALTH-PLAN-DOCUMENT.

---

## Identidad semántica e interfaz

### CONTRACT-INTERNAL-LINKS
**Estado:** VIGENTE (18/12/2026)

Interoperabilidad interna: toda mención de un objeto del expediente (documentos, piezas del Perfil, piezas del Plan, ciclo) lleva a ese objeto, en su forma de lectura; todo salto se puede deshacer («Volver a …», volver arriba, cerrar); un objeto ausente lleva a incorporarlo.

**Consumidores:** todo el código de interfaz y los documentos generados en pantalla, Word y PDF.
**Relacionado con:** `CONTRACT-NAVIGATION`.

### CONTRACT-NAVIGATION
**Estado:** VIGENTE

Contrato de navegación e identidad semántica de la interfaz de COMPÁS NG. Cubre el hueco entre el VISUAL-CONTRACT (identidad visual) y INSTITUTIONAL-PRODUCTS-ARCHITECTURE (catálogo de productos): define qué vocabulario es visible para el usuario y cuál permanece interno, qué representa cada espacio de trabajo, qué es la Home, y los principios para representar el ciclo institucional. Governa toda la interfaz durante la evolución futura del sistema.

**Productores:** Equipo responsable de la interfaz (governa la UI, no un componente de código).
**Consumidores:** Todo el código React (`src/App.tsx`, `src/ui/components/`), cualquier nueva vista o componente.
**Relacionado con:** `VISUAL-CONTRACT`, `INSTITUTIONAL-PRODUCTS-ARCHITECTURE`, `FOUNDATIONS §2`, `OPERATING-CONSTITUTION` Bloque F, CONTRACT-PSL-COMPAS (histórico), `CONTRACT-LOCAL-HEALTH-PLAN-DOCUMENT`.

---

## Gobernanza de sesiones de trabajo

### CONTRACT-PMO
**Estado:** VIGENTE

Contrato del Prompt Maestro Operativo (PMO). Define la naturaleza, finalidad, contenido
mínimo obligatorio, política de modelos (5 niveles de capacidad: BAJO, MEDIO, ALTO, MAX,
PENSAMIENTO), protocolo de invocación mediante la palabra `PMO`, invariantes, riesgos que
evita y antipatrones. Convierte la inicialización de cualquier sesión de trabajo con un
asistente de IA en un acto trazable, reproducible y coherente con el sistema de gobierno
del proyecto. Instrumento agnóstico de proveedor y de modelo.

**Productores:** El responsable del proyecto (redacta los PMOs concretos que siguen este contrato).
**Consumidores:** Cualquier asistente de IA que trabaje sobre COMPÁS NG; el responsable del proyecto.
**Relacionado con:** `OPERATING-CONSTITUTION.md §7`, `CONTRACT-INTERPRETATION.md §5`, `ARCHITECTURAL-GAP-REGISTER.md`.

---

## Evaluación

### CONTRACT-EVALUATION
**Estado:** VIGENTE como doctrina — versión 1.0 (2026-11-23); implementación pendiente.

Evaluación del Plan Local de Salud: valora objetivos a través de sus indicadores, sin atribuir el cambio a actuaciones. Cinco estados elegidos por el equipo técnico, un dato de implantación por objetivo como contexto, indicadores de impacto valorados solo en la evaluación final, conclusiones y recomendaciones como menú elegible y un Informe de Evaluación como documento único.

**Relacionado con:** CONTRACT-LOCAL-HEALTH-PLAN-DOCUMENT, CONTRACT-AGENDA-ACTUATIONS, CONTRACT-LOCAL-HEALTH-PROFILE-METHODOLOGY, CONTRACT-SAM-ANY-SAMPLE.

---

## Mapa de dependencias

```
CONTRACT-REPOSITORY
    ↓
CONTRACT-PERSISTENCE
CONTRACT-EVIDENCE
    ↓
CONTRACT-COMPLEMENTARY-STUDIES → CONTRACT-SCALE-PANELS
                                 CONTRACT-EVIDENCE-QUALITY
    ↓
CONTRACT-INTERPRETATION
CONTRACT-LOCAL-HEALTH-PROFILE-METHODOLOGY  ← contrato rector del Perfil
CONTRACT-PROFILE-PRODUCTION-AND-CUSTODY → Perfil cargado, elegido y validado
    ↓
CONTRACT-MTE → CONTRACT-DELIBERATIVE-PRIORITISATION
    ↓                         ↓
CONTRACT-STRATEGIC-REPOSITORY CONTRACT-ACTION-PLAN-CATALOG
                              ↓
                 CONTRACT-ACTION-PLAN (legacy/reserva)
    ↓
CONTRACT-LOCAL-HEALTH-PLAN-DOCUMENT
    ↓
CONTRACT-LOCAL-HEALTH-PLAN-COMPILER
    ↓
LocalHealthPlanDocument (PLS)
```

---

## Reglas de mantenimiento

1. Cualquier nuevo contrato debe registrarse aquí antes de que otro contrato lo referencie.
2. Un contrato no puede pasar de `CONCEPTUAL` a `VIGENTE` sin una revisión arquitectónica explícita.
3. Los contratos `VIGENTE` no se modifican sin revisión deliberada y registro de la versión.
4. Las referencias cruzadas entre contratos deben ser simétricas: si A referencia B, B debe mencionar A en "Relacionado con".
5. Los productores y consumidores deben actualizarse cuando cambie la implementación.

---

## Fundamentos del Perfil único (Intervención 2026-07-17)

Esta sección fija los fundamentos doctrinales del **Perfil de Salud Local** como
producto institucional único de COMPÁS NG. Prevalece sobre cualquier redacción
anterior de los contratos que contradiga estas decisiones. La *implementación* de
la convergencia se aborda en incrementos posteriores; aquí solo cambia el estatuto
contractual.

1. **Producto único.** El único producto institucional del Perfil es el **Perfil
   de Salud Local**. El «Perfil de Salud tipo NHS» deja de definirse como producto
   autónomo y como segunda fuente de verdad. La representación derivada que
   sobrevivió a esa decisión se retiró también el 2026-10-23: el Perfil tiene una
   sola salida (`CONTRACT-LOCAL-HEALTH-PROFILE-METHODOLOGY`, Art. 17 ter).

2. **Arquitectura adaptativa (sin recuento obligatorio de capítulos).** Existe una
   **única lectura institucional canónica**. Su extensión y su número de secciones
   **dependen de la riqueza y la solidez del expediente**: una sección puede
   abrirse, comprimirse o no aparecer. Una **mera presencia textual no obliga** a
   generar un bloque completo. **No puede coexistir una «lectura larga» alternativa**
   —ni abierta ni plegada— que compita con la lectura canónica. El **espacio técnico**
   puede existir *después* del documento, claramente separado de la lectura
   institucional. Queda **derogada toda rigidez numérica** de «seis» o «siete»
   capítulos (resuelve GOV-PSL-01 por eliminación de la rigidez, no por alineación
   con la implementación actual).

3. **Salida canónica (equivalencia semántica, no de apariencia).** Pantalla,
   impresión, DOCX y PDF deben **derivar del mismo modelo semántico canónico** y
   conservar: secciones, orden, contenido, estatuto epistemológico, fuentes,
   escalas, cautelas y preguntas. Cada formato puede tener su propio renderer y
   composición visual adecuados a su medio; **no se exige identidad de píxeles, CSS
   ni paginación**. La implementación de esta convergencia queda pendiente para un
   incremento posterior.

4. **Clases de conocimiento (sin umbral numérico de menciones).** El sistema
   distingue, al menos: *dato estructurado*, *señal local exploratoria*,
   *referencia o proxy contextual*, *presencia textual en una fuente*, *conocimiento
   cualitativo o comunitario real*, *síntesis automática derivada*, *incertidumbre*
   e *hipótesis plausible*. La **frecuencia de una expresión puede orientar la
   búsqueda, pero no eleva por sí sola una presencia textual a evidencia
   territorial**. No se introduce un umbral numérico de menciones como criterio de
   solidez (ver `CONTRACT-MIT-PSL` §6.1.2).

   *Superado (2026-11-23).* El contrato metodológico v3.0.0 fija una clasificación
   única del estatuto de las afirmaciones: los tipos del Art. 8 y los grados del
   Art. 8 bis. Estas clases de conocimiento quedan como historial.

## Deudas de gobernanza vigentes

Estas entradas registran decisiones o divergencias vivas que afectan a la gobernanza del Perfil y no deben resolverse por inferencia libre en auditorías futuras.

| ID | Deuda | Evidencia | Estado |
|---|---|---|---|
| GOV-PSL-01 | Estructura documental del Perfil: **rigidez numérica derogada** por los Fundamentos del Perfil único (2026-07-17). La lectura canónica es única y adaptativa; su extensión depende del expediente. Queda pendiente la *implementación* de la arquitectura adaptativa en código. | `docs/historico/contratos-perfil/` (MIT-PSL §6, PSL-COMPAS §4) | Resuelta: el Perfil se elabora fuera y la estructura la fija el Art. 16 quater del contrato metodológico v3.0.0 |
| GOV-PSL-02 | Vista editorial integrada del Perfil generado por COMPÁS. Retirada del código el 2026-11-23 (`LocalHealthProfileView`, `ProfileIntegratedEditorialPreview`): no se mostraba en la aplicación; el Perfil se elabora fuera y se carga (`CONTRACT-PROFILE-PRODUCTION-AND-CUSTODY`). | Registro de trabajo, 2026-11-23 | Retirado |
| GOV-PSL-03 | `PerfilFuentesPanel` y `PerfilLocalDeSaludPanel` (espacio interpretativo del Perfil generado). Retirados del código el 2026-11-23: no se mostraban en la aplicación. | Registro de trabajo, 2026-11-23 | Retirado |
| GOV-P4-01 | El PSL-NHS deja de ser producto autónomo/segunda fuente de verdad (Fundamentos del Perfil único, 2026-07-17). La representación derivada que quedó se retira el 2026-10-23 (decisión del autor: solo Perfil general); `computePosition` sigue **descartada**. | Contrato NHS retirado; `CONTRACT-LOCAL-HEALTH-PROFILE-METHODOLOGY` Art. 17 ter | Retirado |
| GOV-SALIDA-01 | Pantalla e impresión derivan de `editorialView`; DOCX/PDF/visor reconstruyen desde `provenance + conclusiones.content` (dos composiciones). Los Fundamentos (2026-07-17) obligan a equivalencia **semántica** entre salidas; la unificación de código queda pendiente. | `pslcCanonicalDocument.ts`, `pslcDocumentModel.ts`, `pslcDocx.ts`, `pslcPdf.ts` | Doctrina fijada; implementación pendiente |
| GOV-VIS-01 | Identidad visual sin autoridad operacional única: `VISUAL-CONTRACT` existe como doctrina, pero `src/App.css` concentra 10.255 líneas, 1.795 colores hexadecimales, 132 colores únicos y dos escalas de grises conviviendo (`#64748b` y familia; `#526070` y familia). | `docs/visual/VISUAL-CONTRACT.md`, `src/App.css` | Deuda de gobernanza visual |
---

## Expedientes de certificación

| Expediente | Fecha | Estado |
|---|---|---|
| `docs/historico/certification/CERTIFICATION-SPRINT-0-1.md` | 2026-06-28 | Sprints 0–1: pipeline E2E, 309 tests |
| `docs/historico/certification/PRODUCT-1-CERTIFICATION.md` | 2026-06-29 | Producto 1 — Sistema de Estudios Complementarios: 6 instrumentos, 481 tests |
| `docs/historico/certification/PRODUCT-2-SAM-CERTIFICATION.md` | 2026-06-30 | Producto 2 — SAM NG: motor + integración + samAssessmentToEvidenceAtom, 573 tests |
| `docs/historico/certification/PRODUCT-3-PSL-CERTIFICATION.md` | 2026-06-30 | Producto 3 — PSL-C: certificación histórica fechada; estado posterior superado en catálogo de 13 estudios, DOCX/PDF y estructura documental pendiente de unificación |

El plano arquitectónico completo que responde a la pregunta
"¿qué debe existir para producir un Perfil de Salud Local, un Plan Local de Salud y una
Encuesta Municipal?" está en `docs/architecture/BLUEPRINT-PRODUCTION.md`.
Ese blueprint conserva decisiones y tensiones históricas; para determinar si una
deuda sigue viva, prevalecen este índice, los contratos específicos vigentes y
el [Registro de trabajo](../audits/REGISTRO-DE-TRABAJO.md).

---

*Este índice es el punto de entrada obligatorio antes de crear o modificar cualquier contrato en COMPÁS.*


## Producción del Perfil de Salud Local

- **Qué es el Perfil:** [CONTRACT-LOCAL-HEALTH-PROFILE-METHODOLOGY](CONTRACT-LOCAL-HEALTH-PROFILE-METHODOLOGY.md), v3.0.1.
- **Cómo llega y qué pasa con él:** [CONTRACT-PROFILE-PRODUCTION-AND-CUSTODY](CONTRACT-PROFILE-PRODUCTION-AND-CUSTODY.md), v1.0.
- **Cambios de modelo o de datos:** [CONTRACT-PROFILE-UPDATER](CONTRACT-PROFILE-UPDATER.md).
- **Cómo se escribe:** [Guía de escritura](../guides/GUIA-ESCRITURA-PERFIL.md).
- **Contraste anterior:** [Alfacar, Atarfe, Loja y Zagra, 12-11-2026](../audits/PSL-EXTERNAL-BASELINE-2026-11-12.md).
