# Registro de trabajo de COMPÁS renovado

Este registro deja constancia, por fecha, de lo que se ha comprobado en la
aplicación publicada, de lo que ha cambiado y de lo que queda pendiente. Lo
puede retomar cualquier sesión de trabajo, sea quien sea el asistente o la
persona que la conduzca. Las conversaciones no son fuente: cuando una entrada
recoge una afirmación hecha en una conversación, indica si se ha comprobado.


## 2026-12-19 · Loja 0.13.0: datos del núcleo y enlaces de las conclusiones

**Decisión del responsable (19/12/2026):** trabajar sobre la revisión 0.12.0 de Loja, la más reciente; aprobó el texto propuesto, poner la 0.12.0 como vigente y crear la 0.13.0 en revisión.

**Hecho observado:** en la 0.11.0 y la 0.12.0 los enlaces de los resultados a las conclusiones (`supportsConclusions`) seguían una numeración anterior: renta, estudios y datos por sección apuntaban a C3 (hoy ansiedad) en lugar de C7; cribados y vacunación, a C7 en lugar de C6; las ITS, a C6 en lugar de C5.

**Hechos (código):** operación `set-result-links` del paquete de texto (CONTRACT-PROFILE-UPDATER 1.10.0, §7.2), con pruebas en `tests/profile-text-operations.test.ts`.

**Hechos (expediente de Loja, en la web, con la cuenta del responsable):** 0.12.0 establecida como vigente. Revisión 0.13.0 creada con el Actualizador (solo paquete de texto y campos derivados): C7 ampliada con Gini y P80/P20 municipales, enlazados y con condición; C8 (artrosis, hipotiroidismo, asma) y C10 (mortalidad por causa, causas mal definidas, incidencia de cáncer) nuevas; R10 (Conocer, causas de muerte); laguna nueva en «Lo que no sabemos»; filas C8 y C10 en la trazabilidad; fundamento de R7 sin duplicado; 260 resultados enlazados a la numeración actual. 11 conclusiones, 10 recomendaciones, 41 cifras enlazadas y 21 condiciones. Releída desde Firebase. Del núcleo solo queda sin conclusión la tuberculosis (5 casos), propuesta para «conservar sin conclusión».

**Leído para redactar:** cuerpo del Perfil 0.12.0, Informe de Salud de 2026 completo y «Series comparadas entre ciclos, 2003-2026». **No leído:** los otros 55 documentos del expediente.

**Revisión 0.14.0 (mismo día, decisión del responsable):** C4 incorpora el índice de envejecimiento de 2022 (117,2 por cada 100 [B51744]), enlazado a la estadística y al resultado `ts-ieca-indice-envejecimiento`; el dato entró en la 0.12.0 con la descarga del 16/12 y el recuento inicial, hecho sobre la 0.11.0, no lo contaba. 0.14.0 establecida como vigente. Del núcleo solo queda sin conclusión la tuberculosis.

**Pendiente:** la 0.14.0 está vigente y en revisión; validarla es decisión del responsable.

## 2026-12-19 · Núcleo del Perfil y aviso de datos sin conclusión

**Decisión del responsable (19/12/2026, punto 6 del plan del 15/12):** el aviso de datos del Perfil sin conclusión se basa en el núcleo cerrado de indicadores (Art. 17 quater). La lista del núcleo la propuso Claude y el responsable la certificó el mismo día.

**Hechos observados (Perfiles vigentes leídos de Firebase el 19/12/2026, con la cuenta del responsable, sin modificar nada):** Alfacar 0.14.0, Atarfe 0.15.0, Churriana de la Vega 0.2.0, Fuente Vaqueros 0.2.0, Loja 0.11.0, Padul 0.3.0 y Zagra 0.11.0; las siete copias superan la comprobación de longitud del manifiesto. Con los 46 indicadores municipales del catálogo territorial como núcleo, el aviso saldría 156 veces (Alfacar 32, Atarfe 27, Churriana 15, Fuente Vaqueros 16, Loja 14, Padul 38, Zagra 14), casi todas por datos de contexto. Con el núcleo certificado de 34 indicadores sale 52 veces: Alfacar 9, Atarfe 5, Churriana 3, Fuente Vaqueros 11, Loja 12, Padul 8, Zagra 4.

**Hechos (código y contratos):**
- `src/application/health-profile/profileCore.ts`: núcleo 1.0.0 con ficha de cada indicador (24 de salud reconocidos por el título; 10 con ficha territorial, reconocidos por su identificador o su título). Cuenta solo filas municipales; excluye desgloses por sexo, datos de provincia, Distrito o sección y menciones de cuestionario. Vinculado es `supportsConclusions` o el enlace de una cifra a una conclusión (no a la lectura de conjunto).
- `ExternalHealthProfile.coreNoteHistory`: constancias del equipo técnico («conservar sin conclusión» y su retirada), con cuenta y fecha. Una revisión nueva, importada o del Actualizador, empieza sin ellas.
- `ProfileCoreWarning`: en «Gestión y versiones», bajo la validación de la revisión vigente. No impide validar. Botones «Conservar sin conclusión» (decisión), «Retirar la constancia» (borrado) y acceso al Actualizador.
- Glosario: término «Núcleo del Perfil», también en el paso de validación del recorrido asistido.
- Contrato metodológico 3.6.0 (Art. 17 quater, lista del núcleo); contrato de custodia 1.6 (§8.6). `tests/profile-core.test.ts`.

**Comprobado (web publicada, 19/12/2026):** en Loja, «Gestión y versiones» muestra el aviso con 12 indicadores. **No verificado:** los otros seis expedientes en pantalla. El reconocimiento de los indicadores de salud por el título puede cambiar en uno o dos por expediente cuando tengan identificador propio en el paquete del Perfil.

## 2026-12-19 · Términos de COMPÁS explicados en la aplicación

**Decisión del responsable (15/12/2026, punto 5, segunda parte):** las explicaciones de los términos propios forman parte de la aplicación, no solo de la conversación.

**Hechos (código):**
- Diccionario único `src/domain/glossary/compasTerms.ts`: 21 términos (Informe, Perfil, regla N+1, revisión, Perfil vigente, Actualizador, validación técnica, conclusiones, recomendaciones, versión institucional, activo, Grupo Motor, priorización, «Municipio elige», tabla de correspondencias, propuesta de Plan de Acción de COMPÁS, Plan de Acción, Plan Local de Salud, agenda anual, actuaciones-tipo, evaluación). Cada definición resume un contrato vigente y cita su procedencia.
- En Inicio, cada paso del recorrido asistido tiene un «¿Qué significa?» plegable con sus términos, y al final del recorrido está la lista completa («Términos de COMPÁS»). Componentes `TermHint` y `CompasGlossary`, reutilizables en otras pantallas.
- `tests/compas-terms.test.tsx`.

**No verificado:** con un expediente real. «Grupo Motor» no tiene definición propia en los contratos; la del diccionario solo recoge su función en la cadena (Art. 16 bis).

## 2026-12-19 · Botones por tipo de acción (VISUAL-CONTRACT §17)

**Decisión del responsable (19/12/2026):** distinguir a simple vista los botones que deciden o borran de los que consultan (punto 5 del plan del 15/12, primera parte).

**Hechos (código):**
- 181 botones de la interfaz llevan uno de cuatro tipos (`src/ui/actionKinds.css`): consulta 79 (Ver, Abrir, Descargar, Consultar, Exportar, Imprimir), edición 34 (Guardar, Registrar o Generar un dato), decisión 22 (Validar, Aceptar, Confirmar, Restaurar, y registrar una validación, una aprobación o la decisión del Grupo Motor) y borrado 46 (Eliminar, Quitar, Retirar, Descartar).
- Consulta y edición: botón secundario del §2. Decisión: azul institucional. Borrado: texto y borde rojos, al final de su grupo y separado.
- `tests/action-kinds.test.ts` comprueba que todo botón que empieza por esos verbos lleva su tipo.

**Comprobado:** aspecto en una muestra con los estilos compilados de la aplicación y las clases reales de cinco componentes. **No verificado:** las pantallas de un expediente real; el orden «al final del grupo» solo actúa donde los botones están en una fila flexible.

**Pendiente:** la segunda parte del punto 5, explicar dentro de la aplicación los términos propios de COMPÁS.

## 2026-12-19 · Atarfe al día; «elige» incluye todo; la tabla de correspondencias la declara COMPÁS

**Decisiones del responsable (19/12/2026):** validar el Perfil 0.14.0 de Atarfe y volver a registrar sobre él la decisión del Grupo Motor del 26/11; añadir a la propuesta de Plan y a «Atarfe elige» objetivos e indicadores de mapeo y recomendación de activos; «Municipio elige siempre incluye todo»; la tabla de correspondencias la declara COMPÁS, razonada y con diccionario, se aplica directamente y es pertinente con revisión nueva, sin decisión del Grupo Motor y al preparar «elige».

**Hechos (expediente de Atarfe, en la web, con la cuenta del responsable):**
- Perfil 0.14.0 validado técnicamente el 19/12/2026.
- Decisión del Grupo Motor del 26/11/2026 registrada de nuevo sobre la 0.14.0: modalidad soberana, línea Bienestar emocional y salud mental, misma motivación literal (cita la revisión 0.10.0 sobre la que se decidió).
- Borrador del Plan: se incluyen BEM-OG4 (EPVSA OE 1.7), BEM-OE4.1 (ESCA LA 2.1.2, mapa de activos; indicador EPVSA P04.I2) y BEM-OE4.2 (ESCA LA 2.2.3, recomendación de activos; indicador EPVSA 1.7.1.a). Marco de evaluación completado con la preselección de COMPÁS. Plan sin validar: su aprobación queda para 2027, con modalidad por decidir (Grupo Motor o tras «Atarfe elige»).
- La aprobación del Perfil por el Grupo Motor sigue registrada sobre la 0.12.0.

**Hechos (código y contratos):**
- `municipalChoiceCompleteOffer`: «elige» ofrece siempre todo el catálogo; con priorización vigente del Grupo Motor no exige la aprobación del Perfil.
- `compasCorrespondence.ts`: diccionario 1.0.0 por objetivo del catálogo y tablas razonadas (`DECLARED_CORRESPONDENCES`; primera: Atarfe 0.14.0, R1, R2, R3, R4, R6 y R8 con motivo; R5 y R7 sin línea, con motivo). Se aplica directamente en Priorización, en el asistente de Inicio, en «elige» y en las páginas de reunión; una tabla del responsable para la misma revisión prevalece. El panel muestra autoría, motivos y discrepancias.
- CONTRACT-ACTION-PLAN-CATALOG: §15 (oferta completa), §15 bis, §19 (1 y 2 sustituidos) y §22 nuevo. CLAUDE.md alineado.

**Tablas razonadas (mismo día):** declaradas para Zagra 0.11.0, Loja 0.11.0, Alfacar 0.14.0, Padul 0.2.0, Fuente Vaqueros 0.2.0, Churriana de la Vega 0.2.0 y Prueba 0.6.0, además de Atarfe 0.14.0, a partir de las recomendaciones que muestra cada Perfil vigente en la web. Se reconocen por la revisión en el título. La Zubia y Láchar no tienen Perfil. Cada fila lleva su motivo; las recomendaciones sin línea (cribados, salud sexual, violencia de género, método, requisitos de datos) llevan el suyo. Una prueba comprueba que todas las líneas y objetivos citados existen en el catálogo.

**Presentaciones de Proceso con comparativas (mismo día, decisión del responsable):** ninguna presentación proyecta un dato comparable (porcentaje, tasa, media, índice, euros, años) sin comparativa. COMPÁS añade la provincia y Andalucía desde la última descarga de estadística territorial del expediente, solo para resultados cuyo valor y periodo coinciden con lo descargado, y tal como los publica la fuente (`presentationComparators.ts`); el Perfil no cambia. Un dato comparable sin comparativa disponible queda en el Perfil y no se proyecta; los recuentos se proyectan como en Zagra. Las respuestas de participantes (cuestionarios del proceso) pasan a una lámina de participación. El cierre añade, mientras no haya Plan validado, la decisión de modalidad: soberana del Grupo Motor o contrastada y enriquecida con «<Municipio> elige» (próxima sesión de Padul: presentar el Perfil y validar Perfil y Plan). **Hecho observado:** la descarga de Padul del 09/12/2026 falló en todas las tablas del INE (renta, umbrales, demografía, censo), por lo que esos datos no tienen todavía comparadores; hace falta una descarga nueva.

**Padul para la próxima sesión del Grupo Motor (mismo día):** descarga estadística completa (10:03); revisión 0.3.0 del Perfil con el Actualizador (49 indicadores añadidos, recomendaciones sin cambios), establecida como vigente y validada técnicamente el 19/12/2026 (Blas Hermoso). **Decisión del responsable:** esa validación es provisional; la definitiva será la de la próxima sesión (2027, sin fecha), que decide 1) validar el Perfil, 2) aprobar o no la propuesta de Plan de COMPÁS y 3) desplegar o no «Padul elige». Tabla razonada declarada también para la 0.3.0. El guion común (y el de Atarfe) añade tras conclusiones y recomendaciones: priorización propuesta por COMPÁS (con el motivo de cada fila de la tabla), mapa del Plan propuesto y «Dos caminos para validar el Plan» (soberano / «<Municipio> elige»); el cierre numera las tres decisiones. La tarjeta del Perfil dice «validación técnica provisional».

**«<Municipio> elige» lista antes de la aprobación (mismo día):** si lo único que falta para generar el diccionario es la aprobación del Perfil por el Grupo Motor, se puede descargar un borrador del diccionario REDCap (`<Municipio>-elige_BORRADOR_DataDictionary.csv`) para crear y probar el proyecto. No se guarda en el expediente ni se publica; el definitivo se genera tras la aprobación.

**Recomendaciones, priorización y propuesta de COMPÁS (mismo día, decisión del responsable; contrato §17 bis):** Priorización ya no llama «Priorización técnica» ni «propuestas» a las recomendaciones del Perfil. La antigua «priorización COMPÁS» es la «Propuesta de COMPÁS» del Plan de Acción: se ve y se acepta en Plan de acción (primera sección), Priorización remite a ella e Inicio la muestra antes de aceptarla. El registro interno (modalidad «compas») se conserva con el rótulo «Propuesta de Plan de Acción de COMPÁS aceptada»; los textos generados antes («La priorización COMPÁS aceptada el…») se siguen reconociendo.

**Activos y recursos (mismo día, decisión del responsable):** activo es el recurso o la actividad de Localiza Salud con la casilla «Ha sido identificado de forma participativa»; sin ella, es un recurso. COMPÁS registra la casilla de cada ficha (sí, no o no consta) y presenta dos listas, con las dos cifras y la proporción recursos/activos (Activos para la salud y presentación de Proceso). Herramienta nueva en Activos: «Lectura de Localiza Salud para todos los expedientes» (`compas-localiza-distrito/v1`): incorpora las fichas nuevas con su enlace y descripción y registra la casilla, leída de la ficha pública; las fichas antiguas sin enlace se identifican por nombre solo si es único. No borra nada. **Hecho observado (Padul, 19/12):** 39 fichas en Localiza, 14 con la casilla.

**Activos en todo Plan (mismo día, decisión del responsable; §17 bis):** la propuesta de Plan de COMPÁS incluye siempre BEM-L-OG4 (OE4.1 mapeo, OE4.2 recomendación de activos). Lectura de Localiza aplicada a los 19 ámbitos con expediente (84 municipios, 773 fichas; Loja 6 activos/157 recursos, Armilla 7/121, Maracena 11/31, Padul 14/25; Granada 134 fichas, todas con la casilla). Sin enlazar por nombre y descripción repetidos: GRAFA ×2 en Padul; Carril Bici ×3 y Escuelas Deportivas ×2 en Armilla. **Pendiente:** con decisión del Grupo Motor que no adopte Bienestar emocional, decidir cómo entra el objetivo de activos.

**Conexiones de los activos (mismo día, decisión del responsable; CONTRACT-ASSET-CAPACITY §4 bis):** el panel de conexiones trae siempre una propuesta de COMPÁS para los activos (temas, conclusiones y recomendaciones del Perfil vigente, líneas del Plan), con su motivo, aceptable en bloque o una a una; se puede retirar y declarar a mano también contra conclusiones, recomendaciones y líneas.

**IBSE según Bericat (2014) (mismo día, decisión del responsable):** dimensiones con sus nombres: Estatus (antes «Vínculo»), Situación, Persona y Poder (antes «Control»), con sus definiciones. Retirados los niveles inventados (alto/medio/medio-bajo/bajo con umbrales 75/60/50) y la «dispersión interfactorial». COMPÁS declara que su escala 0–100 no es la de Bericat (0 = media de la población de referencia, máximo 100) y que no aplica sus tipos (felices, contentos, satisfechos, insatisfechos, infelices); el cuestionario municipal usa 8 de los 10 estados (faltan «triste» y «descansado»). Expediente de prueba de Atarfe regenerado (`npm run rebuild:atarfe`). **Hecho:** el artículo no se ha podido leer (de pago); los datos de Bericat proceden de una comunicación suya (VII Congreso Andaluz de Sociología) y de trabajos que lo citan. **Pendiente:** los átomos IBSE ya guardados en Firebase y el texto del Perfil de Atarfe conservan los nombres antiguos hasta una nueva importación o revisión.

**Atarfe 0.15.0 (mismo día, autorizado por el responsable):** revisión nueva del Perfil que solo renombra el IBSE con las dimensiones de Bericat (Estatus, antes «Vínculo»; Poder, antes «Control») en el texto, las conclusiones y dos indicadores, y añade la limitación sobre la escala y los 8 de 10 estados. Valores sin cambios. Establecida vigente, validada técnicamente (Blas Hermoso, 19/12/2026) y decisión del Grupo Motor del 26/11/2026 (soberana, Bienestar emocional y salud mental) registrada de nuevo sobre ella. Tabla razonada declarada para la 0.15.0.

**Otros cambios (mismo día):** al recargar, COMPÁS abre Inicio (el parámetro `fase` de un enlace se usa una vez y se quita de la dirección). El mapa del distrito muestra las dos entidades locales autónomas, Ventas de Zafarraya (Alhama de Granada) y El Turro (Cacín), con su posición del IGN y enlace al expediente de su municipio.

## 2026-12-18 · Perfil compacto y Perfil infográfico; tab del Informe más directo

**Decisión del responsable:** «un perfil compacto, y uno infográfico. Profesional, currado, de concurso»; el tab del Informe, menos textual y conectado.

**Hechos:**
- Dos pestañas nuevas en el Perfil, a partir del mismo Perfil validado (Art. 17 bis), sin cifras, cautelas ni afirmaciones nuevas (`profileProducts.ts`, `ProfileCompactView`, `ProfileInfographic`):
  - **Perfil compacto:** franja de cifras clave; una tabla de indicadores por ámbito del marco de determinantes (Distrito, provincia, Andalucía y España cuando la fuente los publica), sin duplicados (se conserva el registro con comparadores); conclusiones en tabla (indicadores vinculados expresamente y recomendaciones a las que llevan); recomendaciones por tipo; cautelas del Perfil como notas numeradas. En Zagra la página pasa de unos 18.700 px a unos 9.300 px.
  - **Perfil infográfico:** cabecera con cifras clave; conclusiones en tarjetas; gráfico de puntos del municipio frente a su entorno, con escala por fila y sin colores de valoración (Art. 17 quater); priorización ciudadana en barras; activos de Localiza Salud; recomendaciones en tres columnas.
  - Ambos se imprimen o guardan en PDF solos (A4).
- Tab del Informe: el acceso al Informe va tras la portada; una fila de fuentes (estudios, activos, priorización, estadística, archivo) lleva a cada una; la cronología abre los documentos en el lector.

**No verificado:** impresión en papel; Atarfe y otros expedientes con perfiles de estructura distinta.

## 2026-12-18 · Enlaces internos, primera aplicación (CONTRACT-INTERNAL-LINKS)

**Hechos:**
- Registro único de destinos (`src/ui/navigation/objectLinks.ts`) y componente `ObjectLink`; `openObject` en App resuelve cada objeto: Informe (lector), documento (lector), Perfil, pieza del Perfil (C*n*, R*n*: abre el documento vigente situado en ella y la resalta), Plan de acción (Plan resultante), decisión del Grupo Motor, Plan Local de Salud, Proceso, agendas y evaluación.
- «Volver a …» restaura pantalla y posición de lectura; «Volver arriba» aparece cuando el inicio queda fuera de la vista. La pila se vacía al cambiar de ámbito.
- Las fases del esquema de progreso de Inicio son enlaces: la fase 1 abre el Informe en el lector; la del Plan, el Plan resultante.
- Las menciones C*n* y R*n* del Plan Local de Salud (pantalla) y del árbol del Plan de Zagra llevan a la pieza del Perfil.

**Pendiente (inventario del §7 del contrato):** resto de menciones en Proceso, Priorización, Implantación y Evaluación; referencias cruzadas en Word y PDF.

## 2026-12-18 · Logo de la Consejería: «Presidencia, Sanidad y Emergencias»

**Hechos:** el Decreto del Presidente 9/2026, de 9 de julio (BOJA extraordinario 12, 09/07/2026), crea la Consejería de Presidencia, Sanidad y Emergencias; la cenefa mostraba «Sanidad, Presidencia y Emergencias». La web de identidad corporativa de la Junta no publica todavía el logo de la marca genérica con la denominación nueva (el kit de marca genérica es de abril de 2025). Se compone sobre el logo anterior: misma marca genérica y filete, texto en Noto Sans Medium al mismo cuerpo, interlínea y centrado. Rótulo del registro de logos actualizado.

**Hipótesis:** si la Junta publica el archivo oficial, debe sustituir a esta composición. Las citas bibliográficas de documentos publicados con la denominación anterior (ESA 2030, PESMA-A) se conservan tal como se publicaron.

**Lector de documentos (mismo día):** el tab del Informe abre con un acceso directo («Leer el Informe») que muestra el PDF dentro de COMPÁS y, en el Informe, el texto por apartados; en el archivo, «Leer» abre el documento y «Ficha» lleva a sus metadatos.

## 2026-12-18 · Plan Local de Salud más sintético; objetivo estratégico como meta

**Decisiones del responsable (18/12/2026):** el objetivo estratégico es la meta a largo plazo y tiene que verse; la tabla «Indicadores del Perfil» del Plan Local de Salud sobra («paja»); las conclusiones y recomendaciones tienen que ser más sintéticas y visuales.

**Hechos:**
- Se retira del Plan Local de Salud la tabla «Indicadores del Perfil» (repetía las cifras clave; el panel completo está en el Perfil).
- Apartado 3 del Plan Local de Salud: conclusiones y recomendaciones en tarjetas, solo con sus enunciados (el tipo de recomendación delante); una línea remite al Perfil para el desarrollo y la evidencia.
- Objetivo estratégico de Zagra: «meta del Plan a largo plazo». Encabeza la diapositiva del mapa del Plan como título, en banda propia, y tiene más tamaño en el árbol. En el Plan de un vistazo figura como «Meta del Plan».

**Pendiente:** el tono de los textos del Perfil («menos complacientes») es redacción del Perfil; COMPÁS no la reescribe al mostrarla. Se cambia en una revisión nueva del Perfil (Actualizador).

## 2026-12-18 · Zagra: objetivo estratégico del Plan de Acción

**Decisión del responsable:** el Plan de Zagra necesita un objetivo estratégico que cubra las dos líneas, sus cuatro objetivos generales y sus ocho específicos. No es un objetivo que haya que cumplir: redacción libre, precisa y que cubra ambas líneas. La estructura aprobada el 17/12 no cambia.

**Hechos:**
- `ZAGRA_STRATEGIC_OBJECTIVE` (`ZagraApprovedPlanDefinition.ts`): «Mejorar el bienestar emocional, las relaciones sociales y la autonomía de la población de Zagra a lo largo del envejecimiento, apoyándose en los activos para la salud del municipio y en su recomendación desde los servicios sanitarios y comunitarios.» No tiene indicador propio.
- Lo muestran el árbol del Plan aprobado, la diapositiva del mapa del Plan en Proceso, la descarga en Markdown, el documento del Plan (Word y PDF; también al descargar el Plan ya registrado, sin tocar su validación) y el Plan Local de Salud («El Plan de un vistazo» y el apartado 5).
- `PLAN_STRATEGIC_HEADING`: el lector de estructura (`readPlanStructure`) no lo toma por una línea; `readPlanStrategicObjective` lo devuelve.
- La diapositiva del mapa ya no dice «propuesta única» ni «propuesta para deliberación»: dice Plan aprobado.

- Revisión en pantalla (Plan, Plan Local de Salud y Perfil de Zagra): quedaban textos de la elección retirada («recomendaciones elegidas») en el Plan Local de Salud, Priorización, decisión del Grupo Motor, trazabilidad, Zagra elige y la diapositiva de conclusiones. Se corrigen. «El Plan de un vistazo» cuenta también el objetivo estratégico.

**Supuesto:** la validación técnica registrada en Firebase se conserva. El objetivo estratégico encabeza el Plan sin cambiar líneas, objetivos ni indicadores.

## 2026-12-18 · Conclusiones y recomendaciones aceptadas con el Perfil (metodológico v3.5.0)

**Decisión del responsable:** «las conclusiones y recomendaciones no se discuten. Se aceptan. Luego el grupo motor las conoce y decide qué impacto y efecto tendrán sobre el plan de acción. Y así simplificamos compás.»

**Hechos (cambios):**
- Doctrina: Art. 16 ter e I-LHPM-16 reescritos (metodológico 3.5.0); custodia §7 (1.5); índice, catálogo del Plan §17 y CLAUDE.md alineados.
- `profileChoices.ts`: `pendingProposals` devuelve vacío; `chosenProposals` devuelve todas salvo los descartes registrados antes de hoy, que se conservan como historial.
- Interfaz: se retiran la pestaña «Elección del equipo técnico», el botón «Revisar selección», el bloqueo de validación por propuestas pendientes y el paso de elección del recorrido asistido en Inicio. La auditoría I-LHPM-16 solo exige autoría de las decisiones históricas. La nota de cierre de la reunión ya no dice «quedan N por elegir».
- `ProfileChoiceMenu.tsx` queda en el código sin uso en pantalla (lo usan las pruebas del historial); retirarlo es una decisión aparte.

**Comprobaciones:** tsc limpio; 3453 pruebas y 2 omitidas; lint en la línea base (6); build correcto.

**No verificado:** comportamiento con los expedientes reales de Firebase en pantalla.

## 2026-12-18 · Distrito Sanitario Granada Metropolitano: todos sus ámbitos en COMPÁS y en la portada

- Fuente: «Informe Semestral RELAS 2026» (diciembre), hoja del Distrito, entregada por el responsable.
  `granadaMetropolitanoDistrict.ts` reproduce su relación con el código INE del catálogo provincial
  y la situación RELAS tal como consta (fase, Plan Local, activo o inactivo y fecha, nota).
- Decisiones del responsable (18/12/2026): la mancomunidad de Alhama de Granada reúne 8 municipios;
  Fornes es municipio (INE 18077) y entra en ella. Ventas de Zafarraya (ELA de Alhama de Granada) y El
  Turro (ELA de Cacín) no son ámbitos propios. La composición declarada en el catálogo común prevalece
  sobre la guardada en el expediente. Todos los ámbitos se ven en la portada, discretamente.
- El catálogo común pasa de 10 a 75 ámbitos: 73 municipios y la mancomunidad (los existentes conservan
  su identificador). El expediente de un ámbito nuevo se crea al abrirlo y llega a Firebase con el
  primer contenido guardado, como en el resto del catálogo.
- Portada (rectificado por el responsable el mismo día): arriba, sobre el mapa del Distrito, un
  pequeño botón por municipio en su lugar (azul, RELAS; gris, sin adhesión); el nombre y la
  situación RELAS aparecen al señalarlo; los 8 de la mancomunidad abren su expediente común. Los
  ámbitos fuera del Distrito (Prueba) van como botones junto al mapa. Contornos: IGN (CC BY 4.0),
  versión TopoJSON de es-atlas 0.6.0, en `granadaMetropolitanoMap.ts`, generado.
- Segunda rectificación (18/12/2026, tarde): mapa pequeño arriba que abre un mapa grande flotante
  con el nombre de los 81 municipios (rótulos colocados sin solaparse al generar el mapa) y de la
  mancomunidad; pulsar un municipio abre su expediente. Granada capital se dibuja con sus 8 distritos
  municipales: Ayuntamiento de Granada, IDE Geogranada, «Distritos municipales» (Shape de 2004, ED50
  UTM 30N, pasado a WGS84 con Molodensky y simplificado); al pulsar un distrito se abre Granada.
- Cuentas (18/12/2026): administradoras de COMPÁS en `compas_admins`: blas.hermoso@gmail.com (ya lo
  era) y blasr.hermoso.sspa@gmail.com (usuario de correo y contraseña, alta en la consola de
  Firebase). claudeps2027@gmail.com es la misma cuenta de Google que blasr.hermoso.sspa, renombrada;
  en Authentication es otro usuario (proveedor Google); por decisión del responsable, también
  administradora (`compas_admins/NjZCQ9cw…`, mismos permisos). El secreto FIREBASE_SERVICE_ACCOUNT_COMPAS_98DD7 no existía: el despliegue
  automático de `firestore.rules` fallaba desde el 19/10/2026. Las reglas publicadas (01/12/2026)
  equivalían a las del repositorio salvo la sangría de `compas_deleted_scopes`.
- Arreglo (18/12/2026, autorizado por el responsable): federación de identidad, sin claves. En
  compas-98dd7: grupo `github`, proveedor `compas-repo` (solo `bhermoso/compas-ng-renovado`) y
  cuenta de servicio `compas-github-deploy` con firebaserules.admin, datastore.user,
  firebaseauth.viewer, firebase.viewer y serviceusage.serviceUsageConsumer. Los flujos
  `deploy-firestore-rules.yml` y `grant-compas-admins.yml` la usan. Comprobado: despliegue de
  reglas en verde (run 50328000407) y altas de administradoras en verde (run 50328383216: las tres
  cuentas activas).
- Pendiente: la cobertura ESCA por UGC (`escaCoverage.ts`) solo conoce los ámbitos anteriores.


## 2026-12-18 · Zagra, modelo de referencia de la presentación del Grupo Motor; Atarfe adaptado

- Decisión del responsable (18/12/2026): Zagra es, hasta nuevos cambios, el modelo de referencia al
  que se adaptan todos los expedientes. Se empieza por la presentación de Proceso de Atarfe, que
  usaba el modelo antiguo («Presentar el recorrido y la próxima reunión»).
- Hechos: el guion de Zagra (`zagraMeetingPresentation.ts`) llevaba en su propio archivo las piezas
  comunes y `ProcessPanel` solo lo activaba para Zagra. Las piezas comunes pasan a
  `meetingPresentation.ts` (tarjetas de evidencia y relatos, deduplicación, resultados del Perfil
  vigente, síntesis, tarjeta del Perfil, activos validados y cierre sin Plan); el registro
  `meetingPresentations.ts` elige el guion de cada expediente. El guion de Zagra sale idéntico
  (comparación de su salida antes y después del cambio).
- Atarfe (`atarfeMeetingPresentation.ts`) sigue la secuencia de Zagra con sus datos: hitos
  registrados (los posteriores al 26/11/2026 se proyectan tal como constan), pirámide del Padrón
  2025 (INE, tabla 68535), comparación territorial, mujeres y hombres, secciones, epidemiología,
  resultados del Perfil vigente sin repeticiones, Monitor de bienestar socioemocional, activos
  validados de Localiza Salud por temática y conclusiones y recomendaciones elegidas. Sin Plan
  validado, cierra con «Lo que la sesión tiene que decidir», leído del expediente (validación del
  Perfil y elecciones pendientes, decisión del Grupo Motor del 26/11/2026 sobre otra revisión,
  tabla de correspondencias, Plan sin versión validada). La sesión no tiene fecha: «fecha por fijar».
- La presentación antigua de Atarfe sigue disponible como archivo documental del proceso.
- Comprobaciones: suite completa en verde, compilación correcta y lint sin problemas nuevos (6
  previos). Comprobado con el expediente real de Atarfe en la versión publicada (72ba6ef): 22
  diapositivas. La revisión detectó repeticiones (población total del Padrón 2025 y resultados del
  Monitor, 65 años o más y recuentos de Localiza Salud proyectados también como tarjetas del Perfil), corregidas en los commits siguientes.
- Todos los expedientes (18/12/2026, tarde): `genericMeetingSlides` aplica el modelo a cualquier
  expediente sin guion propio, con lo que tenga: hitos registrados como recorrido, pirámide del
  Padrón si COMPÁS la conserva (Atarfe, Fuente Vaqueros), diapositivas del Perfil, resultados sin
  repeticiones, Monitor, activos validados, síntesis y lo pendiente. Sin Perfil, la tarjeta dice
  «Por incorporar». Zagra y Atarfe conservan su guion propio.
- Pendiente: láminas narrativas propias de Atarfe
  («Lectura para la acción»), que redacta el equipo técnico y COMPÁS no genera.


## 2026-12-15 · Prueba es el laboratorio: lo consolidado allí pasa a COMPÁS

- Decisión del responsable: Prueba es un laboratorio; lo que se consolida en Prueba forma parte de
  COMPÁS para cualquier expediente (arquitectura, estructura, narrativa).
- Armonización con Inicio: cada pantalla con el color de su fase y su rótulo de fase en la portada
  (VISUAL-CONTRACT §16).
- Catálogo de acciones-tipo por entorno y, dentro de él, por área temática (categorías de la
  priorización de Zagra y cuatro áreas más), con el lenguaje visual de Inicio (CONTRACT-ACTUATION-
  TEMPLATES §3 quater).
- Primera aplicación: el entorno de las 175 acciones-tipo, fijado por el responsable en la agenda de
  Prueba, pasa al catálogo (`actionTypeSettings.ts`). En la EPVSA sigue al programa; en los demás
  instrumentos, acción por acción. Al añadir una acción-tipo, el botón nombra su entorno («Añadir al
  entorno sanitario») y hay otro para «Sin asignar» (CONTRACT-ACTUATION-TEMPLATES §4, I-ACT-TPL-4).

## 2026-12-15 · Revisión crítica de Prueba: una sola fuente de estado

- Hechos: una revisión de Prueba hecha por un agente sin esta conversación (no a ciegas: recibió
  CLAUDE.md y la memoria) encontró Inicio «8 de 8 pasos» mientras el Plan de Acción avisaba de que su
  última versión validada se basó en otra decisión del Grupo Motor, y un Perfil de cinco apartados y
  cuatro páginas de datos validado sin aviso.
- Cambio: Inicio deja pendientes «Validación del Plan de Acción» y «Plan Local de Salud» si la última
  versión validada no corresponde a la decisión vigente; la validación del Perfil avisa de la
  estructura incompleta en Inicio y en el Perfil (CONTRACT-ACTION-PLAN-CATALOG §21 bis).
- Punto 4 del plan: la agenda muestra «Por concretar» (sin vínculo con el Plan, sin responsable, sin
  fecha), con recuento y filtro, y las tarjetas lo señalan (CONTRACT-AGENDA-ACTUATIONS).
- Punto 3 del plan: los indicadores siguen siendo literales de su fuente (decisión del 30/11/2026,
  CONTRACT-ACTION-PLAN-CATALOG §14.6); el Plan de Acción muestra ahora, bajo cada indicador, su
  «Medición en el municipio» con la ficha de medida. Los 32 indicadores del catálogo la tienen.
- Estructura del Perfil por rótulos (punto 2 del plan tras la revisión crítica): Padul y Fuente
  Vaqueros dejan de señalarse (en Padul la portada y la salud salen de los resultados; Fuente Vaqueros
  omite con razón «Convergencias y divergencias»). Prueba sigue señalada: le faltan «Lo que no
  sabemos» y «Paso al Plan de Acción». Con la comprobación fiable, un Perfil incompleto ya no se
  valida (decisión del responsable: «corrige lo de la validación»).
- Validación del Perfil: se mantiene el aviso y no el bloqueo. La comprobación de estructura es
  heurística y hoy señala también Perfiles reales (Padul: «Seis páginas de datos no reconocidas»;
  Fuente Vaqueros: «Siete apartados no reconocidos»); bloquear impediría validar sus próximas
  revisiones por una lectura automática no verificada.
- Mejoras de lectura: fechas legibles en las versiones del Plan y en el Plan en pantalla (el mismo
  texto que Word y PDF), «Ámbito» con el nombre del municipio, valores con coma decimal en las
  líneas base, preguntas de evaluación con el nombre del indicador y, en la agenda, «EPVSA LE1» en
  lugar de «Línea LE1» (es la línea de la Estrategia, no del Plan).
- Necesidades no priorizadas: una propuesta de COMPÁS que nadie editó se renueva cuando cambia la
  decisión del Grupo Motor (el Plan de Prueba decía «en su decisión del 14/12/2026» con la decisión
  del 15/12 vigente). Lo redactado por una persona se conserva.
- Prueba 0.6.0 (decisión del responsable, ejecutada por Claude): C1 conserva las cifras oficiales y
  declara que el envejecimiento no es un rasgo del municipio; R1 pasa de Abordar a Conocer: medir la
  soledad no deseada y la autonomía que el Informe señala sin cuantificar.
- Pendiente señalado por la revisión: C1 de Prueba (población joven) no sostiene R1 (envejecimiento);
  indicadores del Plan de ámbito autonómico o nacional; agenda de Prueba con actuaciones de líneas no
  adoptadas.

## 2026-12-15 · Indicador «Perfil» en ámbar sin salida (Prueba)

- Aviso del responsable: tras sustituir la versión validada por otra recién validada, el indicador «Perfil»
  seguía en ámbar y no podía hacer nada con las tres recomendaciones marcadas.
- Hechos observados en Prueba (0.3.0): el detalle daba dos motivos. (1) Marcas en R1, R2 y R3: «El texto
  actualizado no la deja reconocer». Sus recomendaciones están redactadas sin el formato «Rn. Tipo.
  Texto. Deriva de Cn.»; el texto de partida tampoco las dejaba reconocer, y el Actualizador las volvía
  a marcar en cada revisión. (2) «Páginas de datos: diferencias», anunciadas aunque recompilar no
  cambiara el texto, y «Indicadores: 0 añadidos y 0 actualizados» contado como cambio.
- Corrección (CONTRACT-PROFILE-UPDATER 1.9.0): solo se marca la propuesta que la actualización pierde;
  la marca heredada se retira; solo se anuncia lo que modifica el Perfil.
- Recorrido hecho en Prueba con permiso del responsable: revisión 0.4.0 creada con el Actualizador (sin
  marcas en R1–R3), vigente, 6/6 propuestas elegidas y validada. La comparación con la descarga
  guardada quedó sin diferencias, pero el indicador seguía en ámbar: la consulta del día, idéntica a la
  descarga guardada, «cambiaría» las páginas de datos solo por su fecha. Corregido (UPDATER 1.9.1 §10).
- Agenda anual: el tablero muestra una columna por entorno (sanitario, comunitario, educativo, laboral);
  «Sin asignar» solo aparece si alguna actuación está sin entorno. El tablero desplaza dentro de su
  marco y el rótulo de cada columna, con el color de su entorno, queda fijo arriba: con 104 tarjetas en
  el comunitario, al bajar se perdía el encabezado y las filas parecían mezclar entornos.

## 2026-12-14 · Motor editorial común de los documentos

- Decisión del responsable: de todos los productos de COMPÁS, un documento editable y otro PDF, muy
  elegantes, profesionales y técnicos, y agradables de leer (VISUAL-CONTRACT §15).
- Hecho: los Word y PDF existentes (Perfil en Word, Plan de Acción, Plan Local de Salud, Informe de
  Evaluación, ficha del indicador) salían con diseños distintos y sin portada, índice ni cabeceras.
- Cambio: motor común (`src/application/documents/`) con portada, índice, cabecera y pie, Inter incrustada
  (OFL), tablas, destacados y fichas de datos. Lo usan los cinco documentos anteriores y uno nuevo: la
  agenda anual en Word y PDF, por entornos y con la ficha de cada actuación.
- Pendiente, por orden: priorización (decisión del Grupo Motor, tabla de correspondencias y priorización
  COMPÁS), diagnóstico territorial (estadística y activos), memoria del proceso, informes de los estudios
  complementarios y consulta «elige»; PDF de la ficha del indicador.
- No verificado en Word para Windows: la muestra se comprobó con LibreOffice. Word incrusta solo la
  variante normal de Inter; los títulos en negrita los resuelve con la fuente instalada o los sintetiza.

## 2026-12-14 · Armonización visual con Inicio

- Decisión del responsable: repaso visual de todas las páginas tomando Inicio como modelo.
- Hechos medidos en la web publicada (Prueba): el texto sin tamaño propio heredaba los 18 px de la
  raíz (cientos de elementos en Diagnóstico, Priorización, Plan de Acción, Plan Local, Implantación y
  Gestor); los títulos de bloque repetían los 30 px del título de página; Evaluación y la agenda usaban
  16,5 px en etiquetas, tablas y botones. Inicio usa 14 px en el cuerpo, 17 px en los rótulos de
  sección y 21 px en los títulos.
- Cambio: el cuerpo de las páginas pasa a 14 px; títulos de bloque a 21 px, h3 a 16,5 px y h4 a 15 px,
  sin tocar los tamaños propios del Perfil ni del Plan Local de Salud; controles de formulario y botón
  de acción principal con el aspecto de Inicio. El recorrido asistido de Inicio adopta el lenguaje del
  ciclo de la portada: número, verbo y color de fase, estado de cada paso y recuento.
- Corregido: la ficha de una actuación toma el entorno nuevo cuando se mueve la tarjeta con la ficha
  abierta y ya no avisa de cambios sin guardar.
- Pendiente de comprobar con expedientes reales tras la publicación: páginas con contenido que el
  expediente local vacío no muestra (tablas de evaluación, documento del Plan Local de Salud).
- Repaso tras publicar (#443), medido con Prueba en todas las vistas y sub-vistas: quedaban 16,5-18 px
  en el informe de estudios, el resumen de validación del Perfil, textos de selección del Plan, el
  Gestor y la ficha de actuación, y 25 px en los títulos de los espacios del Perfil. Corregido.
- Agenda (aviso del responsable: «las fichas de acciones se ven muy mal, con parte del texto oculto»):
  los nombres cortados con «…» se muestran enteros con la primera frase de la medida; sin guiones de
  corte; columnas de al menos 190 px; menú de la tarjeta sin recorte; la línea estratégica se rotula
  por su código, con el texto entero al pasar el puntero y en la ficha; nombre y línea de la ficha en
  campos de varias líneas. Los paneles dentro de un desplegable pierden el marco de tarjeta.

## 2026-12-14 · GRAFA y GRUSE como recursos sanitarios de orientación comunitaria

- Decisión del responsable: GRAFA y GRUSE son recursos sanitarios de orientación comunitaria, activos
  validados del sistema sanitario; entran en el catálogo de actuaciones-tipo, y después podrán entrar
  otros como los grupos de deshabituación tabáquica (CONTRACT-ACTUATION-TEMPLATES §3 ter).
- Hechos: en Localiza Salud constan como recursos/activos, no como actividades. En la provincia de
  Granada hay 23 fichas de GRAFA y 26 de GRUSE; las de los municipios de los expedientes son nueve
  (§3 ter). Prueba, con los datos de Atarfe, tiene GRAFA (47600) y GRUSE (61584).
- Agenda de Prueba: las 175 acciones-tipo se cargaron el 14/12/2026 en sus entornos (103 comunitario,
  30 sanitario, 26 educativo, 16 laboral), con permiso del responsable para intervenir en Prueba.
- Fallo observado, sin corregir: si se cambia el entorno de una actuación desde su tarjeta con la ficha
  abierta, la ficha conserva el entorno anterior y avisa de cambios sin guardar al salir.

## 2026-12-14 · SIMA y SIDEMA en la estadística territorial

- Decisión del responsable: enriquecer el diagnóstico territorial y, con él, el Perfil, para todos
  los expedientes, actuales y futuros.
- Hechos: SIDEMA (IECA, actividad 1954) publica provincia, Andalucía y España, no el municipio.
  SIMA publica por municipio nacimientos, defunciones y crecimiento vegetativo (consulta 22084, 2025,
  con Granada y Andalucía) e índices de envejecimiento y dependencia (51744, 51752; 2022, sin ámbitos
  superiores). Defunciones por edad (22402) y por causa (40249) quedan sin comprobar: la descarga de
  la primera llega cortada y la segunda no se ha descargado.
- Catálogo 2026-12-14 (57 indicadores): cinco municipales del SIMA y seis de referencia supramunicipal
  del SIDEMA. La página «Contexto y población» del Perfil los recoge en la próxima revisión de cada
  expediente con el Actualizador.

## 2026-12-14 · Acciones-tipo: revisión de literalidad y de la selección

- Literalidad: las 1.439 entradas literales están enteras en su fuente, partidas solo por saltos de
  página; se retiró el enlace «índice» de cuatro acciones de Soledades (#433).
- Selección: el responsable retiró 20 entradas que eran objetivos u orientaciones o de ejecución no
  local y mantuvo cuatro dudosas (EPVSA P01-10, P02-09, P06-27, P08-31). Quedan 175 acciones-tipo
  (125 EPVSA, 50 de otros instrumentos). Las actuaciones ya registradas en agendas conservan sus datos.
- Decisión del responsable: «literal es literal»; el catálogo ofrece solo acciones de redacción
  literal de los instrumentos estratégicos. Dejan de ofrecerse las 157 heredadas (125 del catálogo
  histórico y 32 fichas de Padul) y las propias; la ficha ya no se guarda como actuación-tipo propia.
  Los datos se conservan y las actuaciones ya registradas no cambian.

## 2026-12-13 · Recorrido asistido del expediente en Inicio

- Decisión del responsable: recorrido totalmente asistido; donde se interrumpa por
  falta de información o de una decisión, una solución que permita avanzar
  (CONTRACT-ACTION-PLAN-CATALOG §21).
- Inicio recorre todo el ciclo (Informe, Perfil, elección, validación, del Perfil al
  Plan, validación del Plan, Plan Local de Salud, implantación, evaluación) y señala
  el siguiente paso. Cada paso pendiente ofrece la propuesta, la herramienta en el
  mismo paso (elección del Perfil, tabla de correspondencias) o el acceso a donde se
  resuelve (decisión del Grupo Motor, incorporar Informe o Perfil, agenda,
  evaluación). Una prueba comprueba que ningún paso pendiente queda sin salida.

## 2026-12-13 · Elección del equipo técnico en Inicio

- Decisión del responsable: la herramienta de elección de conclusiones y
  recomendaciones, preceptiva antes de validar el Perfil, debe estar donde se
  decide, en todos los expedientes.
- Inicio, paso «Elección del equipo técnico»: desplegable «Elegir o descartar una
  a una» con el mismo menú de la pestaña del Perfil (registro con autoría y
  fecha, historial, motivo del descarte). Abierto mientras quedan propuestas sin
  resolver; disponible hasta que el Perfil se valida.
- Correcciones observadas al recorrer los expedientes:
  - «Revisión nueva del Perfil» en Inicio ya no registra la preselección al hacer
    vigente la revisión: la elección es el paso siguiente (CONTRACT-ACTION-PLAN-CATALOG §20.6).
  - «Establecer como vigente» en «Gestión y versiones» mostraba después la revisión
    anterior; ahora muestra la nueva vigente.
  - El menú de elección muestra junto a cada propuesta las marcas del Actualizador
    (en Alfacar 0.13.0, R4 no las mostraba).
  - Tabla de correspondencias: el título de la recomendación ya no es su tipo
    («Contrastar»); aviso de Inicio con la concordancia corregida («declárala»).
- Alfacar: la revisión 0.13.0 se estableció como vigente desde «Gestión y
  versiones», sin registrar elecciones (autorización del responsable).

## 2026-12-13 · La tabla de correspondencias la declara el responsable

**Decisión del responsable:** «no quiero heurística en compás»; la tabla de
correspondencias la declara él (CONTRACT-ACTION-PLAN-CATALOG §19 y §20).

**Hechos observados antes del cambio** (web 1ca01eb, Alfacar, Perfil 0.12.0):
la preselección por palabras proponía 15 relaciones, 5 sin fundamento (R5 a
Adicciones por «cribado» y a Bienestar por «participación»; R7 a Bienestar; R9,
de método, a Bienestar por «activos»; R10 a Hábitos por «género»).

**Cambios.**
- Retirados: la línea por el encabezado, la línea por el contenido, la detección
  de recomendaciones de método y de ejes de equidad por palabras, y la tabla
  general de correspondencias con su panel.
- La tabla de correspondencias llega vacía, muestra el texto completo de cada
  recomendación y, junto a cada línea, los activos validados de Localiza Salud.
- El asistente de Inicio se detiene en la tabla mientras no esté validada.
- Se conservan las tablas propias ya validadas (Atarfe, Zagra).

**Pendiente.** Declarar y validar la tabla en Alfacar, Churriana de la Vega,
Fuente Vaqueros, Loja, Padul y Prueba, según corresponda.

## 2026-12-13 · Preselección por contenido; tabla general 1.1.0 (retirada el mismo día)

- Si el encabezado de una recomendación no nombra ninguna línea, la preselección
  la reconoce por su contenido: su encabezado y su fundamento (PR #426 a #428,
  CONTRACT-ACTION-PLAN-CATALOG §19.2).
- Se propone la línea con más objetivos que reconocen ese contenido, y también la
  que se queda a uno de ella, hasta dos. Las recomendaciones de método no se
  relacionan así.
- Tabla general 1.1.0, validada por el responsable el 13/12/2026: «cardiovascular»
  se añade a los temas de HAB-OE1.2 y HAB-OE2.1.
- Resultado en la web antes de esta última versión:
  - Alfacar: 6 relaciones.
  - Churriana de la Vega: 4.
  - Loja: 8.
  - Fuente Vaqueros: 1 (Equidad).
  - Padul: ninguna, pendiente de comprobar tras la PR #428.

## 2026-12-13 · Actualizador de perfiles: «Crear las revisiones» no se activaba

**Hechos observados.**
- Al abrir el Actualizador desde «Abrir Actualizador con cambios detectados» sin
  cambios recomendados, no quedaba marcado ningún cambio. La vista previa estaba
  desactivada, y con ella «Crear las revisiones».
- Con los cambios habituales, la vista previa bloqueaba Alfacar, Zagra y Prueba:
  «el texto actualizado deja sin reconocer» alguna recomendación (R4, R3, R1-R3).
- Padul quedaba bloqueado por indicadores con varias filas compatibles.

**Cambios (CONTRACT-PROFILE-UPDATER §8.5 y §8.6).**
- Sin cambios recomendados, el Actualizador parte de los habituales.
- Una propuesta que el texto actualizado no deja reconocer conserva su redacción
  anterior y queda marcada para revisar.
- Un indicador ambiguo no se actualiza y queda marcado. En ninguno de los dos
  casos se bloquea la revisión.

## 2026-12-13 · Medidas literales de los quince programas de la EPVSA

**Hechos observados.**
- El catálogo de actuaciones-tipo procedía del histórico, sin verificar contra
  la EPVSA, y el repositorio solo tenía los programas P01 y P03.
- Se descargaron de la ficha oficial de la Estrategia los programas P02 y P04
  a P15 (versión de 2 de abril de 2024) y el documento de programas.

**Cambios.**
- `epvsaProgramMeasures.ts`: 326 medidas literales, con su programa, número,
  apartado y página.
- Una prueba comprueba el inicio y el final de cada medida contra el texto
  extraído.
- El repositorio de actuaciones-tipo las ofrece con el origen «EPVSA, texto
  literal», en cada programa antes que las heredadas.
- Contrato: CONTRACT-ACTUATION-TEMPLATES §3.

**Ampliación del mismo día (decisión del responsable: «cualquier acción-tipo
que incluyan el resto de estrategias, planes estratégicos y documentación
estratégica»).**
- `strategicActions.ts` reúne 1.113 acciones literales de ocho instrumentos:
  ESA 2030, ESCA, PESMA-A, Plan de mayores, Plan de Infancia, Marco de las
  Soledades, Plan de Acción de Salud Mental y Plan de Prevención del Suicidio.
- En el repositorio aparecen en la vista «Otros instrumentos estratégicos», que
  se carga aparte.
- Plan de mayores: el PDF no codifica los dígitos. Su texto se tomó por
  reconocimiento óptico y se comprobó letra a letra; 13 medidas sin dígitos
  recuperables quedan fuera.
- Los instrumentos sin acciones propias constan en el contrato (§3,
  «Instrumentos sin acciones-tipo»).

**Corrección del responsable (13/12/2026): «lo que te pedí fueron acciones, no
objetivos».** Muchas «acciones» de la ESA, la ESCA, Soledades y los planes
estatales, y parte de las medidas de la EPVSA, son objetivos u orientaciones.
Se fija el criterio de acción-tipo (CONTRACT-ACTUATION-TEMPLATES §3 bis). COMPÁS
propone una selección de 195 entradas (133 de la EPVSA y 62 de los demás
instrumentos), que el responsable validó ese mismo día; el repositorio solo
ofrece esas. La ficha de una acción de otro instrumento recoge su marco, su
línea y su objetivo.

**No verificado.** La extracción automática se comprueba en el inicio y el
final de cada acción, no en su interior. Las acciones largas revisadas a mano
no mostraban texto ajeno.

## 2026-12-13 · Marco de evaluación por menús en todos los expedientes

**Decisión del responsable.** Tiene que haber armonía entre expedientes: el
marco de evaluación se elige en los menús también en los expedientes con un
marco anterior en texto libre (Atarfe). Contrato: CONTRACT-ACTION-PLAN-CATALOG
§13, punto 5.

**Cambios.**
- Un marco en texto libre ya no cuenta como completo cuando la línea tiene
  objetivos incluidos.
- Al aceptar la preselección, o al elegir en los menús, el texto anterior se
  guarda como `previousNarrative` y se sigue mostrando como historial.
- El asistente de Inicio propone la preselección en esas líneas.
- Las versiones del Plan ya validadas no cambian.

## 2026-12-13 · La web no abría; Inicio solapado; planes que no se generaban solos

**Hechos observados.**
- En un Chrome cuyo último expediente tiene un Perfil sin recomendaciones que
  nombren una línea, la aplicación quedaba en blanco. La causa era el asistente
  de Inicio, que lanzaba «Una tabla validada necesita al menos una
  correspondencia». Corregido en #415: el paso queda bloqueado con su motivo,
  y ningún fallo del asistente impide abrir la aplicación.
- Inicio se veía solapado porque el contenedor flexible en fila ponía lado a
  lado el selector de ámbito, la portada y el asistente. Pasa a columna.
- En Zagra, con el Plan validado, el Plan de Acción solo se descargaba y el
  Plan Local de Salud esperaba al botón «Generar».

**Cambios.**
- El Plan de Acción se genera solo con las líneas y los objetivos incluidos y
  se lee en pantalla en «Plan resultante», con la fecha y la autoría de la
  última validación.
- El Plan Local de Salud se genera solo en cuanto hay Perfil y Plan de Acción
  validado. Se muestra abierto, con sus pendientes y sus descargas.

## 2026-12-12 · Tabla general de correspondencias (§20)

**Decisión del responsable.** Una tabla de correspondencias para todos los
expedientes, sobre todas las líneas y objetivos actuales del Plan de Acción.
Se valida una vez y vale hasta que cambie el catálogo, cosa que COMPÁS avisará
con un botón. Queda contratada en CONTRACT-ACTION-PLAN-CATALOG §20. El §19.3
pasa a apoyarse en la tabla general, y no en la coincidencia de vocabulario.

**Cambios.**
- `generalCorrespondence.ts` (versión 1.0.0): los 32 objetivos específicos de
  las cinco líneas, cada uno con sus temas de recomendación, sus temáticas de
  Localiza Salud y su marca de equidad.
- Huella del catálogo y estado de la tabla: propuesta, validada o catálogo
  cambiado.
- `correspondenceFromGeneral`: tabla validada del expediente derivada de la
  general. La aplican Priorización y el asistente de Inicio cuando el
  expediente no tiene tabla propia.
- Panel «Tabla general de correspondencias» en Priorización.

**Validación.** El responsable validó la tabla general el 12/12/2026, con la
prevención cardiometabólica en Hábitos saludables y sin objetivos de equidad
en Adicciones (la perspectiva la aporta la línea de Equidad). Queda registrada
con la huella del catálogo de ese día. Se aplica a los expedientes sin tabla
propia; Zagra y Atarfe conservan la suya.

**Comprobaciones.** Suite: 3361 pruebas y 2 omitidas. Lint en la línea base
(3 errores, 1 aviso).

## 2026-12-12 · Preselección por el Perfil, los activos y la equidad (§19)

**Decisión del responsable.** En cualquier expediente, COMPÁS preselecciona
líneas y objetivos en función del Perfil y de los activos, siempre con
perspectiva de reducción de las desigualdades en salud. Después, el Grupo
Motor, o el responsable, acepta o no la preselección. Queda contratada en
CONTRACT-ACTION-PLAN-CATALOG §19.

**Cambios.**
- Nueva tabla declarada «temática de Localiza Salud → línea»
  (`src/application/action-plan/lineProposalSources.ts`, versión 1.0.0).
- `proposeCorrespondence` incorpora los activos validados y la garantía de
  equidad, y deja constancia del motivo de cada objetivo preseleccionado.
  También devuelve las líneas apoyadas solo por activos (que se sugieren sin
  preseleccionar) y las líneas sin objetivo de equidad en el catálogo.
- La tabla de correspondencias muestra las fuentes y los motivos. El asistente
  de Inicio usa los mismos activos.

**Hechos observados.**
- Envejecimiento saludable y Prevención y abordaje de las adicciones no tienen
  ningún objetivo que nombre un eje de desigualdad. En esas líneas, la
  perspectiva la aporta la línea de Equidad.
- Suite: 3354 pruebas y 2 omitidas. Lint en la línea base (3 errores, 1 aviso).

**No verificado.** Comportamiento con los expedientes reales en Firebase. Las
tablas ya validadas (Zagra, Atarfe) no cambian: la preselección solo se
presenta cuando no hay tabla registrada.

## 2026-12-12 · Vigilancia manual, ramas y preselección COMPÁS en Priorización y Plan

Web publicada al empezar: commit 8488156 (fusión de la PR #404).

**Hechos observados.** Ninguna PR abierta. Ninguna rama con trabajo sin
fusionar: `fix/ine-copia-publicada` y `feat/actualizacion-automatica` se
fusionaron aplastadas (#373, #374); `docs/readme-lint` (#222, cerrada) quedó
obsoleta; `datos-ine` es la rama de datos de la copia del INE. Las PR #396 a
#404 (11 y 12/12) no tenían entrada propia: recorrido y deliberación de Zagra y
Alfacar en el guion vigente (#396); menús de propuestas del marco de evaluación
(#397); guardado previo a la validación del Perfil (#398); vincular un Informe
de Salud conservado en el archivo (#399); guion de las seis reuniones
municipales y acceso desde la próxima reunión (#400, #401); propuestas de Padul
y Churriana y trazabilidad por conclusión (#402, #403); validación del Plan
confirmada en Firebase (#404).

**Vigilancia.** El horario de madrugada (02:07 y 03:37 UTC, desde el 11/12) no
produjo ninguna ejecución el 12/12. Las ejecuciones programadas anteriores
llegaron entre 9 y 15 horas tarde (13:31 a 19:56 UTC para un horario de 04:23
UTC). Ejecución manual con escritura (`escribir=true`) el 12/12 a las 09:14 UTC,
con los expedientes cerrados: 10 comprobados, 0 actualizados, 1 omitido, 0
incidencias. El detalle por expediente está en Firebase
(`profile_monitor/current`) y no se ha leído en esta sesión.

**Inferencia, no verificada.** Con ese retraso, una ejecución programada cae
fuera de la ventana de escritura y solo comprueba. Mientras GitHub no cumpla el
horario, la actualización automática depende de lanzarla a mano.

**Cambio (decisión del responsable, 12/12/2026; CONTRACT-ACTION-PLAN-CATALOG
§17).** Perfil: botón «Aceptar preselección COMPÁS» en la elección del equipo
técnico. Priorización: sin decisión vigente del Grupo Motor, preselección de
líneas y objetivos desde la tabla de correspondencias validada, aplicada a las
recomendaciones no descartadas; la tabla se declara y valida en la misma
pantalla; «Aceptar la priorización COMPÁS y generar Plan de acción» registra la
decisión con la modalidad «Priorización COMPÁS aceptada» y crea el borrador de
cada línea que no lo tenía. Plan de Acción: borrador completo con objetivos,
indicadores y herramienta de medición de cada indicador; el Plan resultante
muestra la herramienta. Comprobado con datos sintéticos (3.335 pruebas
superadas y 2 omitidas; compilación correcta; lint sin errores nuevos). Sin
comprobar con expedientes reales.

**Zagra (tarde del 12/12, con autorización del responsable).** Elección del
equipo técnico aceptada (19 propuestas elegidas) y validación técnica de la
revisión 0.9.0. Tabla de correspondencias validada: R1 → Bienestar emocional
(BEM-OE2.1, 2.2, 2.3), R2 → Hábitos saludables (alimentación, instalaciones
deportivas, descanso), R3 → Envejecimiento saludable (soledad no deseada); R5
a R9 sin línea. Priorización COMPÁS aceptada. Envejecimiento quedó sin borrador
nuevo porque se conservó el de octubre en versión incompatible; corregido en
la PR siguiente: un borrador de otra versión pasa al historial y lo sustituye
el preseleccionado. Las líneas muestran «Priorización COMPÁS aceptada» en vez
de «Adoptada por el Grupo Motor».

**Error y corrección (12/12, 15:15).** La priorización COMPÁS se ofreció en
Zagra porque la decisión del Grupo Motor del 28/10/2026 (Envejecimiento
saludable; Bienestar emocional y salud mental) había quedado no vigente al
validar la revisión 0.9.0 del Perfil. Al aceptarla, el código sustituyó esa
decisión sin archivarla; Firebase no conserva la copia anterior del expediente
y el texto íntegro de su motivación se ha perdido. Corrección: una decisión del
Grupo Motor, vigente o no, impide la preselección y su aceptación; la
priorización COMPÁS solo se acepta sin ninguna decisión registrada.

**Atarfe (12/12, tarde).** Elección del equipo técnico aceptada (20 propuestas)
y validación técnica de la revisión 0.12.0. Decisión del Grupo Motor
confirmada sobre ese Perfil con la fecha de su sesión, 26/11/2026 (constaba
10/11/2026, que no coincidía con su motivación). Aprobación del Perfil por el
Grupo Motor registrada con sesión del 26/11/2026 (hito del proceso). El
historial de aprobaciones conservaba una de la revisión 0.11.0 con sesión del
08/12/2026, sin hito que la respalde y sin nada que la cite: el responsable
pide eliminarla. Se añade «Eliminar del historial» para entradas que no son la
vigente y que ninguna consulta «elige» cita.

**Cierre del día.** Web publicada al terminar: 5f9365f (PR #408). PR del día:
#405 (preselección COMPÁS), #406 (borradores de versión incompatible), #407
(la priorización COMPÁS no sustituye una decisión del Grupo Motor), #408
(eliminar entradas del historial de aprobaciones). Suite: 3.338 pruebas
superadas y 2 omitidas; lint con los 3 errores y el aviso previos.

Estado de los expedientes tocados, observado en la web:

- Zagra: Perfil 0.9.0 validado; tabla de correspondencias validada (R1, R2,
  R3); decisión del Grupo Motor del 28/10/2026 restablecida (Envejecimiento
  saludable; Bienestar emocional y salud mental), con la motivación y la
  influencia originales perdidas; Plan de Acción con borradores de ambas
  líneas, el de Hábitos saludables conservado y no adoptado; marco de
  evaluación sin definir; necesidades no priorizadas sin documentar.
- Atarfe: Perfil 0.12.0 validado y aprobado por el Grupo Motor en la sesión
  del 26/11/2026; decisión del Grupo Motor del 26/11/2026 (Bienestar emocional
  y salud mental); historial de aprobaciones depurado. La vigilancia señala
  cambios pendientes para el Actualizador de perfiles.
- Mientras el Perfil de Atarfe estuvo recién validado, Priorización mostró el
  aviso de que la decisión del Grupo Motor debía confirmarse y no ofreció la
  priorización COMPÁS: comprobación de la PR #407 con un expediente real.

**Marco de evaluación por menús (12/12, 17:00; CONTRACT-ACTION-PLAN-CATALOG
§13.5).** Decisión del responsable: el marco se elige en menús de opción
única, tantos como objetivos del Plan: pregunta, momento y línea base por cada
objetivo específico incluido, y responsable por línea. Sustituye a los campos
de texto libre y a los menús de propuestas de la #397. Comprobado con datos
sintéticos (3.340 pruebas superadas y 2 omitidas); sin comprobar todavía con
expedientes reales.

**Zagra, Plan de Acción validado (12/12, 17:27).** Marco de evaluación
elegido en los menús (pregunta del semáforo, cierre de cada año, primera
medición como línea base, coordinación del Grupo Motor) y cuatro necesidades no
priorizadas (C3-R2, C4-R8, R9, C5/C9-C11-R6). Versión validada por Blas
Hermoso.

**Propuesta de COMPÁS en cada paso (CONTRACT-ACTION-PLAN-CATALOG §18).**
Decisión del responsable, para todos los expedientes: tabla de
correspondencias propuesta, preselección de objetivos en las líneas adoptadas
por el Grupo Motor, marco de evaluación preseleccionado y necesidades no
priorizadas propuestas. Comprobado con datos sintéticos (3.344 pruebas); sin
comprobar con expedientes reales. Primer expediente previsto: Loja.

**Asistente de propuestas en Inicio (12/12, tarde; §18).** Encargo del
responsable: aumentar la automaticidad. Inicio enumera lo pendiente y acepta en
un clic la preselección del Perfil, su validación y todas las propuestas del
Perfil al Plan (una sola escritura). Comprobado con datos sintéticos (3.348
pruebas); pendiente con expedientes reales.

**Loja (12/12, 18:05).** Elección del equipo técnico de la revisión vigente
0.10.0 (08/12/2026) guardada: 18 de 18. Hay una segunda revisión 0.10.0
preparada hoy con el cotejo de trazabilidad, no vigente; establecerla como
vigente requiere confirmación del responsable (no se hizo).

**Pendiente.**

- Loja: decidir qué revisión 0.10.0 es la vigente y validarla; después,
  «Aceptar las propuestas de COMPÁS» en Inicio.
- Atarfe: objetivos de su línea y marco por menús; necesidades no
  priorizadas, exigibles para validar el Plan de Acción.
- Atarfe: revisar los cambios detectados por la vigilancia en el Actualizador.
- Comprobar la priorización COMPÁS en un expediente sin decisión del Grupo
  Motor (Alfacar, Padul, Fuente Vaqueros o Churriana), con su tabla validada.
- Leer en la web el informe de vigilancia por expediente y el omitido.
- Decidir cómo garantizar la pasada de madrugada, que GitHub lanza con 9 a 15
  horas de retraso.
- Las aceptaciones de la priorización COMPÁS anteriores a la PR #407 pudieron
  sustituir decisiones sin archivarlas; solo se aceptó en Zagra.


## 2026-12-11 · Integración de Localiza Salud y auditoría de ramas

El [inventario de ramas](RAMAS-2026-12-11.md) identifica la punta y el criterio de
clasificación de cada rama. La integración de #367 conserva las dos entradas del
registro que coincidían en el punto de inserción. El Perfil usa el mismo recuento
de identificación participativa que Diagnóstico. Cuando el inventario carece de
enlace, los cotejos posteriores respetan el identificador de ficha ya declarado.

Validación local de la integración: 3.312 pruebas ordinarias superadas y dos
omitidas; compilación correcta; 21 pruebas de reglas de Firestore y una de
administración superadas con emuladores. Lint registra tres errores y un aviso en
componentes sin cambios en esta integración. No se escribieron expedientes reales.
El lector territorial obtiene la respuesta completa de «Mostrar listado»,
comprueba que los filtros devueltos coinciden y reproduce la paginación local
de la tabla. El ensayo público de Zagra devolvió tres fichas. Para descargar
otro ámbito, exportar su JSON desde Diagnóstico y ejecutar
`node scripts/localiza/read-territory.mjs --input localiza-ambito.json --out resultado.json`.
La previsualización territorial permite incorporar las altas inequívocas al
inventario vigente con autoría y fecha, sin desvincular fichas anteriores.
Las fichas ausentes y las discrepancias quedan registradas para revisión.
Una validación documental de todo el inventario pasa a enumerar las fichas que
ya amparaba, para que las altas no hereden la declaración. La escritura usa la
revisión confirmada de Firebase. El ensayo de custodia utiliza datos sintéticos.

La prueba de custodia en navegador con Firebase emulado confirmó la sustitución
del informe del mismo ciclo, la copia derivada y la conservación de la segunda
procedencia de Localiza. El aviso de activación identifica los documentos que
la operación retira según el contrato vigente.


## 2026-12-11 · Conciliación del expediente y vigilancia de madrugada (PR #378 a #380)

Web publicada al terminar: 863be22.

**Interferencia reproducida (versión 1a21667, expediente Prueba, dos sesiones).**
Cuando otra sesión guardaba, el siguiente guardado de la primera se rechazaba
con un aviso al pie; al recargar, COMPÁS conservaba la copia local, bloqueaba
el guardado remoto y no ofrecía cómo conciliar. Es lo que produce la
vigilancia al escribir en un expediente abierto.

**Cambios.** #380: escucha en vivo del expediente abierto; fusión a tres bandas
por secciones (el Perfil, versión a versión; los originales no se comparan);
aviso fijo arriba con «Cargar la versión de Firebase» o «Guardar la mía
encima» cuando hay choque. La vigilancia solo escribe de 00:00 a 07:00 (Madrid)
y su límite pasa a 90 minutos (CONTRACT-PROFILE-UPDATER 1.7.0 §12 bis.7).
`.ep-primary`, sin relleno en toda la aplicación (decisión del 10/12/2026).
#378: la copia del INE se renueva cada noche en la rama `datos-ine`; la
publicación pasa de 18-30 minutos a unos 2, más lo que tarde GitHub Pages.
#379: logotipo de la portada, botones y enlaces sin estilo, colores fuera de
la paleta y base de 18 px en todas las anchuras.

**Comprobado con el expediente real Prueba (Firestore, versión 863be22).**
Sin choque: un cambio de la otra sesión se incorpora en vivo, sin recargar.
Guardado tras incorporar: se acepta. Choque en la misma sección: aparece el
aviso; «Cargar la versión de Firebase» y «Guardar la mía encima» resuelven
cada uno lo que dicen. Cuatro borrados seguidos desde una sesión llegan uno a
uno a la otra. Prueba queda sin hitos, como estaba.

**Sin comprobar.** El aviso al abrir un expediente con copia local posterior a
Firebase, con la versión nueva. La primera pasada nocturna con la ventana de
escritura. Una pasada de más de 60 minutos agotaría el token del monitor.

**Pruebas de estrés.** Cambios de expediente encadenados (hasta seis, separados
50 ms): ningún dato de otro municipio. Anchuras de 375, 768 y 1280 px: ninguna
página desborda; en móvil, el botón flotante «Administración» tapa contenido.

## 2026-12-11 · Recorrido por los expedientes y escala tipográfica única

Web publicada al empezar: aee4e3d (PR #373; el despliegue de la #374 falló por
tiempo de espera de GitHub Pages). Recorrido con la sesión del responsable, en
su Chrome, por los 11 expedientes reales de Firestore y las diez pestañas de
cada uno, sin guardar nada.

**Hechos observados.** Ningún error de JavaScript en 110 pantallas. La
vigilancia programada, lanzada a mano a las 10:41 (hora de Madrid), comprobó 10
expedientes, actualizó 4 y no tuvo incidencias. Terminó al límite de sus 45
minutos y GitHub la registra como cancelada. En Atarfe preparó la revisión
0.12.0 «en revisión», con 7 cambios; la vigente sigue siendo la 0.11.0
validada. Las revisiones pendientes de Churriana (3), Fuente Vaqueros (3) y
Padul (1) son del 3 y 5/12, anteriores a la autoactualización. Zagra tiene como
única versión visible la 0.8.1, del 11/12, en revisión; no consta quién la creó.
Expedientes sin Perfil: Alhama de Granada, La Zubia y Láchar.

**Inferencia, no verificada.** Cada expediente que actualiza la vigilancia
recibe una versión nueva en Firebase; una sesión abierta en ese expediente
puede ver rechazado su guardado. Es la explicación más probable de la
interferencia que observó el responsable.

**Tipografía (PR #376).** `src/index.css` conservaba la plantilla de Vite (base
de 18 px, `h1` de 56 px y `h2` de 24 px). Medido a 1920 px de ancho: logotipo de
65 px, títulos de sección de 58,5 px, 33 tamaños en Diagnóstico territorial y
cuerpo de 13,5 px, por debajo del mínimo de 14 px del VISUAL-CONTRACT §3. Se
fija una escala única (`--fs-2xs` a `--fs-3xl`: de 12 a 30 px; `--fs-display`,
de 40 a 50 px, solo para el logotipo y la cubierta del Perfil), y 1181
declaraciones de pantalla pasan al paso más cercano; la impresión no cambia.

**Pendiente.** Medir de nuevo en pantalla tras el despliegue. Auditoría visual
completa (color, espaciado, botones, tarjetas). Pruebas de estrés y de
funcionamiento. Revisar la duración de la vigilancia (45 minutos de límite) y
el momento en que escribe en Firebase.

## 2026-12-11 · Estadística del INE y actualización automática de los expedientes

**Hechos observados.** En Atarfe, la única descarga guardada (09/12/2026) tenía
todas las consultas del INE fallidas («Failed to fetch»): el INE no admite la
lectura desde el navegador en otro dominio. Por eso el Perfil marcaba «Revisar».
La vigilancia programada se ejecuta a diario (entre las 13:00 y las 20:00 UTC,
aunque está programada a las 04:23) y solo informaba: no guardaba descargas ni
preparaba revisiones. La comprobación de vigencia del navegador cortaba cada
consulta a los 20 segundos, y cuatro consultas del IECA (119349, 119350, 119351
y 121064) tardan más.

**Cambios.** PR #373: la publicación copia las respuestas del INE en
`data/ine/` y COMPÁS la usa cuando la consulta directa falla (primera copia:
149 ficheros, sin fallos). Con ella, la descarga de Atarfe del 11/12/2026 trajo
498 valores de 29 tablas y consultas, sin incidencias; se guardó con la
autorización del responsable y las cifras enlazadas de las conclusiones pasaron
a «sin diferencias». A continuación, por decisión del responsable, la vigilancia
programada guarda las descargas completas y prepara la revisión del Perfil en
borrador (`CONTRACT-PROFILE-UPDATER` §12 bis, `CONTRACT-TERRITORIAL-STATISTICS`
§9.2); la validación sigue siendo del equipo técnico. El límite de la
comprobación del navegador pasa a 60 segundos.

**Validaciones reversibles.** A petición del responsable, la validación del
Perfil vigente, la decisión del Grupo Motor y las versiones validadas del Plan de
Acción se retiran y se restauran con historial (CONTRACT-PROFILE-PRODUCTION-AND-
CUSTODY §8.5, CONTRACT-ACTION-PLAN §12 bis), para simular aprobaciones y
deshacerlas. Sin comprobar todavía con expedientes reales. En Zagra el botón de validar estaba desactivado por 19 propuestas
sin resolver y no se distinguía; el aviso ahora lo explica. A petición del
responsable, el menú de elección llega con una preselección de COMPÁS (contrato
metodológico 3.4.0, Art. 16 ter.1 ter); no consta en el repositorio un acuerdo
anterior en ese sentido: el contrato decía «ninguna nace elegida».

**Pendiente.** Comprobar la primera pasada real de la actualización automática
en Firebase. La revisión de Atarfe con los 14 indicadores actualizados debería
prepararse en esa pasada.

## 2026-12-09 · Consolidación y distinción entre recursos y activos

**Consolidación publicada.** PR #365, commit 7b19f4a, despliegue de Pages
48409298274 completado correctamente. Integra #360–#364. La validación
conjunta 48408746311 acreditó 3.243 pruebas superadas, dos omitidas y
compilación correcta. No se comprobó Firebase desde esta sesión.

**Criterio del responsable.** Distinguir recursos potencialmente salutogénicos
de activos reconocidos participativamente y aprovechar ambos en el discurso del
Perfil. La casilla «Ha sido identificado de forma participativa» de la ficha
de Localiza Salud permite acreditar el reconocimiento; una casilla de una
actividad no acredita el del recurso completo. La formación aportada sobre
identificación y mapeo distingue inventario y reconocimiento comunitario.
Referencia oficial: https://www.miguiadesalud.es/es/registro-de-activos-para-la-salud-de-andalucia-localiza-salud

**Propuesta de código en rama.** Campo sí/no/no consta; historial de cotejos
individuales con enlace de la ficha, autoría y fecha, sin recargar la fuente.
Elimina la creación automática de una validación general por el hecho de
importar. Conserva declaraciones documentales anteriores sin convertirlas en
reconocimiento participativo. Presenta la distinción en Diagnóstico, encargo
externo, conexiones y mapeo. La novena columna etiquetada de la tabla es una
normalización de COMPÁS, no un formato oficial comprobado. El cotejo previo
JSON admite el campo opcional `identificacion_participativa` (si/no/no-consta).
La lectura de fichas de actividades individuales y la búsqueda, descarga,
reconciliación estable entre versiones y actualización de listados de todos
los expedientes quedan pendientes (#366). El cotejo individual no modifica
Localiza Salud. No se modificaron expedientes reales. Validación de esta
rama pendiente; no se acredita cumplimiento profesional por la sola presencia
de una casilla.

**Avance de extracción automática (PR #367).** Lector público por ID de ficha,
con bloques de recurso y actividad separados. Prueba real de GitHub Actions
48415172791: dos fichas leídas, cero fallos, dos recursos con casilla «No»,
16 actividades (seis con «Sí»). La prueba usa dos IDs públicos (11201, 2022),
no acredita cobertura de un municipio. El lote devuelve JSON con fecha de
consulta, enlaces y resultados independientes; no accede a Firebase. El panel
exporta IDs existentes y admite el JSON completo, con coincidencia inequívoca
por ID y nombre, revisión explícita y autoría. No aplica lotes incompletos,
no cambia cotejos del mismo día o posteriores y no sustituye inventarios. Las
actividades se conservan como observaciones fechadas, no como identificadores
estables. La búsqueda de nuevos IDs y la reconciliación entre versiones siguen
pendientes (#366).

## 2026-12-09 · Auditoría frente a la ESCA y RELAS, y fase 1 de mejora

Web publicada al empezar: commit 97a18b1 (fusión de la PR #352). Comprobación
en el expediente real de Firestore, con la sesión del responsable, en Atarfe,
Loja y Zagra.

**Hechos observados.** La barra de estado decía «Módulo de evaluación aún no
implementado» aunque la evaluación está implementada desde el 29/11/2026. La
decisión del Grupo Motor de Atarfe constaba con fecha 08/12/2026 porque el
formulario proponía la fecha del día; la sesión fue el 26/11/2026 (dato del
responsable). «<Municipio> elige» traía todo marcado de entrada.

**Dato corregido en Firestore.** Decisión del Grupo Motor de Atarfe,
actualizada con fecha 26/11/2026 y sin otros cambios. La actualización crea
un registro nuevo, por lo que la consulta «Atarfe elige» del 09/12/2026 deja
de estar vigente y debe generarse de nuevo.

**Cambios de código.** La fase 6 del ciclo lee las rondas de evaluación del
expediente. Una decisión nueva del Grupo Motor no propone la fecha del día y
la exige. El aviso de las consultas por línea explica la vía de la consulta
«elige» sin priorización. Una consulta «elige» nueva parte sin marcas (§15,
decisión del responsable del 09/12/2026).

**Propuesta de partida de «<Municipio> elige».** Decisión del responsable:
tabla de correspondencias entre recomendaciones del Perfil y líneas, declarada
y validada por una persona (CONTRACT-ACTION-PLAN-CATALOG §15 bis). Se edita en
el propio espacio «elige» y se guarda con historial en el expediente. No
comprobada todavía con expedientes reales: ninguno tiene tabla.

## 2026-12-09 · Propuesta deliberativa del Plan de Acción

Fase de preparación del Grupo Motor. En el expediente real de Zagra se
comprobó el acuerdo del 28/10/2026 sobre Bienestar emocional y salud mental
y Envejecimiento saludable. La aplicación pide renovarlo para el Perfil
0.8.0, vigente y pendiente de validación técnica. El borrador anterior de
Envejecimiento queda sujeto a su migración, una vez ratificada la línea.

La presentación admite una propuesta opcional identificada por códigos y
versión de catálogo. Líneas e indicadores permite cotejarla antes de tomar
decisiones, con los literales del catálogo y el motivo local. El flujo y sus
comprobaciones se aplican a cualquier municipio con una propuesta propia.
La decisión sobre líneas, objetivos y modalidad de consulta corresponde al
Grupo Motor. Siguiente actuación en Zagra: revisión técnica y deliberación
del 17/12/2026. La preparación no acredita acuerdos de esa sesión.

---

## Cómo se escribe una entrada

- La entrada más reciente va arriba.
- Cada entrada indica el commit que servía GitHub Pages al empezar
  (`version.json`) y el que sirve al terminar.
- Cada comprobación declara con qué datos se hizo: expediente del repositorio
  (`public/seeds`), expediente real en Firestore (`compas-98dd7`) o datos
  sintéticos. Una comprobación con expedientes del repositorio no acredita el
  comportamiento con perfiles, historiales y originales reales.
- Se separan hechos observados, inferencias, decisiones institucionales o del
  responsable e hipótesis. «No verificado» es una respuesta válida.
- Las credenciales no se escriben aquí. Se nombra la variable de entorno que
  las contiene, nunca su valor.

---

## 2026-12-08 · Actualizador: por qué no hay nada que actualizar

**Petición del responsable.** El Actualizador «parece no funcionar» en Loja;
cuando no hay nada nuevo, debe decir por qué y qué hacer.

**Hechos observados.** La copia del navegador subida por el responsable
(08/12, 18:24 UTC) no contiene el expediente de Loja de Firebase: su copia
local es un expediente vacío creado el 06/12. Con las copias locales de Atarfe,
Alfacar y Padul el Actualizador funciona: Atarfe no cambia con la última
descarga (18/11), Alfacar produce una revisión y Padul se detiene por una
correspondencia de indicadores pendiente. El caso de Loja no se ha reproducido.

**Cambio.** `profileUpdater.ts`: el aviso «Los cambios elegidos no modifican
este Perfil.» sigue con la explicación:
- con cambios de datos, la fecha de la última descarga guardada, que la
  revisión vigente no cambia con ella y dónde guardar una nueva («Diagnóstico
  territorial» → «Estadística territorial oficial · INE e IECA»);
- sin cambios de datos, que la vigente ya sigue el modelo actual;
- si hay revisiones derivadas sin establecer como vigentes, cuál es la última y
  que se establece como vigente en «Gestión y versiones».
`profileFreshness.ts` reconoce el aviso por su primera frase
(`PROFILE_UPDATE_NO_CHANGES`).

**Comprobaciones.** Suite completa: 3193 pruebas y 2 omitidas. `tsc -b` y lint
sin errores nuevos. Con la copia local de Atarfe el aviso dice: «… Con la última
descarga de estadística territorial guardada, del 18/11/2026, la revisión
vigente («… revisión 0.11.0 · 03/12/2026») no cambia. Para actualizar los
datos, guarda antes una descarga nueva …». No verificado con Loja en Firebase.

## 2026-12-08 · Líneas e indicadores: «Adoptada por el Grupo Motor»

**Petición del responsable.** Cambiar la nota «Propuesto porque el Grupo Motor
seleccionó la prioridad: …», que respondía al modelo anterior (el Grupo Motor
elegía recomendaciones).

**Cambio.** `LegacyActionPlanCatalogPanel.tsx`: la nota dice «Adoptada por el
Grupo Motor», y «; se apoya en: R1. …» solo cuando la decisión cita
recomendaciones de apoyo. `tests/pa-relas-02-ui.test.ts` espera el texto nuevo.

**Comprobaciones.** Suite completa: 3192 pruebas y 2 omitidas. `tsc -b` y lint
sin errores nuevos.

## 2026-12-08 · «Se apoya en» por clave y título en Priorización y Plan de Acción

**Petición del responsable.** Acortar también las demás citas de las
recomendaciones de apoyo.

**Cambios.** Con `recommendationLabel`, citan las recomendaciones por clave y
título:
- el resumen de la decisión del Grupo Motor (`GroupMotorDecisionSummary`);
- «Se apoya en» de cada línea en Líneas e indicadores (`PlanPreparationPanel`,
  vía `LegacyActionPlanCatalogPanel`), y la nota «Propuesto porque…» del mismo
  panel.
El documento del Plan ya usaba `recommendationTitle` y no cambia.

**Comprobaciones.** Suite completa: 3192 pruebas y 2 omitidas. `tsc -b` y lint
sin errores nuevos. No verificado con el expediente de Atarfe.

## 2026-12-08 · «elige»: recomendaciones por su clave y título

**Petición del responsable.** Acortar las recomendaciones citadas en «Por qué
se ofrece esta línea» y presentar las recomendaciones de «Lo que dice el
Perfil» como las conclusiones, con su título.

**Cambios.**
- «Por qué se ofrece esta línea»: cada recomendación de apoyo se cita por su
  clave y título («R1. Bienestar emocional; R2. Mujeres y población en edad de
  trabajar…»), con `recommendationLabel` (`profileStructure.ts`).
- «Lo que dice el Perfil» y la infografía de REDCap (primera página de la
  encuesta): de cada recomendación se muestra su título, con el tipo como
  etiqueta. La nota al pie lo dice. El título es texto literal del Perfil; el
  texto completo sigue en el Perfil. Las consultas guardadas no cambian: el
  título se obtiene al mostrarlas.
- No se tocan «se apoya en» de la decisión del Grupo Motor, del Plan ni del
  documento del Plan.

**Comprobaciones.** Suite completa: 3191 pruebas y 2 omitidas. `tsc -b` y lint
sin errores nuevos. No verificado con el expediente de Atarfe; con el texto
pegado por el responsable, «R1. Bienestar emocional. Tratar…» da «Bienestar
emocional».

## 2026-12-08 · El resumen infográfico de «elige» se muestra abierto

**Hecho observado.** Con la versión `fa7e369` publicada, el responsable no
encontraba el resumen en Atarfe: la línea «Primera página: resumen del Perfil
de Salud Local» no parecía un desplegable y el resumen quedaba oculto.

**Cambio.** El desplegable se abre por defecto y su título se marca como
pulsable. Comprobado en Chromium con el componente real y el Perfil de prueba:
el resumen se ve (753 px) sin pulsar nada. Suite completa: 3189 pruebas y 2
omitidas.

## 2026-12-08 · El resumen infográfico no aparecía en la vista previa de «elige»

**Petición del responsable.** En Atarfe, el resumen infográfico del Perfil no
aparece en la vista previa del cuestionario.

**Causa.** La vista previa está dentro del desplegable «Primera página: resumen
del Perfil de Salud Local». El marco medía su contenido al cargarse, con el
desplegable cerrado; el navegador no lo dibuja y la medida es 0, así que el
marco quedaba con 8 px de alto y al abrir el desplegable no se veía nada.
Reproducido con Chromium: 12 px tras abrir.

**Cambio.** `MunicipalChoice.tsx`: el marco ignora la medida 0 y vuelve a
medir cuando su contenido cambia de tamaño (también al abrir el desplegable).
Con la misma lógica en Chromium, el marco pasa a 512 px para un contenido de
500 px. El diccionario REDCap no cambia: ya incluía la presentación.

**Comprobaciones.** Suite completa: 3189 pruebas y 2 omitidas. Lint sin errores
nuevos. No verificado en la web publicada con el expediente de Atarfe.

## 2026-12-08 · Recomendaciones con la disposición de las conclusiones

**Petición del responsable.** Presentar las recomendaciones con la misma
disposición que las conclusiones en cualquier sitio donde aparezcan juntas.

**Cambios.**
- Lector del Perfil (pantalla e impresión): cada recomendación es una tarjeta
  como las conclusiones, con la clave (R1), el título y, debajo, el tipo en
  negrita («Conocer.», «Contrastar.», «Abordar.») seguido del texto y «Deriva de».
- Word y PDF del Perfil: la misma estructura que las conclusiones (clave y
  título como encabezado; tipo y texto como párrafo).
- «Lo que dice el Perfil» en «elige» y la infografía de REDCap: una sola lista
  numerada, como la de conclusiones, con el tipo como etiqueta; ya no se
  agrupan por tipo.
- `profileStructure.ts`: el analizador conserva el título de la recomendación
  cuando el texto empieza por él (`title`) y `recommendationParts` separa título
  y cuerpo. El texto del Perfil no cambia: solo se divide para mostrarlo.
- No se tocan la presentación del proceso (conclusiones y recomendaciones en
  diapositivas distintas) ni las listas de elección y evaluación, que ya
  coincidían.

**Comprobaciones.** Suite completa: 3189 pruebas y 2 omitidas. Lint: los 3
errores previos. Capturas del lector y de la infografía con fixtures de prueba.
No verificado con los expedientes reales.

## 2026-12-08 · Un solo resumen de recomendaciones en Priorización

GitHub Pages al empezar: `dfd2a30`.

**Petición del responsable.** Quitar el panel duplicado de recomendaciones.

**Cambios.**
- El formulario «Decisión del Grupo Motor» ya no repite la lista de
  recomendaciones. Remite al desplegable anterior, que ahora se llama
  «Recomendaciones del Perfil vigente» (antes «Candidaturas técnicas») y
  conserva la procedencia y los avisos de validación. Al adoptar una línea se
  siguen pudiendo citar las recomendaciones que la apoyan.
- `tests/perfil-unico-fundamentos-contract.test.ts` esperaba la versión 3.2.0
  del contrato metodológico. Fallaba en `master` desde la #344, porque la
  comprobación de la PR no ejecuta la suite completa. Pasa a 3.3.0.

**Comprobación.** Suite: 3188 pruebas y 2 omitidas. Lint: los 3 errores
previos.

---

## 2026-12-08 · La decisión del Grupo Motor adopta líneas; las recomendaciones, resumen previo

GitHub Pages al empezar: `d546020`. Se fusionó antes [#343](https://github.com/bhermoso/compas-ng-renovado/pull/343) (adopción aparte de la relación).

**Hecho comunicado por el responsable.** En Atarfe seguían apareciendo tres
líneas. La #343 no estaba publicada todavía.

**Decisión del responsable (08/12/2026).**
- Se retira la selección de recomendaciones y su vínculo obligatorio con
  líneas. Las recomendaciones del Perfil quedan como resumen informativo previo
  al Plan de Acción.
- El Grupo Motor adopta líneas y registra la modalidad de la priorización:
  soberana del Grupo Motor, o ampliada con profesionales y ciudadanía.
- Al adoptar una línea puede citar, de forma opcional, las recomendaciones en
  que se apoya.

**Cambios.**
- Contrato metodológico v3.3.0 (Art. 16 bis e I-LHPM-23). También se ajustan
  CONTRACT-LOCAL-HEALTH-PLAN-COMPILER, CONTRACT-LOCAL-HEALTH-PLAN-DOCUMENT y
  CLAUDE.md.
- Dominio:
  - `modality` es obligatoria (G-DPS-12);
  - hay que adoptar al menos una línea (G-DPS-2);
  - un apoyo solo puede citar una línea adoptada (G-DPS-11);
  - una línea adoptada pasa al Plan y a «elige» aunque no cite
    recomendaciones;
  - desaparecen G-DPS-1 y la exigencia de recomendaciones o prioridades
    propias.
- Formulario «Decisión del Grupo Motor», en este orden:
  1. resumen de recomendaciones;
  2. modalidad;
  3. líneas, con apoyos opcionales plegados;
  4. motivación, influencia, quién y fecha;
  5. «Lo que se registra».

  Ya no se añaden prioridades propias.
- Resumen de la decisión, Plan Local de Salud inicial, panel de
  recomendaciones de Priorización, Plan («Se apoya en:») y procedencia de
  «elige»: adaptados al modelo nuevo.
- Decisiones anteriores (como la de Atarfe del 26/11): se reproducen como se
  registraron y piden marcar las líneas adoptadas.

**Comprobación.**
- Suite: 3188 pruebas y 2 omitidas. Lint: los 3 errores previos.
- Formulario revisado en una captura con datos sintéticos.
- Sin probar con el expediente real.

**Pendiente.**
- En Atarfe: registrar la decisión con la línea Bienestar emocional y salud
  mental y la modalidad que corresponda.
- No verificado: si la trazabilidad Perfil → indicador (que exige una
  recomendación citada) se usa en algún expediente real.

---

## 2026-12-08 · Relacionar una recomendación con líneas ya no las adopta

GitHub Pages al empezar: `d546020`.

**Hecho comunicado por el responsable.** El texto de la pestaña Plan de
Acción del expediente real de Atarfe muestra tres líneas adoptadas el
26/11/2026 (Envejecimiento saludable, Prevención y abordaje de las adicciones,
Bienestar emocional y salud mental), y las tres desarrollan la misma
recomendación, «R1. Bienestar emocional». El Grupo Motor quería una sola.

**Causa, en el código.** En Priorización, al relacionar una recomendación con
una línea, esa línea quedaba adoptada para el Plan y para «<Municipio> elige».
Una recomendación puede relacionarse con varias líneas sin que se adopten
todas. Había además cuatro sitios donde elegir líneas, con instrucciones que
se contradecían. El Plan ofrecía «Incluir / Excluir la línea del Plan», pero
también decía que la adopción se decide en Priorización.

**Decisión del responsable (08/12/2026).**
- La adopción se decide en Priorización, en una lista aparte.
- Las decisiones ya registradas quedan pendientes de revisión: conservan sus
  relaciones y no tienen líneas adoptadas hasta que el Grupo Motor las marque.

**Cambios.**
- La decisión del Grupo Motor guarda `adoptedModuleIds`. Solo esas líneas
  pasan al Plan, a «<Municipio> elige», al Plan Local de Salud inicial y a la
  trazabilidad Perfil → indicador. Una línea solo puede adoptarse si se
  relaciona con una recomendación elegida o con una prioridad propia
  (G-DPS-11).
- Formulario de Priorización:
  - las relaciones son una lista corta de títulos que avisa «Relacionar no
    adopta»;
  - un bloque nuevo, «Líneas que adopta el Grupo Motor para el Plan de
    Acción», enumera las líneas relacionadas y con qué prioridad;
  - el recuadro «Lo que se registra» dice qué líneas quedan adoptadas.
- Una decisión anterior sin adopción:
  - lo avisa en Priorización, en el resumen de la decisión, en el Plan («Falta
    decidir qué líneas adopta el Grupo Motor») y en «elige», que no genera
    diccionario;
  - su revisión propone la fecha del día.
- Plan de Acción: los botones pasan a «Incluir / Excluir todos sus objetivos e
  indicadores». La nota aclara que qué líneas entran lo decide el Grupo Motor
  en Priorización.
- «<Municipio> elige», «2 · Vista previa del cuestionario»: muestra
  desplegable la primera página del cuestionario, el resumen infográfico del
  Perfil.
  - Hecho: el campo `_perfil` del diccionario no ha cambiado.
  - No verificado: si el responsable lo echaba en falta en REDCap o en COMPÁS.

**Comprobación.**
- Pruebas nuevas en `tests/priority-line-adoption.test.tsx`; se actualizan las
  que creaban decisiones sin adopción.
- Suite: 3189 pruebas y 2 omitidas. Lint: los 3 errores previos.
- Formulario revisado en una captura con datos sintéticos (una recomendación
  relacionada con tres líneas, decisión sin adopción).
- Sin probar con el expediente real de Atarfe.

**Pendiente.** En Atarfe: abrir Priorización, marcar como adoptada solo
Bienestar emocional y salud mental y registrar. El Plan y «Atarfe elige» deben
quedar con esa línea.

---

## 2026-12-08 · De la decisión del Grupo Motor a «<Municipio> elige»; aspecto del cuestionario en REDCap

GitHub Pages al empezar: `fea2df9`.

**Hecho comunicado por el responsable.** Tras validar el Perfil, elegir
recomendaciones y asociarlas a líneas, «Atarfe elige» ofrecía todas las
líneas o más de la única seleccionada. El diccionario REDCap resultaba pobre.

**Comprobación de la cadena (datos sintéticos, navegador).** Expediente de
prueba de Atarfe con un Perfil validado de tres recomendaciones. En
Priorización se elige R3 y se vincula a «Bienestar emocional y salud mental»;
la decisión se guarda con ese único vínculo y «Atarfe elige» ofrece solo esa
línea. Lo mismo partiendo de una decisión anterior no vigente con dos líneas.
La oferta solo puede ser el catálogo completo cuando el expediente no tiene
decisión registrada. No reproducido con el expediente real: sin acceso a
Firebase en esta sesión.

**Fallo encontrado y corregido.** Al registrar una decisión nueva sobre una
anterior no vigente, el formulario heredaba la fecha de la anterior (la prueba
la registró con fecha 01/11/2026). Ahora propone la fecha del día.

**Cambios.**
- «Atarfe elige» dice por qué se ofrece cada línea: la recomendación o la
  prioridad propia que la vincula y la decisión (quién la registró, fecha de
  sesión), con enlace para revisarla. Sin decisión, explica que por eso se
  ofrece todo el catálogo.
- Diccionario: introducción «Cómo responder», tarjeta por línea con su objetivo
  estratégico y fuente, preguntas destacadas, opciones en columna a la
  izquierda (`LV`), secciones con nombre para paginar y cierre. Las variables,
  las opciones y la lectura del CSV no cambian.
- Guía «Cómo dejar la encuesta con buen aspecto en REDCap» (tema, logo, una
  sección por página, barra de progreso).

**Comprobaciones.** Suite completa y lint con los 3 errores previos. Vista
simulada del cuestionario a partir del CSV. No verificado en una instancia de
REDCap.

---

## 2026-12-08 · Diccionario y lectura de la priorización temática ciudadana

GitHub Pages al empezar: `fea2df9`.

**Decisión del responsable.** Aplicar los arreglos propuestos al diccionario
`papeleta_pri_tematica` y a su lectura.

**Cambios.**
- Pregunta: «¿Qué temas de salud le parecen más importantes en su municipio?
  Marque hasta 5.» Antes pedía temáticas «prioritarias para el Plan Local de
  Salud»; la priorización ciudadana forma parte del Perfil (regla N+1).
- Nota del campo: «Puede marcar entre 1 y 5 temas.» Se retira el texto técnico
  que veía la ciudadanía.
- Lectura del CSV: sin la columna `papeleta_pri_tematica_complete` no se cuenta
  nada y se pide exportar de nuevo; antes contaba como completas también las
  papeletas a medias. Una papeleta completa con más de 5 marcas no se cuenta y
  se avisa; antes se contaba.
- COMPÁS deja de llamar «lectura informativa» al Top 5: lo registra como
  resultado de la priorización ciudadana, que es lo que hace.

**Compatibilidad.** Los nombres de variables no cambian: los proyectos REDCap
ya creados (Zagra) se siguen leyendo. Las encuestas existentes conservan su
redacción anterior hasta que se cargue el diccionario nuevo.

**Comprobaciones.** Pruebas nuevas en
`tests/thematic-prioritisation-redcap-dictionary.test.ts`. Suite: 3182 pruebas
y 2 omitidas; lint: los 3 errores previos. No verificado con una exportación
real de REDCap.

---

## 2026-12-08 · Gestor: consulta vigente, consultas anteriores y priorización temática, separadas

GitHub Pages al empezar: `1f61e50`.

**Hecho observado (comunicado por el responsable).** Desde el Gestor se
descargó el diccionario de una consulta «elige» antigua creyendo que era el
de la nueva. Las consultas anteriores se listaban junto a la vigente, con el
mismo botón. El bloque de la priorización temática ciudadana, justo debajo,
también se confundía con la consulta del Plan.

**Decisión del responsable.** Se conservan las dos consultas, bien
distinguidas, y la del Plan de Acción se vincula con sus dependencias en
COMPÁS.

**Cambios.**
- «<Municipio> elige» en el Gestor muestra «De qué depende en COMPÁS»: Perfil
  vigente y su validación, decisión del Grupo Motor (fecha de sesión y líneas)
  o aprobación del Perfil, y oferta del Plan, cada una con enlace a su pestaña.
- Arriba, solo la consulta vigente, con «Descargar diccionario · <Municipio>
  elige». Las anteriores quedan plegadas en «Consultas anteriores, no
  vigentes», y su botón dice «Descargar el diccionario de esta consulta
  anterior (fecha)».
- La priorización temática se titula «Priorización ciudadana de temáticas ·
  Perfil de Salud Local», explica que no es la consulta del Plan y su botón
  dice «Descargar diccionario · priorización de temáticas».

**Comprobaciones.** Suite: 3179 pruebas y 2 omitidas; lint: los 3 errores
previos. Vista del Gestor en navegador con un expediente del repositorio, sin
errores de página. No verificado con el expediente real de Atarfe.

**Pendiente de decisión.** Arreglos de contenido del diccionario de
priorización temática propuestos el mismo día. Aplicados en la entrada
siguiente.

---

## 2026-12-08 · La decisión del Grupo Motor no se registraba tras cambiar el Perfil (G-DPS-3)

GitHub Pages al empezar: `db95ff1`.

**Hecho observado (comunicado por el responsable).** Tras la validación
técnica del Perfil, registrar la decisión del Grupo Motor fallaba con «G-DPS-3:
la selección contiene candidaturas ajenas a la Lectura Estratégica».

**Causa, comprobada en el código.** Los identificadores de las recomendaciones
de la Lectura Estratégica incluyen el identificador del Perfil
(`escenario-<perfil>-<recomendación>`). El formulario de «Selección de
prioridades» precargaba las recomendaciones de la decisión anterior aunque ya
no estuvieran en el Perfil vigente. No se mostraban ni se podían desmarcar, y
el registro las rechazaba.

**Inferencia, no verificada con el expediente.** La validación cambió el Perfil
vigente o descartó recomendaciones elegidas antes.

**Cambio.** El formulario solo precarga las recomendaciones y los vínculos con
líneas del catálogo que siguen en el Perfil vigente, y avisa de cuántas
elecciones anteriores han quedado sin marcar. La regla G-DPS-3 no cambia.
Prueba: `tests/priority-selection-stale-candidates.test.tsx`. Suite: 3178
pruebas y 2 omitidas; lint: los 3 errores previos.

---

## 2026-12-08 · Fuente de los objetivos en «<Municipio> elige» y puesta al día

GitHub Pages al empezar: `4a305fc`. Al terminar: el commit de fusión de esta PR.

**Revisión del trabajo del día.** Las PR #336, #337 y #338 están fusionadas
y publicadas. Compilación correcta; suite: 3176 pruebas y 2 omitidas; lint:
los 3 errores previos. Prueba de humo con un expediente del repositorio:
5 líneas y 57 casillas en el árbol, sin errores de página. Diccionarios de
ejemplo generados con datos sintéticos en las dos modalidades; estructura
coherente.

**Corrección.** En el árbol de selección, la fuente de cada objetivo
aparecía pegada a su texto («…en cada UGCESCA, OE 2.1…»). Ahora va en su
propio renglón. `CLAUDE.md` recoge el recuento actual de la suite y los
3 errores de lint existentes.

**Hecho observado, para decisión del responsable.** En Envejecimiento, el
objetivo estratégico literal («Mejorar la autonomía personal y el
autocuidado») coincide con uno de sus objetivos generales; el cuestionario
muestra el mismo texto dos veces seguidas.

**No verificado.** Que REDCap acepte la nota de campo en los campos
descriptivos del diccionario literal.

---

## 2026-12-08 · Redacción literal en todo el catálogo y en «Municipio elige»

**Fase.** Priorización, preparación del Plan de Acción y consulta deliberativa.
Al iniciar, Pages servía `2951e46`.

**Realizado.** Envejecimiento y Adicciones pasan a `literal-1.0`. Las cinco
líneas del catálogo vigente reproducen los textos del repertorio. Priorización
muestra el objetivo estratégico literal y su procedencia junto al nombre de
la línea. El Plan conserva las referencias y señala cuando una versión validada
se basó en una versión anterior del catálogo. La migración de un borrador
requiere autorización en pantalla y conserva la copia original, su marco
de evaluación y sus necesidades reconocidas.

**Consulta.** La elección popular muestra y pregunta por los literales del
catálogo. Con líneas ya priorizadas, el cuestionario pregunta por objetivos
y el recuento deduce el apoyo a la línea. El diccionario nuevo incorpora
el texto estratégico. Los proyectos ya generados conservan su formato
histórico. Si hay una consulta en curso, su expediente conserva el instrumento y los resultados guardados.

**Verificación y pendiente.** Literalidad contrastada con el texto extraído
de los documentos oficiales conservados. Migración, vista y lectura CSV
se prueban con datos sintéticos. Pendiente el cotejo con expedientes reales
y una importación del nuevo diccionario en REDCap.

Al terminar, Pages servía `4a305fc` (fusión de la PR #338).

---

## 2026-12-08 · Equidad en el catálogo, Priorización y Plan de Acción

**Fase.** Delimitación del Plan de Acción y preparación de «<Municipio>
elige». Al iniciar, Pages servía `3541bf3`, que era la revisión de `master`.

**Realizado.** Quinta línea común «Equidad y reducción de las desigualdades
en salud», versión 1.0, con objetivo estratégico literal de la ESA 2030 y
tres parejas de objetivo e indicador de la ESCA con fichas de medida.
Priorización señala las prioridades sin línea vinculada. El Plan muestra
qué prioridades motivan cada línea y permite volver a la decisión. Cada
registro de decisión tiene identidad propia, incluso dentro de la misma
fecha de sesión. Las versiones nuevas del Plan conservan la referencia
a esa decisión y muestran un aviso cuando deja de ser la que se aplica.

**Verificación.** Repertorio cotejado con el texto de los PDF oficiales.
Las pruebas usan datos sintéticos y comprueban un vínculo expreso, su
ausencia, la oferta de consulta, el diccionario y la advertencia junto
a una copia validada conservada.

**Bloqueo y próxima actuación.** Los indicadores son de realización; hacen
falta grupos comparables y denominadores válidos para evaluar brechas. El
Grupo Motor debe adoptar expresamente la línea en cada expediente donde
proceda. En esta intervención no se registró una decisión de Atarfe.
La comprobación con el expediente compartido queda pendiente.

Al terminar, Pages servía `2951e46` (fusión de la PR #337).

---

## 2026-12-08 · Visibilidad de la validación técnica del Perfil

**Fase.** Consulta del Perfil y preparación de «<Municipio> elige».
Al iniciar, Pages servía `8338a25`. La cabecera indica si la revisión
consultada está vigente y si el equipo técnico la ha validado, con la cuenta
y la fecha cuando constan. Desde la cabecera se accede a las decisiones
pendientes o al registro de la validación. En «Priorización» y «elige» se
explica el orden entre la validación técnica y la aprobación del Grupo Motor
en la modalidad de elección popular.

**Verificación.** Las pruebas de interfaz usan revisiones sintéticas en los
estados pendiente y validado.

Al terminar, Pages servía `3541bf3` (fusión de la PR #336).

---

## 2026-12-07 · «<Municipio> elige»: elegir qué se pregunta y generar el diccionario en el Plan

GitHub Pages al empezar: `224549d`. Al terminar: `f1c32ce` (fusión de la
PR #334, comprobado en `version.json`).

### Estado consolidado de «<Municipio> elige» al cierre del 07/12/2026

Esta sección resume el estado vigente. Las entradas anteriores del mismo día
son historial: donde dicen que el Gestor prepara la consulta, ya no es así.

- **Dónde se trabaja.** Plan de Acción → «<Municipio> elige»: portada, Perfil
  vigente literal, base de la oferta, árbol de selección, botón «Generar el
  diccionario REDCap», vista previa del cuestionario y estado de la recogida.
- **Oferta.** Con priorización vigente del Grupo Motor, solo sus líneas
  (modalidad de preselección y consulta popular). Sin priorización, todo el
  catálogo, y hace falta la aprobación del Perfil vigente por el Grupo Motor
  (modalidad de elección popular). Con una priorización no vigente no se
  genera nada.
- **Aprobación del Perfil.** Se registra en «Priorización → Decisión del Grupo
  Motor»; el espacio del Plan lleva a ella cuando falta.
- **Diccionario.** Campo descriptivo con la presentación del Perfil, pregunta
  por la línea (si hay más de una), generales y específicos con ramificación,
  y observaciones. Lo crea en REDCap el responsable.
- **Gestor de Encuestas.** Primer bloque de «Proyectos de encuesta»: lleva al
  Plan para elegir y generar, vuelve a ofrecer el diccionario vigente, guarda
  el enlace público, explica la exportación y lee el CSV de respuestas.
- **Alcance.** El recuento informa al Grupo Motor; no modifica el Plan.
- **Aviso de versión.** Una pestaña antigua muestra «Hay una versión nueva de
  COMPÁS»; la versión en uso figura al pie.

**Pendiente de comprobar, en este orden.**
1. Con el expediente real de Atarfe en Firebase: que su priorización está
   vigente y ofrece solo la línea adoptada; generar el diccionario.
2. Importar ese diccionario en REDCap y revisar la presentación del Perfil
   (HTML y logos) y la ramificación.
3. Exportar respuestas de prueba en datos brutos y leerlas en el Gestor.
4. Un municipio sin priorización (Zagra o Alfacar): registrar la aprobación
   del Perfil y comprobar que se ofrece todo el catálogo.

**Discrepancia observada.** `CLAUDE.md` dice que `npm run lint` queda sin
errores desde el 23/11/2026; hoy da 3 errores, previos a este trabajo
(`ExpedienteFreshness.tsx` ×2, `ExternalProfileDashboard.tsx:58`). No se han
corregido: queda fuera de este encargo.

### Cambios de esta entrega

**Decisión del responsable.** Con priorización oficial del Grupo Motor se
ofrece solo la línea priorizada; sin ella, todo el catálogo. En el Plan de
Acción tiene que haber un botón que permita elegir líneas, objetivos e
indicadores y que genere el diccionario de datos de la encuesta.

**Cambios.** Plan de Acción → «<Municipio> elige» muestra la base de la oferta,
el árbol de selección (líneas, objetivo estratégico, generales, específicos con
su indicador), el recuento de lo marcado, el botón «Generar el diccionario
REDCap» y la vista previa del cuestionario con lo elegido. Al generar se guarda
la consulta en el expediente y se descarga el CSV. El Gestor de Encuestas deja
de preparar consultas: lleva al Plan y vuelve a ofrecer el diccionario vigente.
Contrato: CONTRACT-ACTION-PLAN-CATALOG §15.

**Comprobaciones.** Pruebas unitarias y de interfaz con datos sintéticos.
Prueba de humo en navegador con un expediente sin priorización ni Perfil del
repositorio: 4 líneas y 76 casillas; al desmarcar todo y marcar un específico,
el recuento pasa a 1 línea, 1 general y 1 específico; sin errores de página.
No verificado con expedientes reales de Firebase (Atarfe): no hay credenciales
en esta sesión.

**Hipótesis no comprobada.** Si la priorización de Atarfe no está vigente o no
adopta líneas del catálogo, el espacio lo dirá en lugar de ofrecer la línea.

---

## 2026-12-07 · Aviso de versión nueva y versión en uso

GitHub Pages al empezar: `fd45ca7`.

**Hechos observados.** El responsable no veía en el Gestor el bloque «Atarfe
elige» ya publicado. El código publicado lo contenía. COMPÁS es una aplicación
de una sola página: una pestaña abierta antes de una publicación sigue
ejecutando la versión anterior hasta que se recarga, y nada lo indicaba.

**Inferencia (no verificada).** La pestaña del responsable ejecutaba una versión
anterior a la que incluía el bloque.

**Cambios.**
- `src/application/runtime/appVersion.ts`: compara el commit de la página
  (`<meta name="compas-build-sha">`, que escribe `deploy.yml`) con el de
  `version.json`, leído sin caché.
- `AppVersionNotice`: si son distintos, aviso «Hay una versión nueva de COMPÁS»
  con botón «Recargar». Comprueba al abrir, cada cinco minutos y al volver a la
  pestaña. Fuera de la web publicada no hace nada.
- `AppVersionLabel`: versión en uso al pie de la página.
- `tests/app-version.test.tsx` (4 pruebas). Comprobado en la aplicación en local
  con una versión simulada, a 1400 y 390 px.

**Después, con la versión 45f03ec en uso**, el responsable seguía sin encontrar
la consulta: la buscaba en «Preparar una encuesta o un registro por módulos»,
el primer elemento de «Proyectos de encuesta». «<Municipio> elige» pasa a ser
lo primero de ese panel, con título propio; la preparación por módulos remite a
ella, y si la consulta está bloqueada, el bloque ofrece «Ir a «Priorización»».
Ese botón llevaba a la pestaña entera y el responsable encontró primero la
papeleta de priorización temática. Ahora dice «Registrar la aprobación del
Perfil por el Grupo Motor» (o «Revisar la decisión del Grupo Motor»), abre
«Decisión del Grupo Motor» y lleva al registro de la aprobación.

---

## 2026-12-07 · Aprobación del Perfil por el Grupo Motor

GitHub Pages al empezar: `fd4f49d`.

**Decisión del responsable (07/12/2026).** Se mantienen las dos modalidades de
«<Municipio> elige» según el municipio. Se registra la aprobación del Perfil
por el Grupo Motor, que habilita la modalidad de elección popular.

**Cambios.**
- `GroupMotorProfileApproval` y campo `groupMotorProfileApprovals` del
  expediente, con historial.
- Panel «Aprobación del Perfil por el Grupo Motor» en «Priorización».
- Sin priorización y sin aprobación en vigor, la consulta no se prepara.
- Las preguntas citan los títulos sin su punto final.
- Contrato del catálogo, §15.

**Ampliación.** El Gestor muestra, junto a la lectura del CSV de cada consulta
«<Municipio> elige», las instrucciones para exportar las respuestas de REDCap
(datos brutos) y los errores habituales. El bloque «<Municipio> elige» del
Gestor se abre desplegado y muestra el botón «Descargar diccionario REDCap» de
la consulta vigente a primera vista: el responsable no lo encontraba dentro de
los desplegables. Después, a petición del responsable, que buscaba la consulta
como proyecto del Gestor, «<Municipio> elige» pasa a «Proyectos de encuesta →
Proyectos», junto al diccionario de priorización ciudadana; «Proyectos de
encuesta» se abre desplegado. Comprobado en local con las copias de prueba de
Atarfe: sin priorización ni aprobación del Perfil, el bloque muestra el aviso y
no ofrece diccionario.

**Comprobaciones.** Pruebas de `tests/municipal-choice.test.tsx`: 24. Se generó
con datos inventados un diccionario REDCap de prueba (cuatro líneas, 29
campos); no se versiona.

**No verificado.** Expedientes reales; importación en REDCap.

---

## 2026-12-07 · «<Municipio> elige» en el Plan de Acción y en el Gestor de Encuestas

GitHub Pages al empezar: `99408da`. Al terminar: sin cambio (rama
`feat/municipio-elige`, pendiente de revisión y fusión).

**Encargo del responsable (07/12/2026).** Recuperar la herramienta «Loja
decide / Loja elige»: presentación infográfica del Perfil y consulta sobre
líneas, objetivos generales y específicos, con la implicación específico →
general → línea; solo las líneas priorizadas por el Grupo Motor si las hay,
todas si no; estética de la portada; recogida en REDCap a través del Gestor de
Encuestas; espacio propio dentro del Plan de Acción.

**Hechos observados.** El prototipo «Loja decide» no está en ninguna rama ni
repositorio accesible desde esta sesión. Se ha construido de nuevo a partir de
la descripción del responsable.

**Cambios.**
- `src/application/action-plan/municipalChoice.ts`: oferta, implicación,
  diccionario REDCap, lectura de la exportación y selección literal del Perfil.
- `src/ui/components/MunicipalChoice.tsx`: espacio «<Municipio> elige» en el
  Plan de Acción y bloque del mismo nombre en el Gestor de Encuestas.
- Campo `municipalChoiceConsultations` del expediente.
- Contrato del catálogo, §15.
- `tests/municipal-choice.test.tsx` (19 pruebas).

**Ampliación del mismo día.** La encuesta REDCap abre con un campo descriptivo
que presenta el Perfil con la estética de COMPÁS: portada, cenefa de logos,
cifras clave, lectura de conjunto, conclusiones y recomendaciones. El Gestor la
muestra en vista previa. El recuento lleva barras de un solo tono. La lista de
logos de portada pasa al registro de logos (`COVER_LOGO_IDS`). El responsable
confirma que la consulta informa al Grupo Motor y no decide hasta que este da
por bueno el Plan resultante, y que se mantienen las dos modalidades del §15
según el municipio.

**Comprobaciones.** Suite: 3154 pruebas, 2 omitidas. Lint: los mismos 3 errores
previos, ninguno nuevo. Vista del espacio con datos sintéticos a 1280 px y
390 px, sin errores de consola ni desbordamiento horizontal.

**No verificado.** El comportamiento con expedientes reales de Firestore
(Atarfe con priorización, Zagra sin ella). La importación del diccionario en
una instancia REDCap real.

---

## 2026-12-07 · ÓrbiTA y Plan de Salud de la Infancia cargados en COMPÁS

**Encargo del responsable (07/12/2026).** Tras la auditoría de la mañana: los
dos documentos deben estar realmente cargados en COMPÁS, y en el catálogo solo
caben elementos literales y actualizados.

**Hechos observados en la auditoría.** La primera versión de esta rama citaba
ÓrbiTA y el Plan de Infancia solo por enlace, sin PDF ni texto en el
repositorio. Las páginas citadas (pp. 60 y 78) no contienen el objetivo ni el
indicador. La pregunta y la nota de línea base que se podían incorporar al
expediente eran redacción de COMPÁS. No se encontró en el PDF la «toma de
conocimiento por el Consejo de Gobierno el 14/10/2026», ni que ÓrbiTA derive
del Plan de Infancia.

**Cambios.**
- Se incorporan los dos PDF originales, descargados el 07/12/2026 de la Junta
  de Andalucía, y su texto extraído:
  - Plan Estratégico de Salud de la Infancia y la Adolescencia de Andalucía
    2023–2027, edición de noviembre de 2023 (`PESIA_version_141223.pdf`, el que
    enlaza la ficha del plan), SHA-256 `04245a6e…`;
  - ÓrbiTA, 2026, SHA-256 `e7c1d27a…`.
- El objetivo («Promocionar HVS en el ámbito comunitario», p. 66) y el
  indicador de alcance RELAS (Anexo 2, p. 103) pasan al repertorio estratégico.
  La prueba de literalidad los comprueba contra el PDF.
- El marco de evaluación de Hábitos saludables muestra solo esos dos textos
  literales con su referencia. Se retiran la pregunta y la nota redactadas por
  COMPÁS y los botones que las escribían en el expediente.
- Las fichas de los dos documentos llevan título, edición y procedencia
  comprobados en el PDF. Se retiran las afirmaciones no comprobadas.

**Comprobaciones.** `tsc -b` sin errores; suite: 3135 pruebas. El lint sigue
con los 3 errores anteriores a hoy (`ExpedienteFreshness.tsx`,
`ExternalProfileDashboard.tsx`); ninguno de los archivos tocados aquí. No
comprobado en la web hasta la fusión.

---

## 2026-12-07 · Hábitos saludables y consulta participativa de Loja

**Fase.** Catálogo común del Plan de Acción. Al iniciar, master y Pages servían
`6a6a079`. Se incorpora `hab-2027-2030` v1.0, con 1 objetivo estratégico,
3 generales, 6 específicos y sus 6 fichas. Se preserva la redacción literal
de la EPVSA y En Plan Bien. El repertorio incorpora los programas P01 y P03
y los extractos de los originales que documentan las definiciones de ejercicio
semanal y las dos líneas estatales. La ficha de cada indicador enlaza el
cuestionario VI EAS. [Criterios y fuentes de medición](../guides/HABITOS-SALUDABLES-MEDICION.md).

**Verificación.** La suite comprueba la literalidad con los PDF conservados,
la elegibilidad por acuerdo del Grupo Motor y que el cuestionario ofrece
generales y específicos sin convertir el indicador en una elección.
La consulta de prueba separada de Loja lee una proyección del mismo catálogo.
En el piloto local se guardó una respuesta de Sueño y descanso y aparecieron
el objetivo general, el estratégico y el recuento esperado. Las dos ediciones
del piloto conservan sus respuestas por separado. Su presentación aplica
el [contrato visual](../visual/VISUAL-CONTRACT.md). La prueba usa datos
sintéticos de respuesta y la lectura del Perfil vigente 0.7.1.

**Próxima actuación.** Si un expediente elige la línea, acordar cómo recoge
los datos y contrastar la recodificación regional antes de comparar muestras.
El piloto de Loja es privado. La consulta abierta a varias líneas sigue
pendiente de integración con el Gestor de Encuestas institucional y de
verificación de importación en REDCap.

## 2026-12-03 · Vista previa del cuestionario en el Plan de Acción

**Fase.** Conexión del Plan de Acción con la preparación de la consulta.
Al iniciar, Pages servía `3308067`. Dentro de «Líneas e indicadores»,
«Consulta en línea» abre el cuestionario de una línea adoptada y
permite probar el despliegue de específicos. Usa las mismas palabras
y listas que el diccionario REDCap. El Gestor abre la línea elegida
o la consulta vigente pendiente más reciente si existe. La vista
previa no crea una consulta ni recoge respuestas.

**Verificación.** Suite de 3.132 pruebas correctas y dos omitidas.
En Chromium, con datos sintéticos, se abrieron los específicos
según el general marcado. La prueba comprobó la eliminación
de sus marcas al desmarcarlo, la navegación al Gestor con la
misma línea elegida y la descarga de su diccionario CSV.

**Próxima actuación.** Probar la carga y el retorno en la instancia
REDCap de Atarfe. La elección del canal de recogida queda fuera de
la vista previa. Ningún expediente real se modifica en las pruebas.

## 2026-12-03 · Descarga del CSV REDCap desde el Gestor de Encuestas

**Fase.** Separación de la preparación del cuestionario y las reglas
del recuento. Al iniciar, Pages servía `2465069`. El Gestor guarda
el cuestionario con su identificador y descarga el diccionario CSV
en el mismo paso. Se puede volver a descargar desde la consulta.
Los mínimos de recuento se guardan después en la misma ficha.
Sin ellos se puede generar y probar el formulario. El retorno
queda disponible una vez fijadas las reglas.

**Verificación.** Suite de 3.131 pruebas correctas y dos omitidas.
En Chromium, con datos sintéticos, se descargó el CSV al guardar una
consulta sin reglas. Tras fijarlas se descargó el mismo archivo y
se incorporó su retorno de prueba al borrador de Plan.

**Próxima actuación.** Cotejar el diccionario y la exportación
en la instancia REDCap de Atarfe. No se modifican expedientes
reales durante las pruebas.

## 2026-12-03 · Elección de objetivos generales y específicos

**Fase.** Ajuste de la pauta de elección por indicación del responsable.
Al iniciar, Pages servía `524e9a1`. El diccionario REDCap presenta
objetivos generales y muestra los específicos debajo del general que
se marca. No hay un máximo individual. Los indicadores se mantienen
vinculados al objetivo específico en el Plan. El máximo de específicos
en la propuesta agregada es opcional y queda vacío inicialmente.

El retorno separa los dos niveles. Se comprueba que cada específico
marcado tiene su general. Si se propone un general sin específicos,
queda pendiente de concretar en el borrador. El formato anterior
conserva sus reglas de lectura.

**Verificación.** Suite de 3.130 pruebas correctas y dos omitidas.
En Chromium se descargó el diccionario con siete generales y
dieciséis específicos y se incorporó al borrador sintético un
retorno con todos marcados. La carga del diccionario en el REDCap de
Atarfe sigue pendiente. Ningún expediente real se modifica.


## 2026-12-03 · Consultas del Plan de Acción y marco de evaluación

**Fase.** Integración del Plan de Acción con el Gestor de Encuestas.
Al iniciar, la versión publicada era `aed2953`. El Gestor permite
preparar una consulta por línea adoptada, congelar las reglas,
descargar el diccionario REDCap, registrar el enlace y revisar un
retorno CSV. El expediente conserva el resultado agregado y la
incorporación expresa al borrador. El formulario no se envía desde
COMPÁS.

La vista previa separa abstenciones, respuestas incompletas, falta
de participación y empates. La incorporación comprueba la vigencia
de la priorización, la correspondencia con el catálogo y la versión
del borrador. Se conservan las decisiones guardadas y el historial de
Planes validados. El marco de evaluación se sitúa después de los
objetivos y ofrece textos editables. Las notas de partida pueden
apoyarse en valores de las fichas del expediente.

**Verificación.** Suite de 3.128 pruebas correctas y dos omitidas.
En Chromium, con datos sintéticos, se descargó el diccionario, se
importó un CSV, se cotejó la propuesta y se incorporó al borrador
de prueba. Después se eligieron una pregunta y un momento de
evaluación. Prueba de interfaz sin escritura remota. El build pasó
y el lint de los archivos tocados pasó. El lint global conserva tres
errores preexistentes en dos componentes ajenos al cambio.

**Próxima actuación.** Acordar con el Grupo Motor de Atarfe qué entra
en su consulta y con qué reglas. Probar el diccionario y la exportación
en su instancia REDCap antes de abrirla. Los casos técnicos usan
datos sintéticos. Ningún expediente real ni formulario se modifica
durante esta intervención.

## 2026-12-03 · Tres fichas de medida de Bienestar emocional

**Fase.** Cotejo de fuentes y referencias de medición del catálogo. Al
iniciar, master y Pages servían `7eb0600`. Se actualizaron tres fichas
comunes disponibles en Plan de Acción, dentro de «Indicador y ficha».
Los códigos y los textos literales se conservan. Se trata de referencias
metodológicas. No hay mediciones nuevas ni acuerdos de recogida.

| Indicador | Cotejo y uso municipal | Pendiente |
| --- | --- | --- |
| BEM-I1.1 · IBSE | PESMA-A, p. 333, OE1 indicador 2: EAS 2023 y media andaluza 75,94. En el monitor municipal se calcula la media de índices válidos, con ocho respuestas en escala común 0–100. Conservar recuento válido, periodo, instrumento, modo de recogida y composición de la muestra. Si hay ponderación, mostrarla aparte. | El PESMA-A imprime >16 años; la muestra adulta de la EAS incluye desde los 16. Confirmar el filtro y la homologación antes de confrontar la referencia andaluza con un monitor voluntario. |
| BEM-I2.2 · Apoyo social | EPVSA 1.4.5.a. El seguimiento da 64,8 % de apoyo bajo en la EAS 2023, con Duke-UNC-11. La ficha prevé dividir los casos de apoyo bajo entre las puntuaciones globales válidas una vez confirmada la codificación. Es un resultado percibido que puede aportar evidencia parcial para el objetivo de redes comunitarias del Marco Estatal de las Soledades 2.3. | El informe consultado no publica el umbral. El parser reconstruye P57GLOBAL_R con corte <55 a partir de una muestra archivada de EAS. La validación española de Bellón y colaboradores usa otro criterio, que no debe trasladarse al indicador de la EPVSA por analogía. |
| BEM-I3.3 · Aparatos electrónicos | EPVSA 1.6.3.a. En el cuestionario EAS 2023 de menores, P.25a distingue entre semana y fin de semana, fuera de los deberes y por respuesta de la persona adulta informante. El seguimiento publica por separado ambos resultados para 8–11 y 12–15 años. El objetivo y el seguimiento indican disminución, aunque una frase del cuadro de 2024 dice incremento. | Obtener la recodificación exacta del tramo «de 2 a 3 h» antes de homologar el umbral. Mantener dos porcentajes, cada uno con sus respuestas válidas. Acordar responsables, cortes y reglas de la muestra. |

Se incorpora el [PDF oficial de indicadores de la EPVSA](https://www.juntadeandalucia.es/sites/default/files/inline-files/2024/04/INDICADORES_EstrategiaVidaSaludable_02abril2024.pdf)
y su extracción. La prueba de literalidad incluye desde ahora el P04,
indicador 2, que se estaba citando por referencia web. Se cotejaron
también el [seguimiento EPVSA 2024–2025](https://www.juntadeandalucia.es/sites/default/files/inline-files/2025/10/INFORME_SEGUIMIENTO_ANUAL_EPVSA_29092025.pdf)
y los [materiales técnicos de la EAS](https://easp.es/info/eas/documentacion-descargas/).

**Próxima actuación.** Confirmar con la unidad explotadora la selección
de edades en IBSE y las recodificaciones de Duke y pantallas. Los
equipos locales designarán quién recoge y consolida, junto con el
primer corte y la repetición. No se editaron expedientes ni se migraron
decisiones, fichas guardadas o resultados previos.

## 2026-12-03 · Apoyo al encargo ESCA en Diagnóstico territorial

**Fase.** Cotejo de ámbito sanitario y consulta del material RELAS. Al
iniciar, master y Pages servían `f249561`. La ficha de solo lectura
consulta el expediente abierto. Identifica el Perfil técnico, el Informe
de Salud o su referencia, la descarga municipal y los informes registrados
de ámbito UGC. La vigencia institucional del Plan Local de Salud requiere
cotejo propio. La ficha no escribe datos ni registra exenciones.

| Expediente | UGC de referencia | Municipios según el cotejo |
|---|---|---|
| Atarfe | Atarfe | Atarfe. Sierra Elvira figura como consultorio del mismo municipio. |
| Alfacar | Alfacar | Alfacar, Cogollos Vega, Güevéjar, Nívar y Víznar. |
| Loja y Zagra | Loja | Loja y Zagra. Ambos expedientes alimentan el apoyo a una única UGC. |

La correspondencia se apoya en el mapa de Atención Primaria de Granada,
el directorio actualizado el 29/10/2026 y el listado de adscripción a UGC
de la resolución de acoplamientos de 2017 (pp. 8–9). Para Loja y Zagra
también hay evidencia institucional de junio de 2026. Queda por obtener
el Mapa de UGC de AP que use el Distrito para el cierre del encargo.

El panel recoge la guía de noviembre de 2026, apartados 1 y 3 y anexos
2 y 3. En una UGC de un municipio distingue la sesión de presentación
por el supuesto RELAS y la elaboración del estudio. Para varios municipios
muestra el estudio común y la discrepancia entre el cuerpo de la guía
y el checklist. Queda pendiente el criterio escrito de la coordinación
para casos mixtos o con todos los municipios exentos y cotejar el
apartado 3 que aporte el Distrito. Las comprobaciones de código incluyen
cuatro expedientes sintéticos y una prueba de exclusión de documentos
archivados y de otras UGC.

## 2026-12-03 · Revisión editorial derivada de Churriana de la Vega

**Fase.** Cierre del cotejo editorial. Al iniciar, master y Pages servían
`f62fec5`. El Actualizador guardó la 0.2.0 como borrador derivado de la
0.1.0 en el expediente real. Firebase confirmó la escritura. Al recargar,
Gestión y versiones mostró las dos y la 0.1.0 seguía vigente. La
comparación con el JSON de base conserva los 62 resultados, el resumen,
las cuatro conclusiones y las tres recomendaciones.

El cuadro de cribados pasó de Servicios a Salud y bienestar para conservarlo
cuando se recompilen las páginas territoriales. Incluye las poblaciones
elegibles y la invitación y participación según el Informe de Salud, p. 6.
Queda pendiente la base exacta de cada porcentaje de participación. Se
declararon tres vínculos (dos tasas y su año) y una condición de C2 sobre
la diferencia de desempleo por sexo. La descarga guardada pasó esa
comprobación y no generó marcas para C2 ni para R2. La selección de las
siete propuestas queda para el equipo técnico.

**P1. Presentación del cuadro.** Al abrir el borrador guardado, el lector
aplanaba los saltos de las tablas de texto con barras antes de darles
formato. Se conserva la separación de las filas de las tablas reconocidas.
El cambio de presentación no requiere guardar otra revisión del expediente.

## 2026-12-03 · Cotejo técnico del Perfil de Churriana de la Vega

**Fase.** Cotejo editorial y ensayo de dependencias del Perfil. Al iniciar,
master y Pages servían `aa416b5e`. Se cotejó el Informe de Salud de
12/11/2025 con la 0.1.0 y con el JSON de la vista previa 0.2.0 del
expediente real. La vista previa conservaba el resumen, cuatro conclusiones,
tres recomendaciones y 62 resultados. Entre las 94 altas había 11 copias
del mismo resultado INE 31030, una municipal y diez censales. La página
compilada de Servicios omitía el cuadro sanitario de cribados y la página
de Condiciones de vida explicaba mal la base de la tasa municipal de
desempleo. En la vista previa siguen disponibles los resultados sanitarios
estructurados y los porcentajes de cribado en C4.

| Propuesta | Cotejo y propuesta para el equipo |
| --- | --- |
| C1. Población | Conservar la comparación de edades del Atlas y los saldos de 2023 del Informe, p. 1. Identificar las series separadamente. La estructura de edad sirve para preguntar por la participación de adolescentes y familias. |
| C2. Renta y empleo | Conservar la renta del INE 31030 y la brecha por sexo del IECA 120971. Añadir una frase sobre el rango censal del desempleo registrado en 2024, del 11,1 % al 22,2 % (IECA 119350). Las secciones 01001 y 01006 también están entre las de mayor proporción bajo el umbral. Mantener el cruce completo en el anexo. |
| C3. Prevención | Conservar los valores de asma y obesidad publicados (Informe, fig. 3) y los recuentos de mortalidad (tablas 2 y 3). Poner en primer plano la señal sanitaria. Los recursos de Localiza Salud son vías por contrastar y su alcance local se desconoce. |
| C4. Cribados | Conservar los dos pares de porcentajes del Informe, p. 6. Recuperar el cuadro con las poblaciones elegibles, 3.877 y 2.178. Confirmar con el Distrito la base de cada porcentaje de participación. |
| R1. Conocer | Concretar qué instalaciones existentes usan adolescentes y familias y qué barreras encuentran. Primero, contrastar los registros de uso y la experiencia local. |
| R2. Contrastar | Acotar a una comprobación de alcance y acceso de recursos existentes. La coincidencia territorial de renta y desempleo ayuda a orientar la consulta. Faltan datos de uso y barreras. |
| R3. Contrastar | Revisar con cada programa la secuencia de personas elegibles, invitadas y participantes. Pedir recuentos comparables antes de atribuir la diferencia a una barrera. |

El informe publica 96,28 % para la primera dosis de triple vírica junto
con «175 de 188». El cociente redondeado es 93,09 %. Como el mismo
recuento también acompaña a la vacunación completa, se conserva la cifra
publicada y el Distrito debe aclarar cuál era la pareja correcta.

**P1. Integridad de la revisión.** Se corrige el emparejamiento por
identificador censal y se reconoce «mediana nacional» como referencia del
umbral. Se corrige la definición de la tasa municipal de desempleo en el
catálogo y en la página generada, conforme a la
[metodología del IECA](https://www.juntadeandalucia.es/institutodeestadisticaycartografia/badea/metainformacion?idMetainf=Tasa_municipal_de_desempleo).

**Prueba de dependencias.** La 0.1.0 tiene resultados que sustentan C2,
pero carece de vínculos de cifras y condiciones ejecutables. En local, con
una copia de su paquete y una descarga de ensayo, la comprobación específica
queda como no disponible. Tras declarar la condición que compara la tasa
entre mujeres y hombres, se ensayó una nueva edición con dos desenlaces.
Si la diferencia conserva su sentido, hay novedad de fuente y ninguna
marca en C2 o R2. Si se invierte, aparecen C2 y R2 para revisión. La
biblioteca de partida salió idéntica en ambas pruebas. Las cifras de ensayo
no son datos del municipio. La prueba corresponde a Vigencia y al
Actualizador local. No acredita que el monitor programado revise el Informe
sanitario o la agenda.

**Próxima actuación.** Preparar una revisión editorial acotada con el cuadro
de cribados y la trazabilidad ejecutable de C2. Confirmar la base de
participación con el Distrito. La 0.1.0 sigue vigente y la vista previa
automática no se guardó. El equipo técnico conserva la elección de las
siete propuestas. Las agendas empiezan tras la aprobación de cada Plan de
Acción.

## 2026-12-02 · Cotejo publicado de Churriana y correspondencia del desempleo

Pages sirvió `df64459c`, fusión de la PR #314. En el expediente real de
Churriana, Vigencia dejó de proponer borrar recomendaciones. Se descargó
el JSON de la vista previa 0.2.0 de páginas y se cotejaron las cuatro
conclusiones y las tres recomendaciones, iguales a las de 0.1.0.
La evaluación con Plan ausente se comprobó con datos de ensayo. No se
guardó la revisión de Churriana ni se tomó ninguna decisión del menú.

**P1. Correspondencia de indicadores.** En el recorrido publicado,
la vista previa conjunta se detenía en el desempleo registrado municipal
(16,0 %). Los rótulos general, de mujeres (19,6 %) y de hombres (12,2 %)
comparten consulta IECA 120971 y escala municipal. Los tres resultados
ya traen su identificador del catálogo. La corrección reconoce esos
identificadores aunque lleguen sin el prefijo interno y conserva los
tres resultados. Un identificador de un desglose tampoco puede cubrir
el total. Los títulos sin identificador siguen sujetos al cotejo
habitual y los conflictos sin resolver siguen bloqueando el guardado.

**Próxima actuación.** Verificar la vista previa conjunta con el
expediente real tras el despliegue. Decidir qué indicadores adicionales
mejoran la lectura antes de crear una revisión. El piloto de dependencias
sigue pendiente de elección técnica y cotejo de fuentes.

## 2026-12-02 · Custodia municipal e integridad del Perfil y la evaluación

**Fase.** Contraste del expediente compartido y correcciones de integridad.
Al iniciar, master y Pages coincidían en `b0406d9`. La PR #313 era la
última. Se consultó COMPÁS publicado y el control colectivo de Firebase.

| Municipio | Vigente y estado | Revisión o fuente pendiente |
|---|---|---|
| Atarfe | 0.10.0 validada | Excluida de escrituras. |
| Alfacar | 0.10.0 en revisión | 0.11.0 derivada. La custodia cita 0.9.1 y 0.9.2, ausentes de la lista compartida. |
| Zagra | 0.6.0 en revisión | 0.7.0 derivada. La custodia cita 0.4.0, 0.4.1, 0.4.2 y 0.5.0, ausentes de la lista compartida. La descarga registra dos incidencias. |
| Loja | 0.7.1 en revisión | Una revisión derivada pendiente, 0.8.0 según el cotejo anterior. |
| Fuente Vaqueros | 0.1.0 en revisión | Pendiente la base de las tasas de morbilidad BPS y el contraste de la fuente adicional del ciclo. |
| Churriana de la Vega | 0.1.0 en revisión | Siete propuestas pendientes. Informe de Salud 2025 recuperado con original. Nota de cotejo archivada. |
| Padul | Sin Perfil vigente | El informe y el material participativo histórico constan en la comprobación anterior. Sigue pendiente el resultado del ciclo actual. |
| Láchar | Sin Perfil vigente | En espera por adhesión. |

Se localizaron archivos de otras ediciones de Alfacar y Zagra. Las
ediciones con nombre verificable revisadas eran anteriores a las que faltan.
Todavía se requiere una copia que acredite la versión y sus metadatos de
custodia. Las tres copias del envío sanitario 2026 de Fuente Vaqueros son
idénticas. El DOCX atribuye las tasas a BPS y la tabla 3 las expresa por
10.000 habitantes. Falta la población de referencia en los materiales
consultados. Los recuentos de la tabla 2 no reproducen las tasas de asma
y obesidad con el mismo denominador. Se conservan las tasas publicadas.
La consulta de Padul anunciada para el II Plan acredita su lanzamiento.
Queda por localizar el recuento fechado del ciclo actual.

**Incidencias y próxima actuación.**

| Prioridad | Incidencia | Estado y verificación |
|---|---|---|
| P0 | El Actualizador interpretaba como vacías las recomendaciones compactas de Churriana. | Se reconoce el fundamento explícito y se bloquea una pérdida de propuestas no explicada por el paquete de texto. Pruebas del formato compacto, de la pérdida y de la retirada explícita. Cotejo adicional con el paquete real de Churriana fuera del repositorio. |
| P0 | Una evaluación con referencia ausente pasaba a usar el último Plan. | Se exige una única coincidencia en fecha y municipio. Se protege cualquier versión referenciada por una ronda y se impiden el informe y la validación si falta su Plan. La evidencia para el Perfil siguiente queda vacía en ese caso. Prueba sintética. |
| P1 | Base BPS de Fuente Vaqueros y resultados actuales de Padul. | Pendientes de documentación primaria. No se declaran poblaciones implícitas ni se sustituye el ciclo actual por el histórico. |
| P1 | Custodia anterior de Alfacar y Zagra. | Pendiente una copia con versión y procedencia verificables. Solo lectura. |
| P1 | Impacto de una fuente nueva hasta la agenda y la evaluación. | Piloto pendiente con una recomendación elegida por el equipo técnico y una actuación ya existente. El itinerario se prueba primero en una copia de ensayo. |
| P2 | Tres errores de lint anteriores a las correcciones. | Detectados en Vigencia y el panel del Perfil. Lint de archivos modificados comprobado por separado. |

**Mantenimiento ordinario.** Se lee primero la revisión compartida y se
compara con su informe programado. Una consulta oficial ligera indica
novedades o cobertura parcial. Si hay una novedad que aplicar, se conserva
la descarga completa y se prepara una revisión derivada en vista previa.
Se cotejan las propuestas y los vínculos afectados, junto con los
originales. El equipo técnico elige y valida. Una nueva revisión que
pase a vigente obliga a revisar sus dependencias en la priorización y en
el Plan. La evaluación conserva la referencia al Plan que examinó.
El monitor que se observó en COMPÁS tenía un informe anterior a la
incorporación de Churriana. El código de servidor escribe únicamente en
`profile_monitor/current`; esta revisión no acredita el alcance efectivo
de IAM ni una nueva ejecución.

En esta ronda no se promovieron ni validaron revisiones municipales. Los
cambios de código se someten a PR. La validación en CI y el commit servido
por Pages se documentan al concluir el despliegue.

## 2026-12-02 · Cotejo de Loja 0.8.0 y base sanitaria de Fuente Vaqueros

Se descargó la custodia de Loja 0.8.0 desde COMPÁS. Es un borrador
derivado de 0.7.1 y conserva el resumen, hallazgos, recomendaciones,
vínculos, condiciones y adjuntos. De los resultados existentes, dos
cambiaron solo de tema, ambos de nacionalidad extranjera por sección.
Se cotejaron los cinco indicadores nuevos con la descarga de 697
valores conservada el 21/11/2026. Coinciden ámbito, periodo y valor:
29,5 % bajo el umbral (INE 31030), población ADRH 20.758 y edad media
42,9 (INE 31033), ocupación 45,1 % (INE 66723) y desempleo registrado
15,3 % (IECA 120971). No se retiraron resultados. Sigue vigente 0.7.1.

Se volvió a leer el DOCX sanitario de Fuente Vaqueros. La metodología
identifica registros BPS, pero no declara la población de referencia
de las tasas de morbilidad de 2025. Esa base queda pendiente de aclaración
documental. Se conservan las tasas literales del informe en el borrador.
La sesión fue de lectura de los expedientes, sin promociones ni
validaciones. No se verificó el hash de Pages.

## 2026-12-02 · Vigencia de Loja y cotejo sanitario de Fuente Vaqueros

Por indicación del responsable, Loja 0.7.1 pasó a vigente en revisión
y Firebase confirmó la operación. El Actualizador leyó esa base y
terminó sin el bloqueo de educación superior. Su vista previa, con
la descarga conservada del 21/11, recompiló cuatro páginas y propuso
cinco indicadores nuevos y dos actualizados. Se guardó la 0.8.0
como borrador derivado. «Gestión y versiones» muestra las tres
revisiones y mantiene vigente la 0.7.1.

Para Fuente Vaqueros 0.1.0, se cotejaron con el informe los
denominadores locales de los cribados: colon 83/372, mama
68/426 (citación) y 63/68 (participación), y cuello uterino 45/147.
Reproducen las tasas del paquete al redondear a dos decimales.
Mama compara con Distrito Metropolitano y Andalucía. Colon y
cuello uterino comparan con provincia y Andalucía. La población
censal (4.744) no reproduce las tasas de obesidad y asma desde
los recuentos de la tabla 2. Queda por documentar la base de las
tasas BPS de la tabla 3 antes de la validación técnica.
El Diagnóstico muestra cero activos comunitarios incorporados
y Participación ciudadana no muestra temáticas incorporadas.

La búsqueda por municipio en el Drive accesible no localizó
copias de Perfil con las que reconstruir la custodia histórica de
Alfacar o Zagra. Las revisiones citadas siguen pendientes de localizar.
Atarfe queda fuera de esta intervención. No se verificó el hash de Pages.

## 2026-12-02 · Corrección de Loja y auditorías municipales

Loja conserva la 0.7.0 como vigente. Se guardó la 0.7.1 en revisión,
derivada de ella, y se cotejaron ambas copias privadas. Se retiró solo
la fila municipal redundante de educación superior de 2024
(loja-armon-estudios, 21,1 %). Se conservó la de 21,06 %, con base de
17.799, comparadores y vínculo a C3. Los 3.748 casos declarados en la
fila anterior producen ambos valores por redondeo. La copia nueva
tiene 601 resultados frente a 602 y conserva vínculos, condiciones y
referencias a originales. El Actualizador sigue leyendo la 0.7.0
vigente hasta una promoción explícita o un cambio de flujo.

Fuente Vaqueros 0.1.0, vigente y en revisión por autorización expresa:
24 indicadores y 7 propuestas pendientes. La auditoría publicada mostró
0 incidencias automáticas, 9 comprobaciones parciales y 16 evaluaciones
técnicas pendientes. Alfacar 0.11.0 y Zagra 0.7.0 muestran cada una 1
incidencia, 7 parciales y 17 evaluaciones técnicas pendientes. En ambos
casos, I-LHPM-6 informa de 0 archivos referenciados ausentes y de
revisiones históricas citadas que no constan en la biblioteca
(2 en Alfacar y 4 en Zagra). La recuperación requiere una copia
verificable. No se promovieron ni validaron revisiones en esta ronda.
Atarfe se dejó intacto por indicación expresa. No se cotejó el hash
de Pages durante esta intervención.

## 2026-12-02 · Padul y Fuente Vaqueros

Padul conserva en Firebase el PDF del Informe de Salud aportado y el
recuento ciudadano clasificado como ciclo histórico. La priorización
más reciente sigue pendiente de localizar.

En Fuente Vaqueros se descargó y cotejó el DOCX de septiembre de 2026.
Correcciones autorizadas para el primer borrador del Perfil:

- Incidencia de cáncer: quinquenio 2016–2020, conforme al rótulo de la
  tabla 4 y a la discusión. La metodología contiene la errata 2026/2020.
- Saldo vegetativo de 2024: +1 según el recálculo sobre las cifras
  declaradas en la introducción (45 nacimientos menos 44 defunciones).
  Se elimina de esa lectura la alusión a un descenso del crecimiento
  natural. El recálculo no constituye una comprobación independiente
  de los dos recuentos de partida.

Se conserva el informe original. La elaboración y carga del primer
Perfil sigue pendiente. No se comprobó el hash servido por Pages.

## 2026-12-02 · Actualizador con expedientes compartidos

El Actualizador aplicó las vistas previas de Alfacar y Zagra y confirmó
en Firebase dos borradores independientes. La lectura posterior del
control de vigencia mostró una revisión derivada pendiente en cada uno.

| Expediente | Vigente | Resultado |
|---|---|---|
| Alfacar | 0.10.0 | Borrador 0.11.0 guardado. Se compilaron páginas desde la descarga del 18/11; tres indicadores añadidos, uno actualizado y quince reclasificados. |
| Zagra | 0.6.0 | Borrador 0.7.0 guardado. Se compilaron páginas desde la descarga del 18/11, con cuatro indicadores añadidos y dos incidencias de descarga en la instantánea. |
| Loja | 0.7.0 | P1 para la actualización de indicadores. La tabla INE 66721 figura en dos filas de educación superior de 2024 (21,1 % y 21,06 %). El redondeo es compatible. Falta cotejar la base y los vínculos de ambas filas. No se guardó una revisión. |
| Atarfe | 0.10.0 validada | Excluida del guardado. |

Churriana de la Vega, Fuente Vaqueros, Láchar y Padul figuran sin Perfil
vigente. Los tres primeros tienen descarga territorial guardada del 18/11.
Padul figura sin descarga. Se usaron instantáneas conservadas en esta
intervención. No se consultaron publicaciones nuevas ni se promovieron
borradores. No se comprobó el hash de GitHub Pages durante la operación.

## 2026-12-02 · Cotejo del PDF y prueba de retorno de Atarfe

En la aplicación publicada, «Gestión y versiones» exportó la custodia
activa de Atarfe 0.10.0. En el PDF aportado, de 26 páginas Carta, la misma
secuencia de cifras aparece en las 190 filas tabulares comprobadas. La
matriz impresa contiene exactamente las nueve conclusiones elegidas.
C6, C7 y C11 constan como descartadas en la custodia y la publicación
institucional las omite conforme al contrato de producción, §7.3.
Se retira la incidencia de exportación registrada de forma preliminar.
El cotejo no acredita gráficas, unidades, columnas ni Word.

El responsable confirmó que no se cursó ningún encargo externo. Se probó
localmente el circuito con una copia del Perfil de Atarfe y archivos
adjuntos sintéticos. Se generó el encargo con cuatro contratos, plantilla,
prompt y 26 comprobaciones de auditoría. Se verificó la inclusión voluntaria
de adjuntos sintéticos con comprobación de integridad. Se importó un
retorno de prueba con una edición de párrafo, se generó la vista previa y
se confirmó el bloqueo ante un cambio de base. La biblioteca local se
serializó y reabrió con un borrador independiente 0.11.0, vinculado a 0.10.0.
La revisión vigente, sus decisiones, resultados y referencias a originales
se conservaron. Pasaron 34 pruebas en cuatro archivos.

La prueba ejercitó las funciones de COMPÁS localmente. No hubo escritura
en Firestore ni envío a terceros. Queda sin probar la persistencia remota
de un retorno. No se comprobó el hash servido por Pages durante el cotejo.

**Word y gráficas (02/12/2026).** Se descargó el Word institucional de
Atarfe 0.10.0 desde COMPÁS publicado y se cotejó su XML con la custodia.
Coinciden los 397 indicadores (título, valor, unidad, fuente, periodo,
ámbito y base declarada), las cifras y etiquetas de 620 referencias,
376 cautelas y 190 filas de tablas textuales. La matriz conserva las
nueve conclusiones elegidas. El Word representa las tablas como texto
y carece de objetos gráficos. Se contrastaron ejemplos de gráficas
publicadas con custodia, incluidos edad media, mediana de renta y
ansiedad total con Granada. El contraste entre mujeres y hombres
se conserva en el Word y en el texto al pie de las conclusiones,
con los denominadores respectivos. El gráfico territorial consultado
muestra el valor de mujeres y reserva las barras de comparación a
ámbitos geográficos. El cotejo gráfico es muestral y no certifica
equivalencia visual. La consulta fue de lectura.

## 2026-12-01 · Consolidación del Perfil

GitHub Pages sirve `c0e868c4` (despliegue 420). Las PR #283 y #284 están
fusionadas. Con Atarfe real, COMPÁS muestra la revisión vigente 0.10.0,
397 indicadores y 20 decisiones resueltas. La consulta oficial ligera
mostró 28 valores nuevos o distintos y cero incidencias de consulta.
La vista previa se ejecutó sobre la descarga conservada del 18/11 y
detectó cuatro correspondencias ambiguas. No se guardó ni activó revisión.

| Incidencia | Prioridad | Criterio de aceptación |
|---|---|---|
| Correspondencias territoriales en la vista previa | P1 | Identificar candidatos con su procedencia y bloquear la creación si persisten dudas. Repetir con Atarfe real. |
| Dos expectativas de pruebas desfasadas tras #283 y #284 | P1 | Suite completa en verde, manteniendo el rotulado y la validación del retorno. |
| Monitor sin federación activa y fallo previo de publicación de reglas | P1 | Reglas de lectura comprobadas, acceso federado acotado y ejecución real visible en COMPÁS con manifiestos conservados. |

**Verificación posterior (01/12/2026).** Las PR #285 a #289 se fusionaron.
En #286 y #289 pasó Plan document validation; localmente, 3108 pruebas
pasaron y 2 quedaron omitidas. El lint detectó tres errores preexistentes en
`ExpedienteFreshness.tsx` y `ExternalProfileDashboard.tsx` (P2).
Se publicó desde Firebase únicamente el bloque de lectura autenticada de
`profile_monitor/current`: el workflow anterior de reglas falló al autenticar,
antes del despliegue. La regla publicada coincide con la versión del repositorio.

El entorno `profile-monitor` quedó restringido a `master`. La cuenta
dedicada recibió `CompasProfileMonitor` limitado por condición IAM a
Firestore `(default)`. La ejecución 46621106568 autenticó con WIF y registró
8 expedientes comprobados, 0 omitidos y 0 incidencias. COMPÁS mostró en Atarfe el informe de la revisión compartida actual, con novedades estadísticas y cuatro hallazgos del propio expediente. El cotejo antes/después de todos los manifiestos sigue pendiente.

Auditoría del Atarfe real: 26 comprobaciones, con 1 incidencia, 9 parciales y
16 evaluaciones técnicas pendientes. I-LHPM-6 informa de 4 revisiones citadas
que no figuran en la custodia y 0 archivos referenciados ausentes. Es una
incidencia de custodia (P1 en D) y requiere contrastar el historial. No se
alteró el Perfil vigente 0.10.0. El Plan de Acción de Atarfe figura sin
versión validada y Evaluación aplica esa dependencia.
Las vistas previas de Alfacar, Loja y Zagra leyeron perfiles vigentes y
se bloquearon inicialmente por correspondencias ambiguas. #289 corrige
las coincidencias identificables por medida y conserva el bloqueo de la
educación superior de Loja mientras las dos filas sigan siendo compatibles.
GitHub Pages publicó `24cb5ef` (despliegue 426). En esa versión, la vista
previa real propuso 0.11.0 para Atarfe y Alfacar y 0.7.0 para Zagra.
Loja se bloqueó solo por educación superior. No se guardó ninguna revisión.

**Cotejo de custodia de Atarfe (01/12/2026).** En «Gestión y versiones» del
expediente real, 0.10.0 es el único registro conservado en la biblioteca.
Las referencias son 0.8.0, 0.8.1, 0.8.2 y 0.9.0. El cotejo del 24/11
documenta 0.8.2 y el registro de esa fecha confirma la creación de 0.9.0
en Firebase. El PDF y JSON originales adjuntos se identifican como 0.7.1.
La consola mostró copias históricas del expediente, cuya presencia no
acredita por sí sola el contenido de cada revisión. Cotejo de contenido
pendiente para los cuatro registros. Se conserva abierta I-LHPM-6.
No se modificaron expedientes, validaciones ni originales.

**Formatos y retorno de Atarfe (01/12/2026).** En el expediente real,
se completaron las descargas del Word de la 0.10.0, del JSON de trabajo,
del JSON privado de custodia y del encargo externo sin originales.
El visor identificó 397 resultados de la revisión vigente y el PDF original
de la 0.7.1. Se comprobó la generación de los archivos, con su cotejo interno
y el PDF generado aún pendientes. En `b6e9ab4` pasaron 30 pruebas específicas
de formatos, custodia, encargo, retorno y protección de la vista previa.
Estos ensayos no acreditan una importación con un retorno real de Atarfe.
La búsqueda de copias tituladas localizó entregas anteriores y no recuperó
las cuatro revisiones requeridas. No se guardó ni activó revisión.

**Contenido exportado de Atarfe (01/12/2026).** Cotejo del DOCX y los dos
JSON descargados del expediente real 0.10.0. Coinciden los 397 títulos,
valores con unidad y referencias de fuente del Word con el JSON de trabajo,
y los 620 comparadores con el formato y redondeo de presentación.
Los dos JSON coinciden en texto, resultados, conclusiones, recomendaciones,
vínculos y condiciones. La copia privada declara vigente y validada la
revisión, conserva 20 decisiones (17 elegidas y 3 descartadas) y enumera
los dos originales 0.7.1. El Word contiene una vez cada propuesta elegida
como entrada numerada y no contiene como entradas las descartadas.
El cotejo integral con lector, Perfil en datos y PDF generado queda
pendiente. Solo lectura, sin cambios en Firebase.

**Lector y Perfil en datos de Atarfe (01/12/2026).** En producción,
la 0.10.0 muestra las mismas 17 propuestas elegidas que el Word como
entradas y omite las tres descartadas. En Perfil en datos se cotejaron
con el JSON la población municipal (20.952 habitantes, 2025) y la edad
media (38,8 años, 2024), con sus tres comparadores (43,4; 43; 44).
El control «Exportar Perfil a PDF» abre la impresión de Chrome mediante
un iframe, por lo que pulsarlo no entregó un archivo descargable en la
sesión. Queda pendiente comprobar el PDF guardado y completar el cotejo
de las demás cifras en pantalla. No se modificó el expediente.

**Vista imprimible de Atarfe (01/12/2026).** Se inspeccionó el documento
que COMPÁS preparó para imprimir en producción tras accionar el control
PDF: identifica 0.10.0, señala la validación técnica y presenta las nueve
conclusiones elegidas. Con la copia privada real descargada de esa misma
revisión se renderizó además el componente imprimible localmente: contiene
una vez cada una de las 17 propuestas elegidas, ninguna de las tres
descartadas como entrada, 34 tablas y 263 filas de cuerpo.
El diálogo nativo de impresión queda fuera de la sesión de control y el
ejecutable local disponible carece del binario Chromium. La comprobación
alcanza el contenido previo a la impresión; la paginación y el PDF
resultante siguen pendientes. Solo lectura en Firebase.

**PDF de comprobación de Atarfe (01/12/2026).** Se generó un PDF local
en Chromium a partir del componente imprimible y la copia real de
custodia de 0.10.0. El archivo tiene 22 páginas A4 con texto en todas.
El texto extraído conserva la identificación y la validación técnica,
las 17 propuestas elegidas como entradas y las cifras 20.952, 38,8 y
43,4 de la muestra. Las tres propuestas descartadas no figuran como
entradas. Esta prueba comprueba el contenido y la paginación del PDF
local. Queda por verificar el guardado desde el diálogo nativo de la
aplicación y el cotejo exhaustivo de cifras. Solo lectura en Firebase.

**Cotejo ampliado en producción (01/12/2026).** Las 27 filas de las
tablas de indicadores con columna municipal «Atarfe» y fuera de la
matriz censal coinciden con la copia de custodia de 0.10.0 en título,
periodo, valor y unidad, incluido el orden. La nueva descarga confirma
397 resultados, 20 decisiones, dos originales y estado vigente y validado.
Quedan abiertos el cotejo de las restantes tablas y comparadores en
pantalla, el PDF guardado desde el diálogo nativo y la importación de un
retorno real. Se consultó Firebase sin guardar cambios.

**PDF guardado desde COMPÁS (02/12/2026).** El PDF aportado de Atarfe
0.10.0 contiene 26 páginas en formato Carta, todas con texto. Identifica
la revisión como vigente y validada y conserva las 17 propuestas elegidas
como entradas numeradas. Coinciden con el cotejo anterior las cifras de
población, edad media y sus tres comparadores, los extremos de renta por
sección (01004 y 02003) y las tasas de ansiedad por sexo. La portada
interior conserva el rótulo histórico «Documento para revisión técnica»
bajo la cabecera de exportación que declara la validación. En la tabla de
trazabilidad algunas palabras se parten por el ancho de columna. Se
verificó el guardado desde COMPÁS y una muestra de cifras; el cotejo
exhaustivo del PDF y la prueba con un retorno real siguen pendientes.
No se modificó el expediente ni se publicó el PDF en el repositorio.

**Continuidad y aceptación.** A: suite y despliegue coinciden con el SHA
fusionado. B: informes reales visibles, identidad sin claves. C: distinguir
novedades, fallos y cambios documentales en consulta y vista previa. D:
cotejar los 26 invariantes, formatos y circuito de revisión de Atarfe,
conservando vigente, decisiones y originales. E: repetir en Alfacar, Loja y
Zagra y distinguir los expedientes sin Perfil vigente. F: cotejar los enlaces
desde evidencias hasta evaluación, preservando las decisiones del Grupo Motor.
G: cerrar las incidencias bloqueantes y dejar documentado el mantenimiento.

---

## 2026-11-30 · Bienestar emocional en redacción literal (catálogo 1.0)

**Encargo del responsable (30/11/2026).** «Sigue y después fusiona»: pasar el
catálogo de Bienestar emocional al repertorio estratégico (paso pendiente de la
entrada anterior) y fusionar la PR del repertorio.

**Cambios.**
- La línea pasa a la versión 1.0: 1 objetivo estratégico, 7 generales, 16
  específicos y 16 indicadores, todos literales y con su entrada del repertorio.
  Detalle de la estructura, lo que queda fuera y el criterio de códigos en
  CONTRACT-ACTION-PLAN-CATALOG §14.1.
- Repertorio: dos entradas nuevas, objetivos generales 2.1 y 2.2 de la Estrategia
  SNS, comprobadas contra su PDF por la prueba de literalidad.
- Migración de borradores 0.2 con rechazo de lo que deja de corresponder, previa
  enumeración y confirmación; archivo del borrador anterior.
- Desaparece la variante de Atarfe del módulo.
- La cabecera de cada objetivo general muestra la notación visible.

**Hechos observados.** `tsc -b` y lint sin errores; suite: 3089 pruebas. La
pantalla de la línea se ha comprobado renderizando el panel con el catálogo
nuevo (sin expediente). No comprobado con el borrador real de Atarfe: según el
código, al abrir su Plan de Acción verá el aviso de versión y el botón de paso,
con la lista de lo que se rechaza; sus decisiones 0.2 no coinciden en texto con
la 1.0, de modo que, previsiblemente, se rechazan todas (inferencia, no
comprobada con Firestore).

**Decisiones abiertas (del responsable).**
- La edición territorial («Modificar») sigue disponible sobre los textos
  literales. §14.1 dice que el municipio y la población se declaran aparte, sin
  tocar la redacción: decidir si se retira «Modificar» o se mantiene como
  adaptación declarada.
- Emparejamientos de objetivo e indicador de fuentes distintas (p. ej. IBSE del
  PESMA-A bajo el objetivo 1.4 de la EPVSA; apoyo social de la EPVSA bajo el
  objetivo 2.3 del Marco de las Soledades): constan en la procedencia; revisar.
- Objetivo 7.1 (PESMA-A, P.10.01) se refiere al estigma en adicciones; el
  repertorio no tiene un objetivo literal con indicador sobre estigma en salud
  mental.

**Pendiente.** PDF de indicadores de la EPVSA; fichas de medida; Adicciones y
Envejecimiento; aplicar el paso en Atarfe y Zagra.

---

## 2026-11-30 · Cotejo del Plan de Acción; redacción literal y repertorio estratégico

**Hechos observados (cotejo, 30/11/2026).**
- Ningún objetivo del catálogo reproduce su fuente: de 72, 59 son «adaptados» (redacción de COMPÁS a partir de una estrategia) y 13 «propios». De 47 indicadores, 2 son literales.
- Envejecimiento está reescrito dos veces: la plantilla de cuatro bloques reescribe 10 de sus 18 objetivos específicos, y sus 4 objetivos generales no declaran procedencia.
- Hay citas equivocadas: el estigma se atribuye al programa P.09.02 del PESMA-A, que es un centro de día.
- Dos fuentes de fondo están caducadas: Plan de mayores 2020–2023 y ENA 2017–2024.
- Solo 10 indicadores nombran un instrumento.

Cotejo completo en el documento «Cotejo del Plan de Acción: objetivos, procedencia e instrumentos de medida» (claude.ai).

**Decisiones del responsable (30/11/2026).** Están en CONTRACT-ACTION-PLAN-CATALOG §14:
- objetivos literales, y fuera lo que no tenga equivalente literal;
- repertorio con documentos vigentes y caducados, más los marcos nuevos;
- entran los objetivos dirigidos al sistema sanitario;
- se admiten cambios de nivel;
- indicador literal con encuesta municipal cuando no haya dato;
- los cuatro bloques de Envejecimiento son una propuesta de COMPÁS que se llena desde el repertorio;
- se rechaza en los expedientes lo que deje de corresponder.

**Cambios.**
- Seis PDF nuevos en el repositorio estratégico, descargados el 30/11/2026 de las sedes oficiales con el navegador del responsable y con su permiso: Estrategia de Salud Mental del SNS, Plan de Acción de Salud Mental 2025–2027, Plan de Acción para la Prevención del Suicidio 2025–2027, ENA 2017–2024 y su evaluación, y Marco Estratégico Estatal de las Soledades. Los indicadores de la EPVSA quedan pendientes, porque la sede de la Junta no se abrió.
- Repertorio estratégico inicial (`StrategicRepertoire.ts`, 59 entradas para Bienestar emocional).
- Texto extraído de los cinco PDF que conserva COMPÁS.
- Prueba de literalidad: las 58 entradas cotejadas con PDF aparecen tal cual. Queda una «web» (indicador de P04 de la EPVSA).
- El catálogo todavía no usa el repertorio.

**Pendiente.**
- Incorporar el PDF de los indicadores de la EPVSA.
- Completar las fichas de medida.
- Pasar el catálogo de Bienestar emocional al repertorio; después, Adicciones y Envejecimiento.
- Rechazar lo afectado en Atarfe y Zagra.

---

## 2026-11-29 · Marco de evaluación visible en cada línea

**Hecho observado.** En Atarfe, el responsable no encontraba el marco de evaluación de la línea adoptada (Bienestar emocional y salud mental). El bloque era el último de la línea, cerrado y situado después de los siete objetivos generales: unos 1.100 píxeles por debajo del título aun con los objetivos plegados. Además, el campo «Responsable de evaluación» compartía fila con el rótulo «Nota sobre línea base».

**Decisión del responsable (29/11/2026).** Aprueba los cambios propuestos («adelante»).

**Cambios.**
- La cabecera de cada línea adoptada muestra el estado del marco: «Marco de evaluación: Completo / Sin definir · exigible para validar el Plan / Incompleto · falta …». Las líneas de consulta no lo muestran.
- El bloque se coloca antes de los objetivos y aparece abierto mientras el marco no está completo.
- Cada campo ocupa su propia fila, con el rótulo encima.

**Comprobaciones.** `tsc -b` y lint sin errores; suite: 3083 pruebas (una nueva). Sin comprobar en la web hasta la fusión.

---

## 2026-11-29 · Elección del Perfil reversible (metodológico v3.2.0)

**Decisión del responsable (29/11/2026).** «Toda decisión debe ser reversible»: una conclusión o una recomendación descartada debe poder elegirse en una revisión posterior. De las tres vías propuestas elige esta: el texto entregado conserva todas las propuestas, y la versión institucional validada omite las descartadas.

**Hechos observados antes del cambio.** En borrador, una decisión podía cambiarse, pero solo quedaba la última, y una vez tomada no había forma de devolver la propuesta a «sin resolver». El §7.3 del contrato de custodia mandaba que la versión institucional fuera una revisión del equipo redactor con solo las elegidas. Por eso lo descartado desaparecía del texto de las revisiones siguientes y su menú ya no lo ofrecía.

**Cambios.**

- **Contratos.** Metodológico v3.2.0: Art. 16 ter.4, 4 bis nuevo (reversibilidad) e I-LHPM-16. Custodia v1.2: §7.2, 7.3 y 7.6. CLAUDE.md.
- **Menú.** Tiene una tercera opción, «Sin resolver». Cada decisión queda en un historial de la revisión (`choiceHistory`, con autoría y fecha; «undone» cuando se deshace), visible por propuesta cuando hay más de una. En una revisión nueva, cada propuesta muestra la decisión que se tomó en la revisión de la que procede. La revisión nueva no hereda elecciones ni historial.
- **Representación.** En borrador, lo descartado se rotula, como antes. Validada la revisión, la pantalla, el resumen, la impresión, el texto completo imprimible y el Word omiten las conclusiones y recomendaciones descartadas y las remisiones a ellas («Lleva a», «Deriva de»). El texto guardado no cambia.

**Límite.** La prosa de la lectura de conjunto, las remisiones dentro del cuerpo de una conclusión y la tabla de trazabilidad del anexo se reproducen literalmente, aunque nombren una propuesta omitida.

**Hecho observado con expediente real (Firestore, solo lectura).** Atarfe es la única revisión validada con descartes: C6 (desempleo), C7 (renta) y C11 (representatividad del Monitor), los tres descartados el 24/11/2026. Al publicarse este cambio, su versión institucional dejará de mostrarlas rotuladas y las omitirá. Alfacar (0 de 24) y Zagra (0 de 21) no tienen ninguna decisión.

**Comprobaciones.** `tsc -b` y lint sin errores; suite: 3082 pruebas tras fusionar la fase 5a. Sin comprobar en la web hasta la fusión.

---

## 2026-11-29 · Fase 5: retirada de módulos sin uso

**Decisión del responsable (29/11/2026).** Aprueba el plan de limpieza de la
fase 5 («todo lo demás ok»). El texto heredado del Perfil generado de Alfacar
(`validatedPSL`, 23/10/2026) se conserva visible para consulta histórica.

**Hechos observados.** Revisión manual, a nivel de archivo, de los módulos de
`src` que nada importa o que solo importan las pruebas. Se retiran los que no
usa nada:

- `src/contracts/workspace/` (interfaz de persistencia sin implementación en uso);
- `src/infrastructure/persistence/memory/` (persistencia en memoria);
- `src/ui/components/ActionPlanCatalogPanel.tsx`, alias duplicado: el barril ya
  exporta `ActionPlanCatalogPanel` desde `BrowserCanonicalActionPlanPanel`;
- `src/domain/action-plan-catalog/ActionWorksheetProposal.ts`, propuestas de
  actuaciones del catálogo que ninguna vista usa.

Se retira la prueba que solo ejercitaba `ActionWorksheetProposal` y se ajustan
otras dos que lo leían o importaban el alias. `CONTRACT-PERSISTENCE` §9 queda
como «retirada el 2026-11-29». `tsc -b` y lint sin errores; suite: 3076
pruebas (una menos, la retirada).

**Límite.** La revisión es por archivo: las reexportaciones de los barriles
pueden ocultar exportaciones sin uso dentro de archivos que sí se usan.

**Pendiente (PR aparte).** Retirar el generador del Perfil
(`buildLocalHealthProfile`, `health-profile-compiler`), que unas 15 pruebas usan
para construir fixtures, y los lectores heredados de `selectExternalProfile` y
`compileInitialLocalHealthPlan`. Después, dividir `App.tsx`.

---

## 2026-11-29 · Fase 4 certificada; aviso visible en Evaluación

**Decisión del responsable (29/11/2026).** Certifica la fase 4.

**Hecho observado.** En la web, la vista Evaluación de Atarfe solo mostraba el
título plegado «Evaluación del Plan»: parecía vacía. Dentro estaba el aviso de
que hace falta un Plan de Acción validado; ninguno de los cuatro expedientes lo
tiene.

**Cambio.** Sin Plan de Acción validado, la vista se abre sola para que el aviso
se vea sin desplegarla.

---

## 2026-11-29 · Marco de evaluación: comprobación en la web y líneas de consulta

**Hechos observados en la web (Atarfe, tras #269).** «Plan resultante» muestra
«Bienestar emocional y salud mental: sin definir», el aviso con dónde se
completa y el botón de validar desactivado. Las dos líneas de solo consulta
(Envejecimiento saludable, Adicciones) decían también «Sin definir · exigible
para validar el Plan», aunque no forman parte del Plan.

**Cambio.** En las líneas de solo consulta, el marco dice «No exigible: la línea
no forma parte del Plan» y explica que pasará a ser exigible si el Grupo Motor la
adopta. No se ha escrito nada en el expediente de Atarfe. Suite: 3077 pruebas,
2 omitidas.

---

## 2026-11-29 · Marco de evaluación exigible para validar el Plan de Acción

**Decisión del responsable (29/11/2026).** El marco de evaluación es exigible,
y tiene que quedar claro cuándo existe, cuándo no y cómo completarlo.

**Cambio.**
- `validatePlanDocument` no valida si alguna línea no tiene completas las cuatro
  piezas del marco; el mensaje dice qué línea, qué falta y dónde se completa.
- `evaluationFrameworkStatus`: completo, incompleto (con lo que falta) o sin
  definir.
- Cada línea muestra el estado en «Marco de evaluación de la línea», explica qué
  es cada pieza, que es exigible y que queda fijado al validar.
- Junto al botón de validar se enumera el estado de cada línea; el botón queda
  desactivado con el motivo mientras falte alguna.
- La vista Evaluación explica qué hacer con una versión validada antes de esta
  fecha sin marco.
- `CONTRACT-ACTION-PLAN-CATALOG` §13.

**Defecto corregido.** Los cuadros de preguntas y de momentos de medición
limpiaban el texto en cada pulsación (quitaban el espacio final y las líneas
vacías): no se podía escribir una pregunta de varias palabras ni pasar a la
línea siguiente. Ahora guardan el texto tal como se escribe y se limpia al
validar. Puede explicar que el marco de Atarfe esté vacío (inferencia, no
comprobada).

Suite: 3076 pruebas, 2 omitidas.

---

## 2026-11-29 · Fase 4: nada del Plan de Acción queda sin evaluar

**Decisión del responsable (29/11/2026).** «No se puede quedar nada que forme
parte del plan de acción sin evaluar.»

**Cambio.**
- `buildPlanDocument` reúne el marco de evaluación de todas las líneas
  (`mergeLineEvaluationFrameworks`): preguntas y momentos sin repetir;
  responsables y notas de línea base identificados por línea. Antes tomaba el de
  la primera línea y descartaba los demás. Guarda además si el marco de cada
  línea está completo (`lineEvaluationFrameworks`).
- La preparación para el Plan Local de Salud (G-PLS-10) señala cada línea sin
  marco completo cuando hay más de una.
- Una evaluación no se valida si le falta algún indicador del Plan validado; la
  vista lo avisa y permite añadirlo mientras es borrador.

**Atarfe (copia del navegador, 29/11/2026).** El Grupo Motor adoptó el 26/11 la
línea Bienestar emocional y salud mental (R1, R2, R3 y R6). El Plan de Acción
figura «Listo para versión definitiva», con 17 objetivos específicos y 17
indicadores, pero «Ninguna versión validada». El marco de evaluación de la
línea está vacío y la agenda tiene 0 actuaciones. No se ha validado: es decisión
del equipo.

---

## 2026-11-29 · Fase 4: cierre del ciclo y comparación de muestras (SAM)

**Cambio.**
- Cierre del ciclo (`nextProfileEvidence`): la última evaluación final validada
  aporta, por indicador y serie, línea base, valor final, cambio y estado, con su
  procedencia (evaluación, quién la validó y cuándo). La vista Evaluación la
  muestra y la descarga en CSV para quien redacte el Perfil siguiente. Las
  intermedias y los borradores no aportan.
- SAM (`compareSamples`): cada valor de encuesta puede llevar la composición de
  su muestra en recuentos agregados por banda de edad y sexo, sin datos
  personales, con las edades que cubre. Con las dos mediciones, SAM describe cada
  muestra frente al padrón y se ordenan las diferencias entre ellas; se muestra en
  la vista y en el anexo del informe. SAM no califica: la comparabilidad la
  declara el equipo técnico. Sin padrón registrado (hoy solo Atarfe, Fuente
  Vaqueros y Zagra), la descripción dice que no es evaluable.

**Retirada (§12 del contrato).** `MonitoringPanel` y `AgendaResultSummary` no los
usaba ninguna vista; se retiran con sus pruebas. `MonitoringEngine` se conserva:
lo usan otras pruebas y su retirada es de la fase 5.

**Hechos observados, sin corregir.**
- El marco de evaluación se edita por línea del Plan de Acción («Marco de
  evaluación de la línea»), pero `buildPlanDocument` toma el de la primera línea
  que lo tenga y descarta los demás. Con varias líneas, las preguntas de las otras
  no llegan a la evaluación.
- La indicación de la vista sobre dónde se definen las preguntas se corrige a
  «Marco de evaluación de la línea».

**Estado.** La fase 4 queda implementada; sin comprobar con expedientes reales.
Suite: 3065 pruebas, 2 omitidas.

---

## 2026-11-29 · Fase 4: Informe de Evaluación

**Cambio.**
- Ronda: respuestas a las preguntas del marco de evaluación del Plan, con los
  objetivos que las responden, y menú de conclusiones y recomendaciones que el
  equipo técnico redacta y después elige o descarta con nombre y fecha. Una
  pregunta sin respuesta o una propuesta sin resolver impiden validar.
- `buildEvaluationReport`: las siete partes del §8 en el modelo de documento del
  borrador del Plan Local de Salud, con el mismo visor y la misma exportación a
  Word y PDF. La lectura de cada objetivo va antes de la tabla de sus
  indicadores. Solo entran las propuestas elegidas. El dato de implantación es un
  recuento por objetivo de las actuaciones de la agenda vinculadas, finalizadas y
  suspendidas, sin relación con los estados.
- La vista Evaluación añade preguntas, menú, informe en pantalla y descargas.

**Decisión de diseño que el responsable puede revisar.** Las preguntas se
vinculan a objetivos dentro de cada ronda: el contrato pide vincularlas al
definir el marco, pero el marco vive en el Plan de Acción validado, que no se
edita.

**Comprobación.** `tests/evaluation-report.test.ts` con datos sintéticos,
incluidas las salidas en Word y PDF. No comprobado en la web por falta de Plan
de Acción validado. Suite: 3067 pruebas, 2 omitidas.

---

## 2026-11-29 · Fase 4: vista Evaluación

**Cambio.** La vista Evaluación sustituye al marcador. Sin Plan de Acción
validado, dice dónde se valida. Con él:
- crea rondas (momento, rótulo, fecha de corte, responsable) sobre la última
  versión validada del Plan, con una valoración por indicador;
- muestra por objetivo y por indicador la tabla por serie: línea base, valor del
  periodo con su fecha de cierre, cambio con signo, meta y distancia a la meta;
- avisa de lo que impide evaluar (sin ficha, sin tiempo cero, sin dato cerrado,
  consolidaciones sin cerrar);
- pide declarar la comparabilidad y su motivo si no es comparable; ofrece solo
  los estados que los hechos admiten; recoge la nota y las tres partes de la
  lectura del objetivo;
- lista lo que falta para validar y valida con nombre y fecha; una ronda
  validada queda en solo lectura y admite crear una revisión.

**Comprobación.** `tests/evaluation-panel.test.tsx`, con datos sintéticos. No
comprobado en la web: necesita la fusión y un expediente con Plan de Acción
validado; ninguno de los cuatro lo tiene según lo observado en Atarfe.

**Corrección de método.** Hasta ahora comprobaba los tipos con
`tsc --noEmit -p .`, que no comprueba nada porque `tsconfig.json` solo tiene
referencias. Lo correcto es `tsc -b`, como el `build` del proyecto. Las PR
anteriores pasaron por la comprobación de GitHub, que construye con `tsc -b`.

---

## 2026-11-29 · Fase 4: captura de los valores por serie en la ficha del indicador

**Cambio.** La ficha del indicador tiene un apartado «Valores para la
evaluación» con la línea base y la meta por serie (valor, periodo u horizonte,
fuente, tamaño e intervalo de la fuente). Cada consolidación revisada pide su
fecha de cierre y sus valores del periodo. Los decimales admiten coma o punto;
una fila sin valor numérico, con tamaño no entero o con intervalo invertido no
se guarda. La ficha en Word incluye los mismos valores. Los textos de línea base
y meta quedan como nota: COMPÁS no extrae números de ellos.

**No hecho.** Los valores de Atarfe no se han trasladado de los textos de las
fichas a los campos nuevos: es una anotación del equipo técnico. Suite: 3054
pruebas, 2 omitidas.

---

## 2026-11-29 · Fase 3 certificada; fase 4: modelo de datos de la evaluación

**Decisiones del responsable (29/11/2026).** Certifica la fase 3. Los valores
que compara la evaluación se guardan en la ficha del indicador, por serie.

**Hecho observado.** La vista Evaluación es un marcador sin contenido. La ficha
guarda línea base, meta y resultado de las consolidaciones como texto libre (en
Atarfe, la línea base de BEM-I1.1 es un párrafo con dos series), y las
consolidaciones no tienen fecha de cierre.

**Cambio (sin interfaz todavía).**
- Ficha: `baselineValues`, `targetValues` y, en cada consolidación,
  `measuredValues` y `closedAt`. Sin migración: los campos son opcionales.
- `EvaluationRound` en el expediente (`evaluationRounds`): momento, fecha de
  corte, responsable, versión validada del Plan, valoraciones por indicador y
  lecturas por objetivo.
- `compareIndicator`: por serie, última consolidación revisada y cerrada hasta
  el corte, cambio sin redondear y relación con la meta según el sentido del
  indicador; declara sin tiempo cero y sin dato cerrado.
- Reglas: COMPÁS solo restringe el estado cuando un hecho lo impone (sin tiempo
  cero, sin dato cerrado, no comparable, impacto en una intermedia); lista lo
  que impide validar; una ronda validada no se edita y se revisa.
- Pruebas con datos sintéticos declarados (`tests/evaluation-model.test.ts`).

---

## 2026-11-29 · Fase 3: comprobación en la web y título de las recomendaciones

**Hechos observados en la web (tras #261).** Alfacar: el esbozo dice «El Grupo
Motor no ha registrado su decisión en «Priorización»». Atarfe: lista R1, R2, R3
y R6 como recomendaciones adoptadas, pero cada una con su párrafo completo. El
borrador de Atarfe no se puede generar: no hay versión validada del Plan de
Acción («Valida y guarda la versión actual del Plan de Acción»).

**Cambio.** Esbozo y borrador muestran el título de cada recomendación adoptada
tal como lo encabeza el Perfil («R1. Bienestar emocional»)
(`recommendationTitle`). El texto completo sigue en el apartado del Perfil.
Suite: 3041 pruebas, 2 omitidas.

---

## 2026-11-29 · Fase 3: prioridades del esbozo y actuaciones del borrador

**Hechos observados.** El esbozo del Plan («Estructura y contenido del Plan»)
titulaba «Prioridades para la planificación» las temáticas de la consulta
ciudadana; el borrador decía «1 fichas de actuación vinculadas» aunque las
actuaciones ya proceden de la agenda.

**Cambio.** El esbozo lista las prioridades del Grupo Motor
(`groupMotorPriorityTitles`): recomendaciones del Perfil adoptadas y
prioridades propias con su origen; dice si no hay decisión y si está
desfasada. El borrador habla de actuaciones de la agenda y concuerda el número.
Los dos desajustes salen del §6 del contrato del compilador.

---

## 2026-11-29 · Fase 3: contratos del Plan Local de Salud reescritos (2.0, aprobados)

**Cambio.** `CONTRACT-LOCAL-HEALTH-PLAN-DOCUMENT` y
`CONTRACT-LOCAL-HEALTH-PLAN-COMPILER` se reescriben conforme al contrato
metodológico v3.1.0. Las versiones de 2026-06-28, con sus revisiones, pasan a
`docs/historico/contratos-plan/`. El responsable aprueba las dos versiones y
las decisiones siguientes el 2026-11-29.

**Decisiones aprobadas por el responsable (2026-11-29).**
1. El Plan reúne el Perfil vigente cargado (no el PSL-C), la decisión del Grupo
   Motor, el Plan de Acción validado y las actuaciones que este contiene.
2. Se conservan los códigos G-PLS-1 a G-PLS-10; los que leían el Perfil generado
   (1 a 4 y 9) se redefinen. La validación del Perfil (G-PLS-9) se declara y no
   bloquea, como dice la custodia §8.3.
3. Salen de la estructura el marco institucional, el contexto territorial y el
   diagnóstico propio del Plan: los aporta el Perfil. La articulación con las
   estrategias queda como pendiente sujeto a decisión.
4. El resumen ejecutivo se conserva como primera sección, de redacción humana.
5. Se conserva el §3.1 bis del contrato del documento, que cita el contrato
   metodológico.

**Desajustes de código registrados en el contrato del compilador (§6), sin
corregir.** El esbozo muestra como prioridades las temáticas de la consulta
ciudadana y no la decisión del Grupo Motor; el apartado 5 del borrador dice
«1 fichas de actuación»; el tipo `LocalHealthPlanDocument` conserva los
apartados anteriores; el borrador aún puede leer el Perfil generado.

Sin cambios de comportamiento. Suite: 3038 pruebas, 2 omitidas.

---

## 2026-11-28 (noche) · Fase 2 certificada; fase 3: prioridades del Grupo Motor en el Plan Local de Salud

**Decisión del responsable (28/11/2026).** Certifica la fase 2.

**Cita [13] de Atarfe (resuelta antes de esta entrada).** La revisión vigente
0.10.0 ya cita «Selección expresa de los 20 recursos de Localiza Salud de
Atarfe, 24 de noviembre de 2026», y el expediente guarda ese listado («Activos
Localiza Salud Atarfe», 20 líneas, cargado el 24/11/2026) con su declaración de
validación de 20 recursos. El pendiente del 24/11 se refería a la revisión 0.9.0.
Comprobado en la copia del expediente del navegador, no en Firebase.

**Hecho observado.** El borrador del Plan Local de Salud
(`compileInitialLocalHealthPlan`) tomaba las prioridades de un Perfil compilado
por COMPÁS (`compiledProfiles[].priorizacion`). Con el Perfil externo no hay
Perfil compilado, de modo que el apartado 3 decía «No constan prioridades»
aunque el Grupo Motor hubiera decidido (Atarfe, Zagra).

**Cambio.** El apartado pasa a «3. Prioridades del Grupo Motor» y reproduce la
decisión registrada en «Priorización»; avisa si está desfasada y dice si no la
hay. Los dos contratos del Plan Local de Salud llevan una revisión v3 en la
cabecera que declara no vigentes el Perfil generado, el PSL-C y los gates que los
leen. La reescritura completa de ambos contratos queda pendiente. Suite: 3038
pruebas, 2 omitidas.

---

## 2026-11-28 (noche) · Líneas de base del Monitor IBSE calculadas en código

**Hecho observado.** Las líneas de base de BEM-I1.1, I1.2, I1.3 e I2.1 de Atarfe
(dos series, decisión del responsable del 28/11/2026) se calcularon desde el
navegador y se guardaron como texto en las fichas; no había función que las
reprodujera.

**Cambio.** `computeIBSEBaselines` (`src/application/ibse/ibseBaselines.ts`)
calcula, para 16 o más años y menores de 16 por separado, el índice total medio,
la diferencia entre mujeres y hombres, la diferencia entre grupos de edad
(16–24, 25–44, 45–64, 65 o más) y las proporciones que se sintieron tranquilas o
solas «buena parte del tiempo» o «casi siempre». Usa los registros válidos del
parser, que ahora conserva los ocho ítems en `adjustmentRows`. No cambia la
interfaz ni las fichas guardadas.

**Comprobación.** Con el fixture sintético, la función reproduce exactamente las
cifras guardadas en Atarfe para esas cuatro fichas (666 y 145 respuestas; 61,0 y
67,6; 2,1 y 4,7 puntos; 322 y 78; 125 y 24, con su reparto por sexo). Las
medias por grupo de edad no se pueden comprobar con el fixture, que no conserva
la relación entre edad y respuestas dentro de cada estrato. Se comprobaron en el
navegador con el fichero real, sin sacarlo de él, aplicando las mismas reglas
(no la función): 16–24, 63,30 (129); 25–44, 59,40 (177); 45–64, 59,51 (216);
65 o más, 63,34 (144). La diferencia de 3,9 puntos entre 65 o más y 25–44 que
guarda BEM-I1.2 es correcta; el grupo de 16–24 queda a 0,04 puntos del más alto.
Suite: 3037 pruebas, 2 omitidas.

---

## 2026-11-28 (noche) · Fase 2: restos de la revisión de la pestaña Perfil

**Hechos observados.** (5) El Actualizador rotulaba los rótulos y temas con
«contrato 2.5.0»; el contrato vigente es el 3.1.0. (6) La sección de Zagra en
«Gestión y versiones» ofrecía añadir seis prevalencias de 2015, las defunciones,
la tasa bruta de mortalidad y la incidencia de cáncer con identificadores
`zagra-relas-*`. La revisión 0.6.0 ya contiene esas cifras con identificadores
`zagra-armon-*`, de modo que el botón estaba activo y las habría duplicado.

**Cambios.** El rótulo dice «(Art. 4 quater)». Se retiran la sección de Zagra,
`zagraHistoricalEvidence.ts` y su prueba. Suite: 3030 pruebas, 2 omitidas. Lint
sin avisos.

**Pendiente en Atarfe (sin cambio).** La cita [13] sigue sin documento en el
expediente; necesita el listado de Localiza del 5/11/2026 o una redacción nueva
de la referencia, decisión del responsable.

**Hojas de lectura para la elección (Claude Docs, fuera del repositorio).**
Loja, Zagra y Alfacar. En Alfacar 0.10.0, el texto da por hecha en cinco lugares
una selección del Grupo Motor del 1/10/2026 que no consta en el expediente.

---

## 2026-11-28 (tarde) · Plan de mejora · fase 2: revisión de la pestaña Perfil, P1

**Hechos observados** (Atarfe, Loja, Zagra y Alfacar en la aplicación publicada).
(1) La cabecera repite revisión y fecha: «… · revisión 0.10.0 · 24/11/2026 ·
Revisión 0.10.0 · 24/11/2026; población 2025…». (2) En «Gestión y versiones»,
«Gestionar archivos y versiones» lleva a la misma pestaña, y «Crear nueva
revisión» y «Editar una nueva revisión» hacen lo mismo. (3) «Perfil en datos»
ofrece cuatro salidas en PDF; dos descargan el mismo original. (4) En Atarfe el
PDF original es de la revisión 0.7.1 y la lectura vigente, de la 0.10.0. (5) El
Actualizador rotula un cambio con «contrato 2.5.0». (6) Zagra tiene en
«Gestión y versiones» una sección propia de recuperación de indicadores
históricos. (7) «Eliminar versión» está disponible en la versión vigente. (8)
Loja (0.7.0), Zagra (0.6.0) y Alfacar (0.10.0) están en revisión con 0 de 21, 21
y 24 propuestas resueltas.

**Cambios (P1).** Cabecera sin la revisión repetida. En «Gestión y versiones», sin
el botón que lleva a sí misma y con una sola acción, «Crear una nueva revisión».
El panel de datos ya no repite la descarga del original; la de arriba indica su
versión cuando no coincide con la lectura. Suite: 3031 pruebas.

**Decisiones del responsable (28/11/2026).** Retirar el «Laboratorio
experimental». Mantener «Eliminar versión» también en la vigente. Preparar, por
expediente, una hoja de lectura de las propuestas para la elección, empezando
por Loja.

**Cambio (P2).** Se retira el «Laboratorio experimental» (componente, estilos y
pruebas). Suite: 3031 pruebas.

---

## 2026-11-28 (tarde) · Plan de mejora · fase 1: Monitor IBSE de Atarfe sintético

**Decisiones del responsable (28/11/2026).** Reescribir el historial para retirar
los microdatos; los de la Encuesta Andaluza de Salud son públicos y se quedan.

**Hechos observados.** En todo el historial, el único fichero con respuestas
individuales e identificadores indirectos (sexo y edad exacta) es
`fixtures/ibse-atarfe.csv`, en sus sucesivas versiones. El monitor IBSE
provincial (`fixtures/ibse-granada-provincia.csv`) solo tiene puntuaciones por
factor, sin sexo, edad ni identificador. Los Excel y presentaciones de Zagra en
`municipalities/zagra/` contienen nombres de profesionales y un teléfono móvil.

**Cambio.** `fixtures/ibse-atarfe.csv` pasa a ser sintético
(`scripts/synthesise-ibse-fixture.py`): permutación independiente de cada
pregunta dentro de su estrato (validez × menores de 16 / 16 o más × sexo) y de la
edad exacta dentro de su sexo y grupo quinquenal. Conserva recuentos, registros
válidos y medias globales y por estrato; el expediente canónico de Atarfe se
reconstruye igual byte a byte. Se actualiza el SHA-256 documentado. Después se
reescribe el historial sustituyendo cada versión real por la sintética.

**Reescritura del historial (autorizada por el responsable, 28/11/2026).** Con
`git filter-repo` se sustituyeron las dos versiones reales del fichero por la
sintética en todos los commits y se hizo force push de las 33 ramas. Comprobado
en un clon nuevo: ninguna rama alcanza ya una versión real; el contenido de
master no cambió (mismo árbol). Las referencias de solo lectura de las PR
(`refs/pull/*`) siguen apuntando a los commits anteriores: la purga completa
requiere una solicitud al soporte de GitHub. Los clones existentes deben
reiniciarse sobre `origin/master`.

**Hecho observado.** El force push disparó el flujo «Deploy Firestore rules»,
que falló al autenticarse en Google Cloud: el secreto
`FIREBASE_SERVICE_ACCOUNT_COMPAS_98DD7` no está disponible. Las reglas no
cambiaron; la publicación en GitHub Pages se completó.

---

## 2026-11-28 (tarde) · Plan de mejora · fase 1: microdatos fuera de la web publicada

**Hechos observados.** El repositorio es público. `fixtures/` contiene
respuestas individuales: el Monitor IBSE de Atarfe 2026 (910 registros con sexo
y edad exacta, incluidos menores de 13 a 15 años), el monitor IBSE provincial y
los microdatos de la Encuesta Andaluza de Salud (Granada y Andalucía), además de
copias de expedientes en `fixtures/seeds/`. La aplicación publicada importaba en
el navegador los siete CSV de Granada para calcular las referencias de Estudios
complementarios: GitHub Pages servía esos microdatos como ficheros del sitio.

**Cambio.** La aplicación lee las referencias de Granada de un JSON de agregados
(`src/data/granada-territorial-references.json`, 1,9 kB: recuentos y medias). Una
prueba los recalcula con los parsers canónicos sobre los microdatos locales y
comprueba que coinciden; se omite si los microdatos no están. El build ya no
contiene ningún CSV de microdatos. Suite: 3028 pruebas.

**Pendiente (decisión del responsable).** Retirar los microdatos y las copias de
expedientes del repositorio: reescribir el historial (force push), hacer privado
el repositorio o retirar solo los ficheros actuales.

**Hipótesis no verificada.** Que los microdatos de la EAS se puedan redistribuir.

---

## 2026-11-28 (tarde) · Revisión a fondo del Plan de Acción · F1, mecánica

Pages servía `f867ce7`. Revisión del código y de la aplicación publicada con
Atarfe, Zagra y Loja tal como están en Firestore.

**Hechos observados.** (1) «Líneas e indicadores» muestra las tres líneas del
catálogo, editables, en todo expediente: la revisión limitada a las líneas
adoptadas existe en el código pero nunca se pinta. (2) «Listo para versión
definitiva» solo cuenta las líneas trabajadas (Zagra lo muestra sin trabajo en
Bienestar emocional, que adoptó). (3) «Del Perfil al indicador» no admite
prioridades propias y remite a «Participación y prioridades». (4) La línea común
Bienestar emocional cita hallazgos de Atarfe (BEM-OE1.2, OE1.3, OE2.1, OE4.3,
OE5.2 y la fuente de la línea). (5) «Abrir ficha» no hacía nada: la ficha está
en otra sección, sin pintar. (6) «Guardar redacción» no añadía nada: el texto se
guarda al escribir. (7) «Generar Plan de Acción» solo muestra la selección;
«Imprimir» duplica la descarga en PDF. (8) Tras «Generar», el panel «Documento
independiente del Plan de Acción» aparecía dos veces: dos hermanos con la misma
clave. (9) G-PLS-7 se registra en dos sitios, uno por línea. (10) «Lectura
estratégica» es el motor antiguo, con alineaciones por coincidencia de palabras
(R1 de Atarfe → Eje 3 del Plan de Personas Mayores). (11) «Participación y
prioridades» repite Priorización y permite editarla. (12) Las fichas del
indicador registran actuaciones (responsable, calendario, recursos), que el
Art. 16 bis asigna a las agendas anuales; la Agenda tiene su propio registro.

**Decisiones del responsable (28/11/2026).** Líneas no adoptadas: solo consulta,
plegadas. Catálogo BEM: redacción y procedencia genéricas; lo específico pasa a
redacción territorial del borrador de Atarfe. Ficha del indicador: solo
medición; las actuaciones, a la Agenda, vinculadas al indicador.

**Cambios (F1).** «Abrir ficha» abre «Líneas e indicadores» y la ficha. Claves
distintas para los paneles del Plan resultante. Se retira «Guardar redacción».
Sin bloques con nombre, ni la vista ni el Word/PDF escriben «Bloque temático ·
código». Textos: nombre del municipio en lugar de su identificador; «Incluir la
línea completa en el Plan» / «Excluir la línea del Plan». Suite: 3014 pruebas;
lint sin avisos.

**Decisión del responsable (28/11/2026, F2).** Un mismo criterio para los cuatro
expedientes: sin decisión vigente del Grupo Motor, todas las líneas quedan para
consulta. Estado al aplicarlo: Atarfe (Bienestar emocional) y Zagra (Bienestar
emocional y Envejecimiento) tienen decisión vigente; Loja no tiene decisión
registrada; la de Alfacar (1/10/2026, «Consenso del GM», vinculada a
Envejecimiento) se apoya en un Perfil que ya no es el vigente.

**Cambios (F2).** Las líneas adoptadas por la decisión vigente van primero y son
editables, con la marca «Adoptada por el Grupo Motor»; las demás, plegadas y
«Solo consulta», sin perder lo guardado. Aviso común con la fecha de la decisión
o con su ausencia. El Plan resultante y sus documentos reúnen solo las líneas
adoptadas, y no se declaran «listos» con una línea adoptada sin trabajar. «Del
Perfil al indicador» explica por qué no hay vínculos posibles (Perfil sin
recomendaciones elegidas, prioridades propias o decisión no vigente). Suite:
3018 pruebas; lint sin avisos.

**Hecho y decisión (28/11/2026).** Ni Alfacar ni Loja han priorizado. El
registro de Alfacar del 1/10/2026 («Consenso del GM», sin temáticas ciudadanas,
un escenario del generador antiguo vinculado a Envejecimiento) no recoge una
decisión real; el responsable ordena retirarlo. La priorización temática
ciudadana de Alfacar (3/11/2026, 241 papeletas completas) no se toca.

**Cambio.** «Retirar un registro erróneo» en Priorización → «Decisión del Grupo
Motor», con confirmación; no aparece en el Plan. Suite: 3019 pruebas.

**Cambios (F3).** Se retiran del Plan la «Lectura estratégica» automática y la
repetición de Priorización (temáticas, resumen ciudadano y su edición); queda
la sección «Decisión del Grupo Motor», con enlace a Priorización. Las
necesidades no priorizadas (G-PLS-7) se documentan una sola vez, en el Plan
resultante, sin pedir identificador; en cada línea queda su marco de
evaluación. «Generar Plan de Acción» e «Imprimir» se retiran: la vista
consolidada se muestra siempre y el documento sale de las descargas en Word y
PDF. Suite: 3021 pruebas.

**Cambios (F4).** La línea común Bienestar emocional queda sin hallazgos de
ningún territorio: la fuente de la línea ya no cita el Monitor de Atarfe y
BEM-OE1.2, OE1.3, OE2.1, OE4.3 y OE5.2 declaran una procedencia genérica (cuándo
procede el objetivo). Atarfe conserva su procedencia (Perfil C3, C4, C5 y C7;
Monitor 2026; GRAFA y GRUSE) como variante territorial, con los mismos textos de
objetivos e indicadores y la misma versión 0.2, de modo que su borrador sigue
compatible. Suite: 3022 pruebas.

**Hecho observado antes de F5.** Las tres fichas de actuación existentes (Atarfe
BEM-I6.1; Zagra ENV-I9.1 y ENV-I2.1) están vacías: sin nombre, campos,
actividades ni entregas. No hay nada que trasladar a la Agenda.

**Cambios (F5).** La ficha del indicador queda solo de medición: definición,
instrumento, responsable, línea de base, meta, entregas de datos por periodo (con
la actuación de la que proceden, si consta) y consolidación. Se retiran las
fichas de actuación, sus actividades y las propuestas de actuación. La ficha
muestra las actuaciones de la Agenda que declaran contribuir al indicador y
lleva a la Agenda. En la Agenda se retira «Traer actuaciones del Plan de Acción»
y la ficha de la actuación ofrece un selector con los indicadores incorporados en
las líneas adoptadas. El mapa de vínculos, el Word/PDF del Plan y la compilación
del Plan Local de Salud leen las actuaciones de la Agenda. Las fichas de
actuación anteriores con contenido se leen como solo lectura. Contratos:
CONTRACT-ACTION-PLAN-CATALOG 1.3, CONTRACT-AGENDA-ACTUATIONS (§2, §4) y
CONTRACT-LOCAL-HEALTH-PLAN-DOCUMENT. Suite: 3025 pruebas.

---

## 2026-11-28 (tarde) · Acceso discreto a la administración y fecha de la decisión del Grupo Motor

Pages servía `fbc98b8`.

**Hechos observados.** Dentro de COMPÁS completo, el administrador veía una franja
oscura a todo el ancho («Administración general · COMPAS completo»). La prueba del
contrato rector seguía esperando la versión 3.0.1 y fallaba en `master` desde #242.
El formulario de la decisión del Grupo Motor fechaba la decisión el día del
registro: la de Atarfe consta como 28/11/2026, aunque se adoptó en la sesión del
26/11/2026, y la de Zagra (28/10/2026) habría quedado con la fecha de hoy.

**Decisión del responsable (28/11/2026).** Hacer discreto el acceso a la
administración.

**Cambios.** Botón flotante pequeño «⚙ Administración» en la esquina inferior
izquierda, en lugar de la franja. Prueba del contrato rector corregida. Campo
«Fecha de la decisión» en el formulario del Grupo Motor (regla G-DPS-10: fecha
válida y no posterior al registro); sin fecha se conserva la del registro.
Suite: 3010 pruebas; lint sin avisos.

---

## 2026-11-28 (mediodía) · Decisión soberana del Grupo Motor y retirada del borrador automático

Pages servía `7b1da3e` al empezar.

**Hechos observados** (expedientes reales en Firestore `compas-98dd7`). En Atarfe,
la pestaña Priorización mostraba R1 a R8 «pendiente de deliberación» aunque la
selección del Grupo Motor estaba registrada; solo se veía en Plan de Acción. En
Zagra (Perfil 0.6.0 en revisión, sin propuestas elegidas) no había candidaturas
y el formulario no permitía registrar nada: exigía al menos una recomendación
del Perfil. El «Borrador de actuaciones» del Plan (motor PAI) repetía el texto de
cada recomendación como actuación, añadía alineaciones por coincidencia de
palabras (p. ej., el eje de maltrato del Plan de Personas Mayores para R1) e
ignoraba la línea del catálogo elegida.

**Decisiones del responsable (28/11/2026).** Retirar el borrador automático de
actuaciones del Plan de Acción. La decisión del Grupo Motor es soberana: admite
prioridades propias que no proceden del Perfil, por priorización ciudadana o por
deliberación, con su origen y su motivación (contrato metodológico 3.1.0,
excepción a I-LHPM-23). La decisión se registra en Priorización.

**Cambios.** `ownPriorities` en la selección del Grupo Motor (reglas G-DPS-8 y
G-DPS-9); sus líneas del catálogo pasan al Plan de Acción. Priorización tiene una
sección «Decisión del Grupo Motor» con el resumen y el formulario; las
recomendaciones muestran si fueron adoptadas; sin propuestas elegidas, el aviso
dice la causa real. El Plan muestra el resumen y remite a Priorización. Se retira
la sección «Borrador de actuaciones». Suite: 3007 pruebas; lint sin avisos.

---

## 2026-11-28 · Revisión de #238 a #240, hitos de Loja, decisión del Grupo Motor de Atarfe y recorrido por páginas

Pages servía `c444e50` al empezar; sirve el commit de fusión de esta rama al terminar.

**Cambios fusionados sin entrada en este registro (hechos observados en el historial).**
- #238 (27/11/2026, `cce1147`): Proceso admite una presentación preparada por
  expediente (`compas-process-presentation/v1`, JSON de hasta 64 kB), guardada en
  `processPresentation` y ligada al identificador de la revisión vigente del
  Perfil. Loja tiene cargada una de 7 páginas, ligada a su revisión 0.7.0.
- #239 (`6d1300d`, `725b8f8`): el lector del Perfil abre primero el Perfil y
  ordena el índice en datos, cuerpo y anexos; el PDF imprime la revisión completa
  aunque haya una búsqueda activa e identifica el original por nombre, edición y
  fecha. Aviso del propio PR: la presentación de Proceso y las decisiones técnicas
  dependen del identificador de revisión; al activar una revisión nueva hay que
  volver a cargar la presentación y comprobar la cadena de prioridades, objetivos
  e indicadores.
- #240 (fusionado hoy, `eb94a4c`): la navegación no recorta «Encuestas» y el visor
  de Proceso se ajusta al área disponible y bloquea el desplazamiento del fondo.

**Datos del expediente registrados hoy en Firestore `compas-98dd7`** (desde la
aplicación publicada; copia confirmada).
- Loja: 15 hitos de su historia RELAS con fecha documentada en el expediente,
  entre ellos el Panel Municipal de Salud de la EASP (encuesta telefónica con
  dos muestras aleatorias de la Base de Datos de Usuarios, 387 encuestas). Dos
  fechas no son exactas y lo declara su nota: el Panel (primera semana de octubre
  de 2012, sin día) y la encuesta de hábitos de 2019 (fecha de la programación).
  Sin registrar por falta de fecha: II Encuentro (2011), priorización Hanlon
  (2021–2022), borrador del Plan (2022), Semanas de la Salud de 2013 y 2017,
  adhesión a «Por 1 millón de pasos» (2025) y la sesión del 27/11/2026.
- Atarfe: selección del Grupo Motor (decisión del responsable, sesión del
  26/11/2026): una sola línea en el I Plan Local de Salud 2027–2030, Bienestar
  emocional y salud mental; prioridades R1, R2, R3 y R6 del Perfil 0.10.0,
  vinculadas a esa línea. La motivación usa datos literales del Perfil; la
  influencia ciudadana deja constancia de que no hubo priorización ciudadana.
  COMPÁS fija como fecha de la selección la del registro (28/11/2026).

**Cambio de esta rama.** El recorrido de la presentación muestra como mucho seis
hitos por diapositiva, repartidos por igual (15 → 5 + 5 + 5), con los años y la
página en el encabezado. Suite: 3004 pruebas; lint sin avisos.

**Pendiente.** Revisar el «Borrador automático» de actuaciones del Plan de
Acción, que aparece con la selección vigente: según la cadena del Art. 16 bis,
las actuaciones son de las agendas anuales y COMPÁS no genera contenido.
Estructurar en el Plan de Acción de Atarfe los objetivos e indicadores de la
línea elegida. Elección y validación de Loja, Zagra y Alfacar.

---

## 2026-11-25 · Fase 00 «Proceso»: hitos y presentación del Perfil

Pages servía `b68e180` al empezar; sirve el mismo hasta fusionar esta rama.

**Decisiones del responsable (25/11/2026).** El proceso tiene un contenedor propio,
fase 00 «Proceso», antes del Diagnóstico: hitos con fecha (taller de impulso,
taller del Perfil, priorización, Plan de Acción) y una presentación visual con el
estilo de COMPÁS que termina en el ciclo de planificación. En la priorización se
trabajará solo con lo que COMPÁS proponga a partir del Perfil, dejando abierta la
opción de priorizar al margen del Perfil por consenso ciudadano (siguiente fase,
sin implementar). Adicciones no entra para Atarfe: el Perfil no la recomienda.

**Cambios.** `processMilestones` en el expediente (se guarda con él en Firebase);
`ProcessPanel` registra y elimina hitos con permiso de escritura;
`buildProcessPresentation` arma la presentación solo con lo que ya está en el
expediente: hitos, fecha de validación del Perfil, resultados del Perfil vigente
(epidemiología, comparación con provincia y Andalucía, mujeres y hombres,
secciones censales), agregados del IBSE y conclusiones y recomendaciones elegidas
(primera frase y nombre, literales). Los colores distinguen series, nunca valoran.
Suite: 2990 pruebas; lint sin avisos.

**Comprobado con datos sintéticos** construidos con valores de Atarfe (14
diapositivas renderizadas a 1600×900). No comprobado aún con el expediente real
publicado.

**Ampliación del mismo día: franja joven del Monitor.** Decisión del responsable:
analizar el Monitor como muestra, con SAM, y estudiar con detalle a los jóvenes.
Hecho observado: el Monitor no es censo de los jóvenes de Atarfe; respuestas
válidas frente a la población con tarjeta sanitaria del CAP Atarfe (MTI-BDU,
31/12/2025): 13 años, 3 de 245; 14, 55 de 226; 15, 87 de 247; 16, 49 de 262;
17, 40 de 262. La presentación añade la tripirámide SAM revelada por pasos
(padrón, afijación ideal, muestra y foco en las bandas jóvenes), la cobertura por
edad simple con el tamaño de referencia de Cochran y el margen conseguido, el IBSE
total por edad y sexo con intervalo del 95 % (corrección por población finita,
desde 10 respuestas) y los cuatro factores de la franja frente a las edades
mayores. Las respuestas individuales se leen del CSV original solo en memoria.
Los intervalos suponen selección aleatoria, que el Monitor no tuvo, y así se
declara en cada diapositiva. Suite: 2993 pruebas.

---

## 2026-11-24 (noche) · Priorización de Atarfe: bloqueo falso y aviso de evidencia

Pages servía `ec75204` al empezar; sirve el mismo hasta fusionar esta rama.

**Hechos observados** (expediente real de Atarfe en Firestore `compas-98dd7`,
leído en el navegador). La revisión 0.10.0 es vigente y está validada (Blas
Hermoso, 24/11/2026, 18:43 UTC), con C6, C7 y C11 descartadas y R1 a R8
elegidas. En Plan de Acción → «Participación y prioridades», la selección del
Grupo Motor recibe exactamente R1 a R8. En la pestaña Priorización,
«Candidaturas técnicas» mostraba «Base documental insuficiente»: el bloqueo
dependía del motor antiguo de interpretación (26 evidencias, pero su única
oportunidad era «ampliar la base»), no del Perfil vigente, contra I-LHPM-23.
El Perfil conservaba la versión de evidencia del 10/11, y la recarga de
Localiza Salud del 24/11 la cambió antes de validar, así que el panel habría
avisado de un Perfil desactualizado.

**Cambios.** El bloqueo solo se aplica cuando no hay Perfil externo vigente.
Un Perfil validado después del último cambio de evidencia no se considera
desactualizado (`externalProfileIsStale`), y al validar una revisión queda
ligada a la evidencia de ese momento. Suite: 2984 pruebas; lint sin avisos.

**Contexto institucional** (Aula de Salud Comunitaria, leída el 24/11). El Grupo
Motor se constituye en el taller de impulso, antes del Perfil; la sesión del
Grupo Motor prioriza y elige líneas, objetivos e indicadores en una misma
reunión. La de Atarfe es el 26/11/2026. COMPÁS no registra el taller de impulso
ni la constitución del Grupo Motor: pendiente para la hoja de ruta, a decidir
por el responsable.

---

## 2026-11-24 (tarde) · Elección explícita, archivo, trazabilidad Perfil–Plan y Actualizador

Master de partida: `0bccef5`.

- **#231 (fusionada).** Junto al Perfil vigente se muestran las propuestas pendientes de
  elegir. Solo las conclusiones y recomendaciones elegidas expresamente alimentan la
  planificación (`chosenProposals`); antes bastaba con no estar descartadas.
- **#232 (fusionada).** El Archivo permite eliminar una versión intermedia y reenlaza las
  sucesoras, abre la carga de Localiza Salud, gestiona revisiones del Perfil y retira
  copias derivadas. La estadística territorial deja de borrarse desde el Archivo
  (CONTRACT-TERRITORIAL-STATISTICS 1.3.1).
- **#233 (fusionada).** El Plan resultante vincula recomendación elegida, prioridad
  adoptada, objetivo, indicador y línea de base tomada de la revisión vigente.
- **Actualizador (rama `fix/actualizador-claridad`).** El error de lectura del paquete ya
  no queda oculto tras «Elige el archivo del paquete de texto»; el cargador se ve siempre
  y, al cargar un paquete, marca el texto y los campos derivados; se avisa si también
  están marcados cambios de datos; tras crear las revisiones se recuerda que no son las
  vigentes. Suite: 2979 pruebas, 2 omitidas. Lint sin avisos.
- **Hoja de ruta acordada el 24/11/2026.** Se avanza fase a fase; cada fase se cierra
  cuando el responsable certifica que está superada.
  1. Fusionar la PR del Actualizador (`fix/actualizador-claridad`).
  2. Elegir las propuestas y validar los cuatro Perfiles (acto del responsable técnico;
     COMPÁS no lo hace en su nombre).
  3. Limpieza en GitHub: cerrar la PR #222 (obsoleta) y borrar las ramas fusionadas.
  4. Cargador de Localiza Salud con CSV o XLSX, versiones y comparación de fichas, sin
     borrar el listado anterior.
  5. Retirar o aislar el generador antiguo de Perfiles de COMPÁS (`PSLCArtifactViewer`,
     respaldo de `compileInitialLocalHealthPlan`, `psl-c-export`), conservando la consulta
     de los Perfiles antiguos como documentos históricos.
  6. Implementar `CONTRACT-EVALUATION.md` (v1.0): indicadores con línea de base del Perfil,
     seguimiento y informe de evaluación.
  7. Erratas y deudas menores: «9290» en Atarfe, referencias sin citar de Loja, orden de
     referencias y anexos de Alfacar, borrado y movimiento de párrafos en el Actualizador,
     portada del PDF del Perfil, comparador del paro de larga duración en Zagra, registro de
     marcos sin PESMA-A, línea de Bienestar emocional 0.2 «en construcción», copias
     municipales de marcos en el archivo de Alfacar, paquetes de texto guardados con su
     revisión.
  8. Plataforma: agendas anuales e implantación; estudios complementarios lanzados desde
     las recomendaciones «Conocer»; ámbitos supramunicipales (mancomunidades y distritos
     municipales); roles y circuitos institucionales con auditoría; publicación del Perfil y
     del Plan validados; ayuda en contexto por fase.
- **Estado de los expedientes (hechos).** Vigentes: Zagra 0.6.0, Alfacar 0.10.0, Atarfe
  0.10.0, Loja 0.7.0. Ninguna validada; ninguna propuesta elegida, de modo que la
  planificación no recibe todavía conclusiones ni recomendaciones de ningún Perfil.

---

## 2026-11-24 · Revisiones de los cuatro Perfiles y archivo ordenado por fecha

Master: `1e32c20`.

- **Revisiones creadas con el Actualizador (hecho, confirmado por Firebase).**
  Zagra 0.5.0, Alfacar 0.10.0, Atarfe 0.9.0 y Loja 0.7.0, con paquetes de texto
  conformes a la v3.0.1. Todas en revisión y con el menú de elección sin
  resolver. Los paquetes se aplicaron desde el navegador; no están en el
  repositorio.
- **Pendiente en Zagra (decisión del responsable).** La 0.5.0 fecha en 2025 el
  23,5 % de 65 o más años de la lectura de conjunto, pero la cifra está enlazada
  al Atlas de renta de 2024 (`adrh-pob-65`, también 23,5). Hay preparada una
  revisión que restituye «en 2024»; no se ha creado.
- **Pendiente en Atarfe.** La cita [13] (validación de 17 recursos de Localiza,
  5/11/2026) no tiene documento en el expediente; la referencia lo dice así. El
  documento «Activos Localiza Salud Atarfe» (19/10/2026) tiene 16 filas y 15
  registros; el listado actual de Localiza tiene 20.
- **Archivo del expediente (rama `feat/archivo-por-fecha`).** Los documentos de
  cada sección se ordenan del más reciente al más antiguo y muestran su fecha:
  la declarada o, si no la hay, la que figura en el título, rotulada «según el
  título». Ningún documento de los cuatro expedientes tenía fecha declarada; el
  archivo permite declararla. Suite: 2975 pruebas, 2 omitidas. Lint sin avisos.

## 2026-11-24 · Lectura completa de los cuatro Perfiles vigentes

Master: `6aa5160`.

- **Encargo del responsable.** Paso 2 de la secuencia: leer completos y cotejar
  los Perfiles vigentes de Alfacar, Atarfe, Loja y Zagra.
- **Fuente.** Documento completo de cada revisión vigente en la web publicada,
  con la sesión del responsable (Firebase `compas-98dd7`). Sin cotejo con los
  PDF: las revisiones vigentes no tienen PDF propio.
- **Resultado.** `docs/audits/COTEJO-PERFILES-2026-11-24.md`: lo que cumplen, lo
  que falta frente a la v3.0.1 en los cuatro, lo propio de cada uno, tres
  decisiones del responsable y lo que debe resolver cada paquete de texto.
- **Correcciones de COMPÁS halladas en la lectura.**
  - El lector repetía el cuerpo de R1 como introducción del apartado de
    recomendaciones. Corregido en `ProfileReader`.
  - El Actualizador no reconocía «Anexos» ni «A. …» como fin del apartado 7 y
    dejaba su nota detrás de los anexos (Atarfe, Loja, Zagra). Corregido en
    `appendAuthorship`; las notas ya escritas se recolocan con el paquete.
- **Decisiones del responsable (24/11).** Zagra trabaja con el Informe de 2017
  hasta nueva orden; las notas del Actualizador salen del texto y pasan al
  historial de la revisión (`revisionLog`, contrato del Actualizador 1.3.0, con la
  nota antigua trasladada en la siguiente revisión); en Alfacar existe la
  priorización del Grupo Motor de 1/10/2026 y debe constar en el punto de partida.
  Detalle en el §6 del informe.
- **Verificación.** Lint: 0. Suite: 2967 pasan, 2 omitidas.

## 2026-11-24 · Menú de elección del equipo técnico

Master: `91006d2`.

- **Encargo del responsable.** Secuencia aceptada: (1) menú de elección,
  (2) lectura completa y cotejo de los cuatro Perfiles, (3) paquetes de texto
  conformes a la v3.0.1 aplicados con el Actualizador, (4) elección y validación.
  Esta entrada cubre el paso 1.
- **Hecho de partida.** El §7.4 del contrato de custodia impide validar una
  revisión con propuestas sin resolver, y el menú no existía: ningún Perfil podía
  validarse conforme a la doctrina.
- **Cambio.**
  - Modelo: `choices` en cada revisión (propuesta, decisión, cuenta, fecha y,
    en el descarte, motivo opcional). La biblioteca rechaza elecciones mal
    formadas o repetidas.
  - `profileChoices.ts`: propuestas de la revisión (C y R del texto; si el texto
    no las estructura, las identificadas del paquete), registro de decisiones,
    pendientes y descartadas.
  - Pestaña «Elección del equipo técnico», con recuento de resueltas. Las
    decisiones se preparan y se guardan juntas en Firebase; se cierran al validar
    o archivar.
  - La validación queda bloqueada mientras haya propuestas pendientes y lo dice.
  - Lo descartado se rotula, sin suprimir texto, en el Perfil, en la lectura del
    documento, en la impresión y en la exportación a Word.
  - Una revisión nueva (carga, edición o Actualizador) no hereda elecciones; un
    archivo cargado no puede traerlas.
  - La planificación (`selectExternalProfile`) no recibe las conclusiones ni las
    recomendaciones descartadas.
  - Contrato de custodia 1.1: §7.6 y nota de implementación; el menú sale de
    pendientes.
- **Decisión pendiente del responsable.** El §8.4 dice que la vigente alimenta
  los pasos posteriores «con sus propuestas elegidas». Hoy pasan las elegidas y
  las aún sin resolver; solo se excluyen las descartadas. Excluir también las
  pendientes dejaría sin candidaturas técnicas a los cuatro Perfiles vigentes
  mientras no se elija, en tensión con el §8.3 (criterio de calidad, no candado).
- **Verificación.** Lint: 0. Compilación correcta. Suite: 2965 pasan, 2
  omitidas (12 pruebas nuevas). Pantalla recorrida en Chrome sin interfaz con
  una página de prueba temporal y un Perfil ficticio: elegir, descartar con
  motivo, guardar, validación bloqueada con su aviso y rótulo en el Perfil.
  Sin expedientes reales ni Firebase.

## 2026-11-23 · Avisos de Localiza y del Actualizador; referencias a contratos retirados

Master: `58e7781` (tras la PR #225).

- **Encargo del responsable.** Corregir los hallazgos de la revisión de las PR
  del día y poner al día las referencias a contratos retirados.
- **Hechos observados y cambios.**
  - Al cargar un Localiza nuevo, el aviso solo contaba los listados no
    archivados, pero se eliminaban también los archivados que no son de ciclo
    histórico. El aviso usa ahora la misma regla que la eliminación
    (`currentPredecessors`). Prueba nueva en `tests/current-sources.test.ts`.
  - El Actualizador de perfiles no marcaba su guardado como operación en curso,
    así que el autoguardado podía lanzar detrás una copia anterior que Firebase
    rechaza con un aviso de error. Ahora la marca mientras aplica.
  - 28 citas de contratos del Perfil pasados a histórico en 17 contratos
    vigentes. Las que remiten a contenido integrado apuntan a su destino
    (`CONTRACT-PROFILE-PRODUCTION-AND-CUSTODY`, guía de escritura); las demás se
    marcan como históricas con remisión a `CONTRACT-LOCAL-HEALTH-PROFILE-METHODOLOGY`.
    Cuatro comentarios de código con rutas que ya no existían, corregidos.
- **Sin tocar.** El ejemplo de manifiesto de `CONTRACT-LOCAL-HEALTH-PLAN-COMPILER`
  §11 y su comentario en `CompilationManifest.ts` siguen nombrando los contratos
  antiguos: es la especificación de una salida, no una remisión.
- **Decisión pendiente del responsable.**
  - `CONTRACT-LOCAL-HEALTH-PLAN-COMPILER` y `CONTRACT-LOCAL-HEALTH-PLAN-DOCUMENT`
    exigen un PSL aprobado y un PSL-C (gates G-PLS-1 y G-PLS-2), objetos de la
    doctrina retirada. Marcar la cita no resuelve esa dependencia: hay que decidir
    de qué Perfil parte el Plan Local de Salud con la v3.0.0.
  - Retirada del generador interno del Perfil (unas 4.650 líneas en
    `src/application/health-profile/`). No se ha hecho. Hecho observado
    (24/11/2026, rastreo de importaciones símbolo a símbolo desde `index.html`):
    la aplicación sí lo alcanza, por tres caminos. (1) `ExternalProfileDashboard`
    muestra con `PSLCArtifactViewer` los «Perfiles anteriores de COMPÁS · legado
    conservado». (2) `compileInitialLocalHealthPlan` usa el Perfil generado si no
    hay Perfil externo, y toma las temáticas priorizadas del objeto PSL antiguo.
    (3) El modelo de documento y la exportación DOCX y PDF de `psl-c-export`
    sirven también al Perfil externo vigente. Retirarlo exige decidir antes qué
    pasa con el legado y de qué Perfil parte el Plan.
- **Alcance (v3.0.1, 24/11/2026).** Decisión del responsable: «el perfil se
  genera fuera, pero se actualiza dentro». El Alcance del contrato metodológico
  nombra el Actualizador de perfiles como única excepción regulada a la regla de
  que COMPÁS no reescribe el Perfil.
- **Verificación.** Lint: 0. Compilación correcta. Suite: 2953 pasan, 2 omitidas (una prueba nueva).

## 2026-11-23 · Retirada de archivos sin uso

Master: `c04625b`.

- **Encargo del responsable.** «borra lo innecesario».
- **Método.** Se recorren las importaciones desde las páginas de entrada
  (`index.html`, `verificar-perfiles.html`), las pruebas, los scripts y las
  configuraciones. Cada archivo de `src/` que no alcanza ninguna se busca por
  nombre en todo el repositorio antes de retirarlo.
- **Retirados (6).**
  - `src/config/samWeights.js`: coeficientes de ponderación sin procedencia
    acreditada y sin uso (ver `docs/methodology/IBSE-ATARFE-PONDERACION-2026-10-23.md`).
  - `src/domain/methodology/adapters/EASSavAdapter.ts` y
    `EASHouseholdDomainModel.ts`: andamiaje de septiembre que devolvía textos fijos.
  - `src/domain/agenda/index.ts` y `src/domain/statements/index.ts`: índices de
    reexportación que nadie importa; los módulos se importan directamente.
  - `tests/fixtures/external-profile.tsx`: página de comprobación que ninguna
    página carga.
- **Se conservan.** `src/contracts/workspace/` e
  `InMemoryWorkspacePersistence` tampoco se usan, pero los describe el §9 de
  `CONTRACT-PERSISTENCE.md`: retirarlos exige revisar ese contrato y queda como
  decisión del responsable. `src/types/mammoth.d.ts` declara tipos y lo usa el
  compilador.
- **Dependencias.** Todas las de `package.json` están en uso.
- **Ramas.** Las ramas fusionadas `archivo/expediente`, `docs/readme-lint` y
  `fix/lint-a-cero` no se han podido borrar desde la sesión (el proxy de GitHub
  rechaza la escritura de referencias); quedan para borrar a mano.
- **Verificación.** Lint: 0. Compilación correcta. Suite: 2952 pasan, 2 omitidas.

## 2026-11-23 · Lint sin errores ni avisos

Pages al empezar: no verificado (`version.json` no responde desde la sesión). Master: `f4c93a5`.

- **Encargo del responsable.** Dejar el lint a cero en una rama con su PR.
- **Hechos observados.** `npm run lint` daba 24 problemas (21 errores y 3 avisos);
  el README decía 23 y CLAUDE.md, 21.
- **Cambios sin efecto en el comportamiento.**
  - Importaciones y variables sin uso retiradas en cinco pruebas; `const` en el
    reparto de Hamilton de SAM; tipo explícito en lugar de `any` en la prueba del
    PLIZD de Fuente Vaqueros.
  - `eslint.config.js`: `no-unused-vars` admite argumentos con prefijo `_` y la
    desestructuración con resto, convenciones que el código ya usaba.
  - `classifyPersistenceMessage` y `persistenceSummary` pasan a
    `workspacePersistenceSignals.ts`; `ASSET_CRITERIA` deja de exportarse (no lo
    usaba ningún otro archivo).
  - El error del guardado del Perfil conserva la causa original (`cause`); el
    mensaje no cambia.
- **Desactivaciones justificadas (10).** Los avisos de hooks de React en `App.tsx`,
  `ExternalProfileDashboard.tsx` y `DocumentAccess.tsx` no se corrigen añadiendo
  dependencias: con `workspace` entero se releerían Firebase e IndexedDB en cada
  edición. Cada desactivación lleva su motivo en la línea anterior, como ya hacía
  `DocumentAccess.tsx`. `tests/fixtures/external-profile.tsx` es una página de
  comprobación manual que no exporta nada; ningún HTML del repositorio la carga
  (inferencia: está sin uso).
- **Verificación.** Lint: 0 problemas. Compilación correcta. Suite: 2952 pasan,
  2 omitidas. Datos: solo la suite; sin expedientes reales.
- **Pendiente.** La rama `docs/readme-lint` queda superada por esta PR.
  Reescribir esos efectos sin desactivaciones exige un cambio de diseño de la
  recuperación desde Firebase; no se ha hecho.

## 2026-11-23 · Archivo del expediente

Pages al empezar: `acf6cb9`.

- **Hechos observados en Firestore (`compas-98dd7`).** De 87 documentos en los siete
  expedientes, 6 tienen el original guardado. Localiza Salud se carga pegando el texto
  y nunca tiene archivo. Las descargas de estadística territorial se acumulaban sin
  poder borrarse (Alfacar 4, Loja 3, Atarfe 2, Zagra 2, Churriana, Fuente Vaqueros
  y Láchar 1).
- **Hechos observados en el código.** Las acciones sobre un documento (descargar,
  adjuntar, nueva versión, archivar, eliminar) estaban dentro de la ficha, en un
  apartado plegado; la carga, en «Otras herramientas del diagnóstico».
- **Relación con el Perfil (código).** El Perfil es un registro aparte con sus propios
  archivos y no enlaza con documentos del expediente. Eliminar o sustituir un
  documento con evidencias cambia la fecha de las evidencias y marca un Perfil
  validado como «Validación desactualizada»; su texto no cambia. Adjuntar un archivo
  a una ficha no toca las evidencias. El actualizador del Perfil usa solo la descarga
  estadística más reciente.
- **Decisión del responsable.** «prepárala»: una sola pantalla con todo lo cargado y
  copia única para la estadística territorial.
- **Cambios.** «Archivo del expediente» sustituye al «Gestor documental»: documentos
  por función, con Ver, Descargar, Abrir fuente, Adjuntar archivo, Nueva versión,
  Eliminar o Archivar en cada fila; descargas estadísticas con Descargar CSV y
  Eliminar; Perfiles con sus archivos. La carga universal se abre desde la propia
  pantalla. El aviso de eliminar y de nueva versión dice cuántas evidencias se
  retiran y si un Perfil validado quedará marcado. Adjuntar admite PDF, DOCX, CSV,
  hojas de cálculo, texto, JSON y ZIP. CONTRACT-TERRITORIAL-STATISTICS 1.3.0 (§9,
  I-TS-9). Portadas de sección: los logos pasan a una segunda fila antes de
  montarse sobre el título (comprobado en la web publicada con la regla inyectada:
  a 1000 × 1100 los logos invadían «Diagnóstico territorial»; con la regla, sin
  solape a 1000, 1536 y 1920 px de ancho, en Diagnóstico y Perfil).
- **Pendiente.** Adjuntar los archivos de los 81 documentos sin original (el
  responsable tiene la documentación). Límite: 40 MB por expediente, sumando los
  archivos del Perfil; Loja puede no caber entera.

## 2026-11-23 · Reforma de los contratos del Perfil y contrato de evaluación

Pages al empezar: `e410372`.

- **Decisiones del responsable (2026-11-23).** Reforma «tal cual»: cuatro
  documentos en lugar de doce, conclusiones en prosa con trazabilidad en el
  anexo y clasificación única por los tipos del Art. 8 y los grados del
  Art. 8 bis. El menú de conclusiones y recomendaciones lo ofrece COMPÁS sobre
  el Perfil cargado. Localiza Salud, fuente exclusiva. Evaluación: cinco
  estados, un dato de implantación por objetivo, impacto solo en la final,
  recomendaciones como menú.
- **Cambio.**
  - Contrato metodológico 3.0.0: alcance «lo redacte quien lo redacte»;
    papeles (quien redacta propone, el equipo técnico elige, COMPÁS conserva,
    muestra y comprueba); Art. 16 y 16 ter reescritos; fuera los artículos del
    generador (Art. 8 ter regla 3, disposición transitoria del 16 quater);
    regla nueva del Perfil vigente (I-LHPM-23) y clasificación única
    (I-LHPM-24); seis páginas en I-LHPM-10; H-LHPM-1 y H-LHPM-6 cerradas; ESA
    2030 y PESMAA en los marcos; sin «NG»; registro ordenado.
  - Nuevo `CONTRACT-PROFILE-PRODUCTION-AND-CUSTODY` 1.0, vigente: integra el
    contrato externo, la guía de entrega, EXTERNAL-PROFILE y el criterio
    «Perfil validado».
  - Nueva `docs/guides/GUIA-ESCRITURA-PERFIL.md`: §0 del contrato de escritura,
    sin los campos fijos del antiguo §0.4, y bibliografía del marco
    científico. Siete referencias se completaron sin cotejo con el original y
    así se declara.
  - Diez documentos a `docs/historico/contratos-perfil/`. Índice, matriz de
    fuentes (Localiza exclusiva, v1.3) y `CLAUDE.md` al día.
  - Nuevo `CONTRACT-EVALUATION` 1.0, doctrina vigente.
- **Comprobación estructural de los cuatro Perfiles vigentes** contra la
  v3.0.0, leída de Firestore: [PSL-V3-CONFORMIDAD-2026-11-23](PSL-V3-CONFORMIDAD-2026-11-23.md).
  Cumplen estructura, páginas, lectura de conjunto y frontera con las agendas;
  no declaran el grado de sustento de las recomendaciones «Abordar», no
  tienen tabla de trazabilidad y rotulan distinto tres apartados. No es una
  lectura completa.
- **Pendiente.** Implementar el menú de elección sobre el Perfil cargado y la
  evaluación; lectura completa y cotejo de los cuatro Perfiles.
- **Verificación.** Suite, ya con las PR #219 y #220: 2948 pasan, 2 omitidas.

## 2026-11-23 · Guardados en Firebase en serie (PR #219)

- **Hecho observado.** Al limpiar Atarfe, el guardado de la limpieza chocó con
  el autoguardado que sigue a la recuperación del expediente: los dos partían
  de la misma revisión.
- **Cambio.** Los guardados remotos van en cola (`serialQueue.ts`); cada uno
  lee la revisión que confirmó el anterior. Prueba nueva:
  `tests/serial-queue.test.ts`.

## 2026-11-23 · Retirada de los seeds públicos

Pages al empezar: `e410372`.

- **Decisión del responsable (2026-11-23):** retirar las semillas públicas.
  Motivo: los expedientes de Firebase contienen hoy textos completos, imágenes
  incrustadas y algún dato de contacto personal, y GitHub Pages los publicaría
  en abierto. Firebase queda como única fuente.
- **Cambio.**
  - `public/seeds/` pasa a `fixtures/seeds/` (fuera del despliegue), solo como
    fixtures de prueba. Se retiran las copias incluidas en el código de Loja y
    Fuente Vaqueros.
  - Se retira el mecanismo de hidratación y migración desde seeds
    (`src/infrastructure/seeds`, `pendingSeedId`, `pendingMigration` y las
    funciones de migración de `appWorkspaceHydration.ts`). La carga queda así:
    copia local del navegador o placeholder vacío, y después Firebase.
  - Se retira la «consulta de recuperación» del IBSE de Atarfe, que leía el seed.
  - Pruebas: se retiran las del mecanismo y la prueba de humo de hidratación de
    Fuente Vaqueros (también del flujo `plan-document.yml`); una prueba nueva
    cubre la carga local. Las pruebas de humo que leían seeds leen las fixtures.
- **Verificación.** Suite: 2947 pasan, 2 omitidas; build correcto, sin
  `seeds/` en `dist`; lint baja a 21 errores y 3 avisos.
- **Inferencia.** Un navegador sin copia local y sin sesión abre el expediente
  vacío; con sesión, lo recupera de Firebase. No verificado en el navegador.

## 2026-11-23 · Granada-Zaidín eliminado de Firebase; reglas desplegadas comprobadas

Pages: `5765e6a`.

- **Decisión del responsable (2026-11-23):** «Granada-Zaidín lo vamos a
  eliminar completamente».
- **Hecho.** En Firestore se han eliminado el expediente (manifiesto y
  fragmentos), el registro del ámbito `relas_scopes/granada-zaidin` con sus
  colecciones anidadas (`reviews`, `workspace_versions`), la pertenencia y la
  cuenta de acceso de coordinación asociadas solo a ese ámbito. Queda la
  lápida `compas_deleted_scopes/granada-zaidin`, que impide que un navegador
  con una copia local lo vuelva a subir. La copia previa del expediente está en
  `compas-copia-firebase-20261123` (panel de navegador de la aplicación de
  escritorio). Comprobado después: el ámbito responde 404 y no figura en
  `relas_scopes`.
- **Reglas de Firestore.** Las desplegadas (versión del 20/11/2026) coinciden
  línea a línea con `firebase/firestore.rules`.
- **Decisión del responsable (2026-11-23):** la plantilla del Plan de Acción
  «no es solo del Zaidín, aunque se creara originalmente para ella, hay que
  conservar como estructural, para todos los expedientes».
- **Cambio en el código.**
  - `ZAIDIN_AGING_PROPOSAL` pasa a `AGING_FOUR_BLOCKS_BASE`, «Plantilla
    estructural de envejecimiento saludable en cuatro bloques», redactada para
    «el territorio». La plantilla común y la de Zagra salen de ella con los
    mismos textos que antes (comprobado campo a campo); solo cambian sus
    rótulos de procedencia. Los catálogos de envejecimiento y adicciones se
    rotulan «Catálogo estructural de COMPÁS».
  - Se retiran el comportamiento exclusivo de la redacción final del Zaidín en
    la preparación del Plan, la lectura de unidades geográficas del Zaidín en
    los informes, el contexto BADEA del distrito y las menciones en
    comentarios, scripts, fixtures y pruebas.
  - Las copias del navegador ya no incluyen el expediente de Granada-Zaidín ni
    el borrador de la antigua demostración de coordinación; si llegan en una
    copia anterior, se ignoran.
  - Se conservan como guarda `RETIRED_MUNICIPALITY_IDS` y su prueba, y el texto
    literal del Perfil de Loja que menciona el Centro de Salud Zaidín-Sur.
  - El flujo `plan-document.yml` citaba una prueba inexistente
    (`zaidin-final-replacement.test.ts`); se quita de la lista.
- **Verificación.** Suite: 2978 pasan, 2 omitidas; build correcto; lint sin
  cambios. La prueba de humo de recuperación del navegador
  (`browser-recovery.smoke.mjs`) se ha ajustado y no se ha ejecutado aquí.

## 2026-11-23 · Limpieza de los expedientes de Firebase: una versión vigente por fuente

Pages al empezar y al terminar: `2b0fb2a`.

- **Autorización del responsable (2026-11-23):** «fusiona y limpia».
- **Copia previa.** Los ocho expedientes, tal como estaban en Firestore, se
  guardaron en el perfil del panel de navegador de la aplicación de escritorio
  (IndexedDB `compas-copia-firebase-20261123`, comprobada por longitud) y se
  descargaron como `compas-firebase-copia-20261123-antes-limpieza.json`. La
  descarga no se ha podido comprobar en disco.
- **Aplicado con «Dejar solo la última versión»**, en la aplicación publicada:
  - Atarfe: se eliminan el diccionario IBSE y la copia anterior de las
    respuestas 0–100, y los dos historiales de sustitución. Quedan un informe,
    un Localiza Salud y un IBSE (el original vinculado, 21 evidencias).
  - Alfacar: se elimina el informe del 5/10 y la copia anterior del informe.
    Quedan un informe, un Localiza Salud y una priorización.
  - Loja: se eliminan el Localiza Salud del 18/10 y la primera «Serie
    comparada entre ciclos»; las evidencias pasan de 61 a 33 al desaparecer las
    28 repetidas. Quedan un informe, un Localiza Salud y una serie.
- **Comprobación posterior en Firestore:** los tres expedientes superan la
  integridad y tienen una sola versión vigente de cada fuente; el informe
  vinculado existe en los tres.
- **No aplicado.** Granada-Zaidín está retirado de la aplicación
  (`RETIRED_MUNICIPALITY_IDS`) y no puede abrirse para limpiarlo; en Firestore
  conserva la conversión Word del informe junto al PDF vinculado y una copia
  «anterior». Pendiente de decisión: conservarlo como archivo o eliminarlo.
- **Fallo observado.** El primer intento en Atarfe acabó en «Firebase contiene
  una revisión diferente»: el autoguardado posterior a la recuperación del
  expediente estaba en curso cuando se lanzó el guardado de la limpieza, y el
  segundo guardado partía de la revisión anterior. No se perdió nada (Firebase
  conservaba el expediente íntegro). Se repitió tras recargar y esperar a que
  terminara el autoguardado. Pendiente: serializar los guardados remotos.

## 2026-11-23 · Lectura de Firestore y casos que la regla de fuente vigente no cubría

Pages al empezar: `312b627`.

- **Acceso.** Lectura de `relas_scopes/*/workspace/current` y de sus fragmentos
  desde el panel de navegador de la aplicación de escritorio, con la sesión de
  COMPÁS del responsable. La red de la sesión en la nube sigue sin llegar a
  Firestore. Solo lectura; los ocho expedientes superan la comprobación de
  integridad (número de fragmentos y longitud).
- **Hechos observados en Firestore (expediente real).**
  - Alfacar: dos «INFORME SALUD ALFACAR 2026». El de 5/10 tiene tipo `other`
    con la etiqueta `health-report` y la regla no lo reconocía como informe.
    Una copia «anterior» del informe remite a un documento que ya no existe.
  - Atarfe: tres exports IBSE; dos marcados `ibse-history` (el diccionario y
    una copia previa de las respuestas 0–100) y dos entradas de historial.
  - Granada-Zaidín: la «Conversión histórica del informe — Word estilo Atarfe»
    (tipo `other`, sin ciclo declarado) convive con el PDF original de abril
    de 2023, que es el informe vinculado.
  - Loja: dos «Series comparadas entre ciclos. Loja, 2003-2026», la segunda
    «versión corregida», cada una con 28 evidencias: la serie entra dos veces
    en el diagnóstico. Dos Localiza Salud (18/10 y 6/11) y 162 evidencias de
    activos archivadas.
  - Churriana, Fuente Vaqueros, Láchar y Zagra: una sola versión vigente de
    cada fuente; los documentos antiguos de Fuente Vaqueros y Zagra (PSL 2018)
    están declarados de ciclo histórico.
- **Cambio.** La fuente «Informe de salud» incluye los documentos con la
  etiqueta `health-report` aunque su tipo sea otro; nueva fuente «Series
  comparadas entre ciclos»; las copias «anteriores» del informe que no remiten
  a un documento histórico se eliminan.
- **No verificado.** Las reglas de Firestore desplegadas: el token de la sesión
  de COMPÁS no permite leerlas.

## 2026-11-23 · Una sola versión vigente de cada fuente del proceso actual

Pages al empezar: `0965d88`.

- **Decisión del responsable (2026-11-23).** «Solo debe haber un ejemplar de
  cada cosa, el último»: un informe de salud, un estudio complementario (en
  Atarfe, el IBSE de respuestas normalizadas), una priorización, un Localiza
  Salud. Lo histórico de otro ciclo, distinto, se conserva.
- **Cambio.**
  - `currentSources.ts`: identifica cada fuente canónica, elimina los
    ejemplares anteriores del proceso actual con sus originales, derivados,
    evidencias, validaciones de activos, conciliaciones e historiales, y
    respeta los documentos declarados de ciclo histórico.
  - Informe de Salud, estudios complementarios (también IBSE), Localiza Salud y
    priorización temática sustituyen y eliminan al cargar. Se retira el
    archivado y los historiales de sustitución que se añadieron en la #213 y
    los que ya existían para el IBSE y los informes.
  - Panel «Versiones vigentes de las fuentes» al pie de cada página: muestra
    qué se conserva y qué se eliminaría en el expediente abierto, y lo aplica
    con confirmación. Solo se activa con el expediente recuperado de Firebase.
  - `CONTRACT-REPOSITORY` §4 y «Sustituir» reescritos con la regla.
- **Comprobado (hechos).** Suite completa: 2977 pruebas correctas, 2 omitidas
  (3 nuevas para la regla; 2 de la #213 reescritas). Compilación correcta. Lint
  sin cambios.
- **No comprobado.** La depuración sobre los expedientes reales de Firestore:
  la aplica el responsable desde el panel, expediente por expediente, después de
  descargar una copia.

---

## 2026-11-23 · Integridad de la custodia documental y del Actualizador del Perfil (PR #209 consolidada)

Pages al empezar: `b8b3149`.

- **Decisión del responsable (2026-11-23).** Consolidar en esta sesión el trabajo
  de la PR #209, preparado con Codex en otro equipo, y no continuarlo allí.
- **Cambio (procedente de la #209, commits `24a5439` y `99d22b9`).**
  - Guardado en Firebase con control de revisión: antes de escribir se
    comprueba que el manifiesto remoto es el que se leyó (`snapshotId`); si
    otro equipo lo cambió, no se guarda y se pide conciliar.
  - Historial de estudios complementarios e informes anteriores: al sustituir
    uno, el anterior se conserva con sus documentos y evidencias.
  - La normalización de documentos repetidos ya no elimina revisiones
    encadenadas ni el informe vinculado.
  - Localiza: una ficha idéntica en dos cargas conserva ambas procedencias.
  - Actualizador del Perfil: marcas de revisión sustituibles por su causa,
    sin cruces de escala y con el último valor publicado ante secreto
    estadístico.
- **Integración.** Se incorporan los cambios de master del 23/11 sin
  conflictos.
- **Comprobado (hechos).** Compilación correcta. Suite completa: 2973 pruebas
  correctas, 2 omitidas. Lint: 23 errores y 3 avisos (sin cambios).
- **No comprobado.** Comportamiento con expedientes reales de Firestore y con
  dos equipos guardando a la vez.
- **Cierre.** La PR #209 se cierra como sustituida por esta. Las PR #169 y #161
  se cierran por desfase con master; la comparación del archivo con Firebase
  (#161) se retomará en la auditoría de Firestore.

---

## 2026-11-23 · IBSE de Atarfe en escala 0–100, referencias EAS y evaluación

Pages al empezar: `c0cb1d8`.

- **Decisión del responsable (2026-11-23).** Los microdatos se quedan en el
  repositorio. El fichero IBSE válido es el normalizado sobre 100; pide
  comprobarlo. Pide reconectar la evaluación y las referencias EAS.
- **IBSE, hechos observados.** `fixtures/ibse-atarfe.csv` (desde `887d459`,
  09/11/2026) tiene 910 registros con edad y sexo; 898 completos y 811 con
  los ocho ítems válidos. Recalculado desde los ítems con la escala común
  0–100 del parser: índice 62,2; Vínculo 72,4; Situación 60,3; Control 51,1;
  Persona 65,0. Coincide con el expediente inicial de Atarfe
  (`public/seeds`) y con las pruebas. La media del total de REDCap (63,2)
  mezcla escalas y no es válida. Un registro trae el año de nacimiento (1993)
  como edad; el parser lo convierte. 162 de los 910 registros declaran menos de 16 años.
- **IBSE, inconsistencia corregida.** Los dos documentos metodológicos del IBSE
  de Atarfe (23/10 y 20/11) daban 63,2 y afirmaban que el fixture no tenía
  edad ni sexo, o que esos microdatos estaban fuera de GitHub. Se les añade una
  nota que lo corrige y conserva el texto como historial.
- **No comprobado.** El estudio IBSE del expediente real de Atarfe en
  Firestore.
- **Referencias EAS, hechos.** Ya llegan a la aplicación: los valores de
  Andalucía por `andalusiaReferenceContract` y los de Granada y Andalucía de la
  EAS 2023 por `eas2023References`, en Estudios complementarios y en el Perfil.
  `EASComparativeReferences` es la calculadora que comprueba esos valores
  contra los microdatos en las pruebas; no hay nada que reconectar. Se corrige
  su cautela, que citaba Granada-Zaidín.
- **Evaluación, hechos.** La vista Evaluación es un marcador. Lo conservado no
  sirve para reconectarla sin contradecir decisiones vigentes:
  `AgendaResultSummary` se quitó de Evaluación por decisión del responsable
  (20/10/2026, commit `c623411`); `MonitoringPanel` lista actuaciones que
  genera automáticamente la agenda heredada del motor anterior y duplica el
  marco de evaluación (responsable, preguntas, momentos, línea base), que ya
  se edita en el Plan de Acción. El sistema de evaluación que el responsable
  quiere incorporar es el del repositorio histórico, que no está disponible
  en GitHub.
- **Pendiente (decisión del responsable).** Diseño de la evaluación: aportar
  el histórico o definir su contenido.

---

## 2026-11-23 · Retirada del código sin uso y de las fotografías de Zagra

Pages al empezar: `c4d020f`.

- **Decisión del responsable (2026-11-23).** Retirar el código del Perfil que
  generaba COMPÁS y el resto del código sin uso; quitar las fotografías del
  repositorio. La reconexión de la evaluación y de las referencias EAS queda
  pendiente de decisión.
- **Método.** Mapa de importaciones desde `src/main.tsx`, resolviendo los
  archivos índice nombre a nombre. Se retira lo que no alcanza ningún camino
  de la aplicación.
- **Cambio.**
  - 52 archivos de `src` (48 módulos y 4 índices que quedaban vacíos; 7265 líneas): la vista del Perfil generado
    (`LocalHealthProfileView`, `ProfileIntegratedEditorialPreview`), su espacio
    interpretativo (`ui/components/health-profile`), la validación
    institucional del Perfil generado (`approvePSL`, `invalidatePSL`,
    `createFormalValidation`, `FormalValidationForm`), los paneles anteriores
    de Plan de Acción, propuestas y agenda (`ActionPlanPanel`,
    `CanonicalActionPlanPanel`, `AuthoredProposalPanel`, `ProposalMenuPanel`,
    `ProposalReviewMode`, `AgendaPanel`) y otros módulos sin uso.
  - Se conservan, aunque hoy no se usan en la aplicación: las referencias EAS
    (`EASComparativeReferences` y adaptadores), `Esa2030.ts`,
    `MonitoringPanel`, `AgendaResultSummary`, `QuestionnaireBuilderPanel`,
    `EPVSAPanel`, los módulos SAM y SFA, y `buildLocalHealthProfile`,
    `createMunicipalInventory`, `municipality-context` y
    `HealthReportToEvidencePipeline`, que las pruebas de código vivo usan
    para construir expedientes de prueba.
  - 14 archivos de prueba dedicados solo al código retirado se eliminan; en
    otros 6 se retiran los casos que lo usaban.
  - `municipalities/zagra/exports`: se retiran 18 fotografías con personas
    reconocibles (14 de 2017 y 4 de grupo); el manifiesto lo registra y
    `.gitignore` excluye imágenes en `municipalities/`. Siguen en el historial
    de Git.
  - Índice de contratos: GOV-PSL-02 y GOV-PSL-03, retirados.
- **Comprobado (hechos).** Compilación correcta. Suite completa: 2954 pruebas
  correctas, 2 omitidas (antes 3108; la diferencia son las pruebas del código
  retirado). Lint: 23 errores y 3 avisos (antes 26 errores; ninguno nuevo).
- **Pendiente.** Los contratos que describen el Perfil generado
  (`CONTRACT-PSL-COMPAS`, `CONTRACT-MIT-PSL`, `CONTRACT-LOCAL-HEALTH-PROFILE-COMPILER`)
  siguen sin reformar. Microdatos individuales en `fixtures/` (IBSE Atarfe,
  EAS): sin decisión. Ramas integradas: el borrado no fue posible desde la
  sesión de trabajo en la nube.

---

## 2026-11-23 · Una sola fuente escrita: documentos de arranque y referencias al repositorio anterior

Pages al empezar: `033304a`.

- **Decisión del responsable (2026-11-23).** Se trabaja solo con
  `compas-ng-renovado`; `COMPAS_NG` queda fuera del trabajo.
- **Hechos observados (auditoría del 23/11).** `CLAUDE.md`,
  `docs/REPOSITORIO-CANONICO.md` y otros tres puntos de entrada designaban
  `COMPAS_NG` como repositorio único o describían el estado de septiembre. El
  panel de Administración enlazaba como reglas «que deben estar publicadas» el
  `firestore.rules` de `COMPAS_NG`, que no contempla las marcas de borrado y
  prohíbe borrar. Siete pruebas abrían o construían rutas bajo `/COMPAS_NG/`.
  El lint tenía 26 errores y 3 avisos, no 13.
- **Cambio.**
  - `CLAUDE.md`: repositorio, web, punto de entrada, custodia de expedientes y
    reglas vigentes; recuentos de pruebas y lint actualizados; referencias a
    carpetas del escritorio sustituidas. La doctrina vigente no cambia.
  - `README.md` reescrito con el estado actual.
  - A `docs/historico/`: `ROADMAP.md`, `docs/certification/`,
    `docs/planning/` y los documentos de estado y continuidad anteriores
    (`ESTADO-ACTUAL-COMPAS-NG`, `REPOSITORIO-CANONICO`,
    `CONTINUIDAD-COMPAS-NG`, `CONTINUAR-AQUI`, `RECUPERACION-Y-CONSOLIDACION`,
    `PLAN-PASO-4`, `PLAN-DOCUMENTO-VALIDADO`, `ESTADO-INTERVENCION-2`,
    `HANDOFF-GOV-SALIDA-01`, `RELAS-FIREBASE-ACTIVACION`,
    `PERFIL-PROCESAMIENTO-PDF-Y-RELAS`, `DOCUMENTOS-CONSULTA-Y-ORIGINALES`).
    Se actualizan los enlaces que apuntaban a ellos.
  - Panel de Administración: el enlace de reglas apunta a este repositorio.
  - Pruebas y scripts de navegador: ruta base `/compas-ng-renovado/`.
  - Flujo de publicación: «Deploy COMPAS to GitHub Pages».
  - Se retira `tmp-noop.txt`.
- **Comprobado (hechos).** Suite completa: 3108 pruebas correctas, 2 omitidas.
  Compilación correcta.
- **No comprobado.** Los scripts de navegador fuera de la CI
  (`collection-preparation`, `delete-workspace`, `original-files`,
  `load-atarfe-complete` y `test:smoke`): el entorno no pudo instalar el
  navegador de Playwright.
- **Pendiente (decisiones del responsable).** Contratos del Perfil (externo sin
  aprobar; `CONTRACT-PSL-COMPAS` y `CONTRACT-MIT-PSL` declarados vigentes);
  código sin uso (67 módulos); ramas; datos personales en el repositorio
  público; auditoría de Firestore.

---

## 2026-11-22 · Localiza Salud: una recarga no duplica fichas

Pages al empezar: `90188cc`.

- **Decisión del responsable (2026-11-22).** Cargar de nuevo el mismo listado de
  Localiza no debe duplicar activos.
- **Cambio.** Al incorporar un listado de Localiza, se omite la ficha idéntica,
  columna a columna (sin distinguir espacios ni mayúsculas), a otra ya presente
  en el expediente. Se mantiene la regla anterior: no se fusiona por título;
  dos fichas distintas con el mismo nombre siguen separadas.
- **Alcance (inferencia del código).** Si al recargar se elige sustituir la
  versión anterior, sus activos se archivan antes y la carga nueva los crea; el
  cambio actúa cuando se conservan las dos cargas.
- **Límite (hipótesis no comprobada en la interfaz).** Si después se elimina la
  primera carga, sus activos se retiran con ella y la segunda no los recupera.
- **Comprobado.** `document-ingestion-origins` (44/44, con una prueba nueva para
  fichas distintas del mismo título). Suite completa: 3108 pruebas correctas,
  ningún fallo.

---

## 2026-11-22 · Borrador antiguo del Plan de Acción: redacción visible en solo lectura

Pages al empezar: `432f279`.

- **Decisión del responsable (2026-11-22).** Un borrador guardado con una versión
  del catálogo que no es la vigente sigue bloqueado, y además muestra su redacción
  guardada en solo lectura.
- **Cambio.** `PlanPreparationPanel` mantiene el aviso y añade la lista de
  decisiones guardadas: código tal como se guardó, estado, texto vigente y texto
  de partida. Sin controles de edición; el borrador no se modifica.
- **Comprobado (hechos).** Prueba `plan-preparation` (11/11), las dos pruebas de
  navegador de la CI sobre versiones incompatibles y una revisión visual con un
  borrador de prueba en el expediente público de Loja. Suite completa: 3106
  pruebas correctas y 1 fallo, el de idempotencia de Localiza.

---

## 2026-11-22 · Impresión del Perfil: un solo bloque `@media print`

Pages al empezar: `848a564`.

- **Cambio.** El segundo bloque de impresión de `src/App.css` (sombra del modal y
  `break-inside: avoid` en el Plan y el Diagnóstico) pasa al final del bloque
  único. La regla del modal se escribe `.tp-modal.tp-modal`: una regla general
  posterior le da sombra y, sin más especificidad, ganaría al imprimir.
- **Comparación antes/después (hechos).** En impresión emulada, con todos los
  `<details>` abiertos, los estilos calculados de cada elemento coinciden y el
  PDF tiene el mismo tamaño en Perfil (Atarfe), Plan de Acción (Loja),
  Diagnóstico (Atarfe) e Inicio (Loja). El modal conserva la sombra en pantalla
  y no la tiene al imprimir, como antes. Datos: expedientes del repositorio.
- **Prueba.** `psl-c-impresion-regimen` pasa y entra en la CI.

---

## 2026-11-22 · Retirada de Granada-Zaidín: pruebas de navegador fuera de CI y restos visibles

Pages al empezar: `6bfaf4e`. Comprobaciones con expedientes del repositorio
(`public/seeds`) y PDF de ensayo, en navegador aislado; ninguna con Firestore.

### Pruebas adaptadas (todas pasan en local)

Muchas ya fallaban antes de la retirada: usaban la ruta antigua `/COMPAS_NG/` y
una portada sin acceso. Ahora montan la aplicación directamente o usan la entrada
actual.

- `admin-panel`: Loja en lugar de Zaidín; la portada muestra «COMPAS · Acceso».
- `plan-preparation` e `indicator-worksheet`: Loja (y Atarfe), con los apartados
  plegados del diseño de Inicio y los códigos visibles de la plantilla común
  (ENV-OE1.1, ENV-I1.1; el expediente guarda ENV-OE5.1, ENV-I5.1). La plantilla
  común da 47 fichas de indicador (18 + 12 + 17).
- `profile-pdf-enrichment`: el PDF del Informe incorporado se simula con el PLIZD
  de Fuente Vaqueros, solo como PDF de ensayo (252 páginas, huella verificada).
  Las subidas usan PDF generados en la prueba. Las cargas están ahora en
  Diagnóstico › «Carga manual por tipo»; el aviso de Perfil desactualizado se
  comprueba con `pslIsStale`.
- `browser-recovery`: Atarfe y Fuente Vaqueros; la copia incluye el PLIZD. Se
  conserva el borrador de la antigua demostración de coordinación porque las
  copias anteriores pueden contenerlo.
- `relas-login`: la portada ordinaria; la vista `relas-zaidin` ya no existe.
- `relas-firebase.rules`: ámbito `loja`. **No ejecutada**: requiere el emulador
  de Firebase, que no está instalado en esta sesión.
- `profile-complete-review`: se retira la rama de Zaidín. **Sigue fallando** por
  un motivo anterior: con Loja el Perfil sale `archived` y la prueba espera
  `generated`.

### Restos visibles corregidos

- Las dos propuestas de actuación de la ficha ENV-I1.1 decían «El Zaidín» en
  cualquier expediente (observado en Loja). Ahora dicen «el territorio». Prueba
  en `granada-zaidin-retired`.
- Dos comentarios de código con Zaidín como ejemplo.

### Queda (no tocado)

Código con ramas o comentarios de Zaidín, sin efecto visible comprobado:
`badeaMunicipalContext` (caso `granada-zaidin`), lectura UGC de
`HealthReportStructuredReading`, condición de `MunicipalActionPlanModule`,
`PlanPreparationDraft` (`ZAIDIN_*`) y comentarios en `health-profile`.

---

## 2026-11-21 · Retirada de Granada-Zaidín: fase 2, paso 5 (contratos y documentación histórica)

Pages al empezar: `1b5dba6`. Solo documentación; no cambia código ni datos.

### Contratos reformados

- **CONTRACT-LOCAL-HEALTH-PROFILE-METHODOLOGY 2.5.1.** La disposición
  transitoria del Art. 16 quater y la hipótesis sobre el número de conclusiones
  dejan de citar Granada-Zaidín como caso de referencia y se refieren a los
  expedientes de prueba Zagra, Atarfe y Loja. Sin cambios de doctrina.
- **CONTRACT-ACTION-PLAN-CATALOG 1.2 (§12).** El I Plan Local de Salud del
  Distrito Zaidín sigue como origen declarado de los módulos de envejecimiento
  saludable y adicciones. Quedan sin efecto la propuesta 92418 (§7) y la
  excepción de la edición final del Zaidín (§11); no hay rama territorial
  propia. Los apartados anteriores se conservan como historial, con remisión
  al §12.
- **CONTRACT-TERRITORIAL-STATISTICS 1.2.1** y **CONTRACT-DYNAMIC-TRIPYRAMID.**
  Los ejemplos de ámbito inframunicipal ya no nombran Granada-Zaidín.
- **CONTRACT-INDEX.** Recoge las dos versiones nuevas.

### Documentación histórica retirada del árbol

Se retiran siete documentos, consultables en Git en `1b5dba6`:
`COORDINACION-ZAIDIN-PROTOTIPO`, `ZAIDIN-CONCEPTOS-INDICADORES-REVISION`,
`ZAIDIN-CUATRO-BLOQUES-ENTREGA`, `ZAIDIN-INFORME-ORIGINAL-Y-PERFIL`,
`audits/ZAIDIN-EXTERNAL-PSL-FULL-EXPEDIENT-INVENTORY-2026-11-03` y, en
`methodology/reconstruction`, `GRANADA-ZAIDIN-ACTIVOS-LOCALIZA-AUDIT` y
`GRANADA-ZAIDIN-RECONSTRUCTION-PACK`. `CONTINUAR-AQUI.md` y
`CONTINUIDAD-COMPAS-NG.md` advierten de que sus secciones sobre Zaidín son
historial.

### Queda

- Comentarios de código que usan Granada-Zaidín como ejemplo
  (`profileSynthesisView.ts`, `territorialGrammar.ts`) y los seis smokes fuera
  de CI que aún lo usan.
- Las secciones históricas de `CONTRACT-ACTION-PLAN-CATALOG` (§2, §7, §10, §11)
  siguen nombrando el Zaidín como antecedente, a propósito.
- Paso 1 (inventario de Loja en Firestore): requiere `COMPAS_FIREBASE_SA_JSON`
  en el entorno.

---

## 2026-11-21 · Retirada de Granada-Zaidín: fase 2, paso 4 (código, datos y pruebas)

### Retirado del repositorio

- **Datos.**
  - El seed público (`public/seeds/compas-ng-workspace-granada-zaidin.json`).
  - `municipalities/granada-zaidin`: exportaciones, material fuente, Localiza
    y consola de restauración.
  - El PDF del Informe de Salud (`informe-salud-zaidin-abril-2023.pdf`). La
    aplicación publicada deja de servirlo.
- **Scripts y configuración.**
  - `buildGranadaZaidinWorkspace`, `rebuild-granada-zaidin`,
    `restore-zaidin-console` e `inject-ugc-sourcetext`, con sus scripts de
    `package.json`.
  - `vitest.reconstruction.config.ts` y su prueba, que dependía de DOCX
    privados de Granada-Zaidín.
- **Código propio.**
  - Las migraciones `correctZaidinHealthReport`,
    `removeNonObservedZaidinStudies` y `replaceZaidinFinalDraft`, y la marca
    de documentación canónica de Granada-Zaidín en la hidratación.
  - La vista de coordinación `?vista=coordinacion-zaidin`
    (`CoordinatorPreview` y su CSS).
  - El borrador final automático de Granada-Zaidín en el Plan de Acción y en
    el esbozo del Plan Local de Salud.
  - La rama de Granada-Zaidín en `municipalActionPlanModule`.
  - La denominación «Informe de salud de El Zaidín»: la tabla de
    denominaciones institucionales queda vacía.
  - El nombre «El Zaidín» en el Plan resultante y en la exportación del Plan.
  - Los ocho extractores específicos de su informe en la lectura estructurada,
    con sus funciones auxiliares (unas 670 líneas).
- **Interfaz.**
  - Los ejemplos con nombres de Granada-Zaidín en los formularios de
    incorporación se sustituyen por ejemplos genéricos.
  - El panel de administración ya no preselecciona plan de salud.
  - El enlace de acceso deja de usar `?vista=relas-zaidin`, que no era una
    ruta: los enlaces antiguos siguen llevando al acceso.

### Se conserva a propósito

- **El catálogo común de Envejecimiento saludable** (`ZAIDIN_AGING_PROPOSAL`
  y su procedencia: «Plan Local de Salud del Distrito Zaidín»).
- **`browserRecovery`** sigue aceptando, en copias antiguas, el borrador de la
  vista de coordinación y el identificador `granada-zaidin`. Así una
  restauración no falla ni lo recrea como ámbito propio; la lista de retirados
  lo mantiene oculto.

### Pruebas

- **Retiradas por ser propias de Granada-Zaidín.**
  - Sustitución del borrador final.
  - Retirada de estudios no observados.
  - Informe original.
  - Composición 56/92.
  - Informes de zona.
  - Cambio de informe (corrección de su PDF).
  - Lectura N1b de informes de zona, cuya única prueba usaba sus dos informes
    reales; el módulo queda sin cobertura hasta tener informes de zona de
    ensayo.
  - Casos sueltos en otras pruebas.
  - Tres pruebas de humo: vista de coordinación, acceso a su informe y
    referencias documentales, esta última ya desfasada.
- **Adaptadas.**
  - Acceso a documentos y plataforma documental, con copias municipales de
    ensayo de marcos comunes.
  - Esbozo del Plan Local de Salud con Loja.
  - Árbol operativo del Plan con Alfacar.
  - Antecedentes y recursos de Localiza sin Granada-Zaidín.
- **`granada-zaidin-retired`** comprueba ahora también que sus datos y su
  código propio no están en el repositorio.

### Comprobado

- `npm run build`: correcto.
- Suite completa: los mismos 3 fallos pendientes.
- Pruebas de humo de la integración continua: correctas.
- Vistas iniciales de Atarfe y Loja: sin desplazamiento.

### Pendiente

- **Pruebas de humo fuera de la integración continua** que aún citan
  Granada-Zaidín como dato de ejemplo: `admin-panel`, `browser-recovery`,
  `indicator-worksheet`, `plan-preparation`, `profile-complete-review` y
  `profile-pdf-enrichment`. Varias ya fallaban antes.
- **Paso 5:** contratos y documentación histórica de `docs/` (7 documentos
  con su nombre).
- **Paso 1 y paso 3:** Loja, con credenciales.
- **Firestore:** el responsable elimina el expediente compartido desde la
  aplicación, con copia previa.

---

## 2026-11-21 · Retirada de Granada-Zaidín: fase 2, paso 2 (expediente de ensayo neutro)

**Decisiones del responsable:**
- Loja como banco de pruebas real, cuando se pueda leer Firestore con
  credenciales.
- Expediente de ensayo neutro aparte para los estudios complementarios.
- Solo Atarfe tiene un estudio complementario real (IBSE).

### Hechos observados

- **El antiguo expediente de ensayo** (`granada-zaidin-synthetic-test.json`)
  contenía:
  - el texto real del Informe de Salud de Granada-Zaidín de 2023 (441 KB);
  - 56 activos reales de Localiza;
  - informes de zona;
  - 13 estudios: los de la EAS con agregados provinciales públicos de Granada
    («proxy piloto») y los demás de fixtures municipales sintéticas.
- **Lo usaban 36 ficheros de prueba:**
  - 17 de ellos formaban una «suite metodológica histórica» fuera de la
    integración continua, pendiente de realinear con Perfil 2.0. Fallaban
    todos: 138 fallos en 325 casos.
  - Las otras 19 eran pruebas activas.
- **Loja en el repositorio** tiene 6 documentos, 0 evidencias, sin informe con
  texto, sin estudios y sin Perfil. Su expediente completo está en Firestore.

### Cambio

- **Nuevo expediente de ensayo** `fixtures/workspaces/municipio-ensayo-synthetic-test.json`
  («Municipio de ensayo»), generado con `scripts/demo/build-municipio-ensayo.gen.ts`
  y las funciones de la propia aplicación:
  - los 13 estudios conservan sus agregados de ensayo, sin atribuirse a
    ningún municipio;
  - un Informe de Salud de ensayo, analizado con el mismo analizador de
    secciones (9 secciones);
  - 10 activos de ensayo en formato Localiza (8 columnas, vocabulario de
    Localiza Salud);
  - en total, 15 documentos y 46 evidencias. El generador comprueba que no
    queda ninguna mención a Granada-Zaidín.
- **Las 19 pruebas activas usan el expediente de ensayo.** Recuentos, nombres
  y textos se derivan de él. La instantánea de singularidad no cambia: mismas
  cinco unidades y mismas lagunas.
- **Se retiran:**
  - la suite histórica (17 ficheros), su configuración
    `vitest.profile-fixture.config.ts` y el script `test:profile-fixture`;
  - tres pruebas de la denominación institucional de Granada-Zaidín
    («Informe de salud de El Zaidín») en `psl-legado-saneado`;
  - el antiguo expediente de ensayo.

### Comprobado

- Las 19 pruebas pasan: 189 casos.
- Suite completa: los mismos 3 fallos pendientes.
- `npm run build`: correcto.
- Pruebas de humo: correctas.

### Pendiente (fase 2)

- **Paso 1:** inventario de Loja en Firestore (requiere `COMPAS_FIREBASE_SA_JSON`).
- **Paso 3:** pruebas con datos reales de Loja, según lo que se decida
  publicar.
- **Paso 4:**
  - retirar el código propio de Granada-Zaidín: migraciones, vista de
    coordinación, denominación institucional y scripts;
  - retirar sus datos: seed, `municipalities/granada-zaidin` y el PDF del
    informe;
  - retirar las 15 pruebas que leen el seed público y las 6 que leen
    `municipalities/`.
- **Paso 5:** contratos.

---

## 2026-11-21 · Retirada de Granada-Zaidín: fase 1 (aplicación)

**Decisiones del responsable (21/11/2026):**
- Eliminar el expediente de Granada-Zaidín por completo.
- Conservar la línea Envejecimiento saludable en el catálogo común, con su
  procedencia (Plan Local de Salud del Distrito Zaidín).
- No fijar ámbito por defecto ni caso de referencia.
- Borrar sus originales del árbol actual del repositorio; siguen en el
  historial de Git.

### Inventario de dependencias (hechos observados)

- **38 ficheros de `src`** lo mencionan. Entre ellos:
  - las migraciones propias del expediente (`correctZaidinHealthReport`,
    `removeNonObservedZaidinStudies`, `replaceZaidinFinalDraft` y la marca de
    documentación canónica);
  - la vista de coordinación (`?vista=coordinacion-zaidin`);
  - la propuesta `ZAIDIN_AGING_PROPOSAL`, de la que deriva la línea
    Envejecimiento del catálogo para todos los municipios.
- **95 ficheros de prueba** lo mencionan:
  - 33 usan `fixtures/workspaces/granada-zaidin-synthetic-test.json` como
    banco de pruebas del compilador del Perfil y de la lectura canónica;
  - 15 leen el seed público;
  - 6 leen `municipalities/granada-zaidin`;
  - 5 leen el PDF del informe.
- **24 ficheros de datos y documentación** fuera de `src` y `tests`: el seed,
  `municipalities/granada-zaidin` (2,5 MB), el PDF del informe, scripts y
  documentos.

### Fase 1 (esta entrada): retirada de la aplicación

- **Ámbitos.** Granada-Zaidín sale de la lista y del registro de expedientes
  de partida. Si un navegador lo tenía como ámbito activo, deja de abrirse.
- **Sin ámbito por defecto.** Sin elección previa, o si la elegida se retiró:
  - se abre el selector;
  - la barra muestra «Elige un ámbito» y no marca ninguno como activo.
  - Por razones técnicas se carga el primer ámbito de la lista, pero no se
    presenta como elegido. La elección se recuerda al recargar.
- **Otros cambios:**
  - se retiran el rótulo «Demostración» y el ámbito por defecto del panel de
    administración, que ahora pide elegir el plan de salud;
  - CLAUDE.md deja de fijar Granada-Zaidín como caso de referencia.
- **Pruebas:**
  - el mecanismo de hidratación (`municipality-seed-hydration`) se prueba con
    Atarfe;
  - se retiran dos casos propios de Granada-Zaidín: la comparación con su
    export y su migración de documentación;
  - nueva prueba `granada-zaidin-retired`.
- **Comprobado en el navegador:** primera visita, navegador que tenía
  Granada-Zaidín, navegador que tenía Atarfe, y elección de Alfacar y de Loja
  con recarga.

### Pendiente

- **Fase 2:**
  - sustituir los datos de Granada-Zaidín en las pruebas por otro banco de
    pruebas (decisión: cuál, sintético o un expediente existente);
  - retirar las migraciones y la vista de coordinación propias;
  - borrar el seed, `municipalities/granada-zaidin`, el PDF del informe y
    los scripts.
- **Fase 3:** documentación histórica en `docs/` (marcarla como retirada o
  archivarla) y contratos que lo citan.
- **Firestore:** el expediente compartido sigue existiendo hasta que el
  responsable lo elimine. Antes conviene descargar una copia de
  recuperación.

---

## 2026-11-21 · Fallos de la suite completa: paso 1

**Publicado al empezar:** `7b47c58a53c89a50bd942f93d35a3632a251dbe0` (#198).

### Clasificación de los 15 fallos (hechos observados)

| Grupo | Fallos | Causa | Resolución |
|---|---|---|---|
| Colores literales | 5 | `#fff` y similares en CSS sujeto al contrato de paleta | Sustituidos por variables. `#fff` pasa a `var(--blanco)`, con el mismo valor. El marrón de procedencia «propia» pasa a la variable `--procedencia-propia: #8a5a12`, con el mismo valor. No hay cambio visual. |
| Pruebas desfasadas tras el rediseño | 6 | Buscaban textos que cambiaron: «Sala de control», «Líneas estratégicas disponibles», «Descargar estas páginas · PDF» y «Objetivo general:»; contaban 30 fichas cuando, con Bienestar emocional, hay 47; esperaban el modo y los rótulos antiguos de edición | Pruebas actualizadas a la función vigente, sin rebajar lo que comprueban; los recuentos se calculan ahora a partir del catálogo |
| IBSE «se pierde al rehidratar» | 1 | La prueba creaba un estudio sin su documento y el saneamiento lo retira, por diseño | La prueba incluye ahora el documento de origen |
| Numeración visible del Plan | 1 | El indicador lleva `displayCode` | La prueba compara el contenido sin la numeración visible |
| **Pendientes** | 3 | Ver abajo | — |

### Comprobado

- Las funciones afectadas existen y responden. Por ejemplo, la descarga de
  las páginas de datos del Perfil se llama ahora «Guardar páginas en PDF», y
  la edición directa del Plan funciona (prueba de humo
  `action-plan-compatibility`).
- La suite completa pasa de 15 a 3 fallos.
- Integración continua:
  - incorpora los 9 ficheros corregidos y 8 pruebas creadas hoy que no
    estaban;
  - el bloque pasa a 55 ficheros y 402 pruebas, todas en verde;
  - se activa también con cualquier cambio en `tests/**`.

### Pendientes

1. **Impresión** (`psl-c-impresion-regimen`): hay dos bloques
   `@media print` y el contrato exige uno. Paso 2: fusionarlos comparando el
   PDF antes y después.
2. **Localiza duplicado** (`document-ingestion-origins`): cargar dos veces el
   mismo texto duplica los activos.
   - Decisión del responsable (21/11/2026): es una repetición y se ignora.
     Paso 2.
3. **Borrador de versión anterior** (`plan-preparation`, «conserva el
   borrador anterior y avisa de la revisión editorial»):
   - el panel muestra solo el aviso «Se conserva sin modificar y no se puede
     editar» y no enseña la redacción del territorio;
   - los datos se conservan;
   - en la aplicación, Granada-Zaidín migra su borrador antes de llegar ahí.

   Decisión pendiente: mostrar esa redacción en solo lectura, o mantener
   solo el aviso.

---

## 2026-11-21 · Instrumentos de medición que traen las estrategias

**Publicado al empezar:** `09b92603c21358a89a156772421d2eba8c2d0833` (#197).

### Hechos observados (cotejo de las fuentes)

- **PESMAA 2026–2029, capítulo de evaluación (págs. 332 y siguientes).** Por
  cada objetivo estratégico recoge indicador, fuente, valor de referencia,
  desagregación y meta. Para el OE1 «Aumentar el bienestar emocional de la
  población andaluza»:
  - indicador 1: «Índice Bienestar Emocional de la población Infantil
    (KIDSCREEN). Población de 8 a 16 años». Encuesta Andaluza de Salud 2023;
    referencia global 58,51 (niñas 57,54; niños 58,93);
  - indicador 2: «Índice de Bienestar Emocional (IBSE). Población > 16 años».
    Encuesta Andaluza de Salud 2023; referencia global 75,94 (mujeres 73,98;
    hombres 78,01).
- **EPVSA, ficha de indicadores (02/04/2024),** todos con la Encuesta Andaluza
  de Salud como fuente:
  - 1.4.1: Kidscreen;
  - 1.4.2 y 1.4.3: SF-12 (componentes físico y mental);
  - 1.4.4: felicidad, en escala de 0 a 10;
  - 1.4.5: DUKE (apoyo social y afectivo);
  - 1.6.3: pregunta de la EAS sobre uso de aparatos electrónicos.
- **COMPÁS ya explota como estudios complementarios** el IBSE, el SF-12 de la
  EAS y el Duke-UNC-11 de la EAS. KIDSCREEN no está implementado.
- **Procedencia de BEM-I1.1 corregida.** Figuraba como propia de COMPÁS, con
  la nota de que la EPVSA no usa el IBSE. Es cierto para la EPVSA, pero el
  PESMAA sí lo usa (OE1, indicador 2). Pasa a «adaptada», con la cita
  literal.
- **Adicciones.** Los indicadores del módulo ADI (competencias preventivas,
  percepción de riesgo, ocio, controles de venta a menores, detección y
  derivación) son de proceso o de evaluación pre-post de programas. En el
  capítulo de evaluación del PESMAA, los indicadores de adicciones se miden
  con sistemas de registro (SIPASDA, historia clínica, FAISEM), no con
  escalas. ESTUDES aparece en el análisis de situación, no en la evaluación.
  - No se ha encontrado en el PESMAA ni en la EPVSA un instrumento que mida
    los indicadores ADI tal como están redactados.
  - No se han revisado el contenido de la Estrategia de Salud Mental del SNS
    ni el de la Estrategia Nacional sobre Adicciones.

### Cambio

- **Catálogo de instrumentos:** nuevo tipo «Instrumento de la estrategia»,
  cuya evidencia cita literalmente la fuente. Para Bienestar emocional hay
  seis:

  | Instrumento | Objetivos |
  |---|---|
  | IBSE | BEM-OE1.1, 1.2, 1.3 y 2.1 |
  | KIDSCREEN | BEM-OE1.1 |
  | SF-12 (componente mental) | BEM-OE1.1 |
  | Felicidad de 0 a 10 | BEM-OE1.1 |
  | Duke-UNC-11 | BEM-OE2.2 |
  | Pregunta de la EAS sobre pantallas | BEM-OE3.3 |

  Cada uno declara sus límites. Por ejemplo, la comparabilidad del monitor
  municipal con la EAS, o que KIDSCREEN no está implementado en COMPÁS.
- **Adicciones** sigue declarando que no tiene instrumentos preparados.

### Decisión pendiente del responsable

- **Adicciones:** diseñar localmente los cuestionarios pre-post de sus
  indicadores, o reformular los indicadores para usar las fuentes del PESMAA
  (SIPASDA), ESTUDES o los estudios que ya tiene COMPÁS (AUDIT-C, CAGE,
  Fagerström). Inferencia: AUDIT-C, CAGE y Fagerström miden consumo, no
  competencias ni percepción de riesgo.

---

## 2026-11-21 · Dependencias entre líneas del Plan de Acción: instrumentos de recogida

**Publicado al empezar:** `92d9f1bb70508390f94fd28987a6d7693f756774` (#196).

### Hechos observados

- **El responsable detectó el problema** en «Gestionar actuaciones · BEM-I1.1»:
  se podían elegir los ejes de Envejecimiento.
- **Reproducido en el navegador** con Atarfe de `public/seeds`. En las fichas
  de BEM-I1.1 y de ADI-I1.1, «Instrumentos para preparar la recogida»
  ofrecía los ejes de Envejecimiento saludable (Edadismo, Soledad no deseada,
  Autonomía, Participación) y la nota «No se han registrado mediciones del
  Zaidín», con 0 instrumentos.
- **Causa.** `PlanningInstrumentCatalog` estaba escrito para Envejecimiento:
  - ejes fijos en el código;
  - objetivo deducido sustituyendo `ENV-I` por `ENV-OE`.
  - Todos los instrumentos de `PlanningInstruments.ts` pertenecen a objetivos
    `ENV-`.
- **El contenido de Bienestar emocional y salud mental es propio.** Su objetivo
  sobre soledad no deseada (BEM-OG2) procede de la EPVSA (indicador 1.4.5) y
  de la Estrategia de Salud Mental del SNS, no del módulo de Envejecimiento.
- **Las demás referencias a Envejecimiento** en el código del Plan
  (`ZAIDIN_AGING_PROPOSAL`, `HEALTHY_AGING_MODULE`) se aplican solo a su propio
  módulo, y a Granada-Zaidín y Zagra.
- **Las propuestas de actuación** (`ActionWorksheetProposal.ts`) solo existen
  para indicadores `ENV-` y no aparecen en otras líneas.

### Cambio

- **Cada línea muestra solo los instrumentos de sus propios objetivos.** Los
  ejes se obtienen de esos instrumentos y no de una lista fija.
- **Bienestar emocional y Adicciones** muestran ahora que la línea no tiene
  todavía instrumentos de recogida preparados en COMPÁS, y que el catálogo
  existente corresponde a Envejecimiento y no se les aplica.
- **Envejecimiento saludable** conserva su catálogo y sus ejes.
- Prueba: `tests/planning-instruments-by-line.test.tsx`.

### Pendiente

- Decidir los instrumentos de recogida de Bienestar emocional, por ejemplo
  el IBSE, que COMPÁS ya explota como estudio complementario, y los de
  Adicciones. Deben documentarse con versión, población, permisos,
  preguntas y puntuación.
- `tests/collection-preparation.smoke.mjs` y
  `tests/plan-preparation.smoke.mjs` fallan también en `master`: no llegan a
  la pestaña porque la entrada exige sesión. No están en la integración
  continua.

---

## 2026-11-21 · Perfil de Salud Local con el diseño de Inicio

**Publicado al empezar:** `35799144ae8ca68a6235beaee4706c7f3a03a088` (#195).
**Publicado al terminar:** el commit de fusión de esta PR. Hay que comprobar
`version.json` después de fusionar.

### Cambio

- **Portada.** Perfil usa la portada común con la fase «02 · Perfilar». A la
  derecha muestra la versión vigente (título, periodo, validada o en
  revisión) y el número de revisiones pendientes. Sin Perfil, recuerda que se
  elabora fuera de COMPÁS y que condiciona la priorización y el Plan de
  Acción.
- **Espacios del Perfil.** Son columnas de fase con línea de estado:
  - Perfil: indicadores, y si es la versión vigente o no;
  - Documento completo;
  - Gestión y versiones: número de versiones y estado;
  - Actualizador de perfiles;
  - Laboratorio experimental;
  - Comprobar PDF original.

  Sin Perfil, las columnas son «Incorporar un perfil», «Comprobar PDF
  original» y, si hay legado, «Perfiles anteriores de COMPÁS».
- **El espacio abierto** se despliega a todo el ancho bajo las columnas. Su
  contenido, sus funciones y la persistencia no cambian.
- **Especificidad CSS.** La regla general `.workspace-page.hp:not(.diagnosis-page)`
  de `HomePortada.css` prevalecía sobre las rejillas propias de Perfil y de Plan
  de Acción. Los selectores se han reforzado; en Plan de Acción el número de
  columnas vuelve a seguir el número de secciones.

### Comprobado con datos de prueba

- **Atarfe de `public/seeds`,** sin Perfil y con un Perfil sintético: dos
  versiones, v1 validada y vigente y v2 en revisión.
  - El Perfil sintético se inyectó solo en el navegador de prueba; no se
    escribió en Firebase.
  - A 1280×720 y 390×844 la entrada cabe en una pantalla y al replegar
    vuelve a una pantalla.
  - Espacios abiertos a 1280×720: Perfil 2,7 pantallas, Documento 1,4,
    Gestión y versiones 2,9, Actualizador 1,7 y Laboratorio 4,4.
- Integración continua: correcta.
- Suite completa: los mismos 15 fallos previos.
- Pruebas de humo: correctas.
- Las nueve pestañas siguen sin desplazamiento en su vista de entrada.

### Comprobado con expedientes reales

Nada.

### Pendiente

- El interior de Gestión y versiones y del Laboratorio conserva su estilo
  anterior y es largo: 2,9 y 4,4 pantallas.

---

## 2026-11-21 · Plataforma documental del expediente («Consultar documentación»)

**Publicado al empezar:** `abffd381c6902272b106c5943b783ed2d2521042` (#193).
**Publicado al terminar:** el commit de fusión de esta PR. Hay que comprobar
`version.json` después de fusionar.

### Hechos observados antes del cambio

- La ventana «Consultar documentación» era una lista plana con todas las
  fichas. Las copias municipales de marcos se mostraban como «Marco
  estratégico y normativo», mezcladas con los documentos del municipio.
- La ficha marcaba «Original pendiente» en documentos cuyo PDF se descargaba
  desde la misma ficha, por ejemplo el Informe de Salud de Granada-Zaidín.
  - Causa: solo contaba los originales guardados en el expediente
    (`documentOriginals`), no los PDF conservados en COMPÁS.

### Cambio

- **Ventana a pantalla casi completa,** con la cabecera de la portada:
  expediente, título y línea de seis colores. Muestra las cifras del
  expediente: fichas, fichas con archivo de origen y fichas archivadas.
- **Índice a la izquierda,** organizado por función municipal (01 Informes de
  Salud … 08 Otras fuentes).
  - Búsqueda por título, archivo, procedencia, tipo, etiquetas o fecha.
  - Cada ficha muestra su tipo, su fecha o periodo declarado (nunca la fecha
    de carga), la disponibilidad del archivo de origen, si hay texto
    conservado, su versión y si está archivada.
- **Ficha a la derecha:** el contenido de antes (procedencia, original,
  transcripción, trazabilidad, versiones y operaciones), con líneas en lugar de
  cajas.
  - Sin documento seleccionado, un resumen por funciones; cada función filtra
    el índice.
- **Marco estratégico común,** al pie del índice y separado de los documentos
  del municipio. Las copias municipales se agrupan en «07 · Copias municipales
  de marcos comunes».
- **Disponibilidad del archivo de origen,** con un criterio único:
  - original en el expediente;
  - PDF conservado en COMPÁS;
  - enlace a la fuente;
  - sin original.

  El texto conservado no cuenta como original.
- **Móvil:** índice y ficha a pantalla completa, con «← Índice documental»
  para volver.

### Comprobado con datos de prueba

- Atarfe y Granada-Zaidín de `public/seeds`, a 1280×720 y 390×844: índice,
  ficha, búsqueda y marco común, sin desbordamiento horizontal ni errores de
  página.
- Integración continua: correcta.
- Suite completa: los mismos 15 fallos previos.
- `tests/documentation-references.smoke.mjs` está desfasada (usa la ruta
  `/COMPAS_NG/`) y no está en la integración continua. No se ha adaptado.

### Comprobado con expedientes reales

Nada.

---

## 2026-11-21 · Marco estratégico común y PESMAA

**Publicado al empezar:** `c9ecb788289cd5e81382ac1620e3b512e289fa77` (#192).
**Publicado al terminar:** el commit de fusión de esta PR. Hay que comprobar
`version.json` después de fusionar.

### Hechos observados

- **Había dos listas de marcos que no coincidían.**
  - La biblioteca común de Diagnóstico (`STRATEGIC_REFERENCES`) tenía 4
    documentos: no incluía el PESMAA y titulaba la EPVSA «Líneas estratégicas
    EPVSA».
  - La «Documentación de apoyo» del Plan de Acción (`SUPPORT_DOCUMENTS`) tenía
    8, con denominación oficial, organismo y vigencia.
- **La biblioteca común no dependía del expediente,** pero estaba dentro de
  «Otras herramientas», que empieza plegado.
- **Lo que el responsable veía en unos expedientes y no en otros eran copias
  municipales.** En `public/seeds`, Granada-Zaidín guarda como documentos
  propios tres marcos (EPVSA, ESCA y Plan de mayores); Atarfe, Loja, Alfacar y
  Fuente Vaqueros no guardan ninguno. Por eso el gestor documental de
  Granada-Zaidín los muestra y el de los demás no.
  - En Firestore: no verificado.
- **El PESMAA se ha incorporado.**
  - Original: *I Plan Estratégico de Salud Mental y Adicciones de Andalucía
    2026–2029*, 334 páginas, descargado de la sede de la Junta de Andalucía
    (`juntadeandalucia.es/sites/default/files/inline-files/2026/05/PESMAA.pdf`).
  - SHA-256: `ca19fbf2466bdf4ced8630aae698adf2817321d4c68abd0b5b1280e7f477bd86`.
  - Contiene 6 líneas estratégicas. El OE01 «Aumentar el bienestar emocional
    de la población andaluza» coincide literalmente con la cita del módulo
    Bienestar emocional y salud mental del catálogo.

### Cambio

- **Fuente única.** La biblioteca común deriva ahora de la documentación de
  apoyo: las mismas 8 referencias en Diagnóstico y en el Plan de Acción, con su
  denominación oficial.
  - Orden: ESA 2030, ESCA, EPVSA (líneas, objetivos e indicadores; y la ficha
    de indicadores), PESMAA, Plan de mayores, Estrategia de Salud Mental del SNS
    y Estrategia Nacional sobre Adicciones.
  - Desaparece «Líneas estratégicas EPVSA»; se usa la denominación oficial de
    la estrategia.
- **PESMAA.** Se conserva en
  `docs/source-material/strategic-frameworks/PESMAA 2026-2029.pdf` y se incluye
  en la compilación.
- **Diagnóstico.**
  - «Marco estratégico común» es un acceso de primer nivel, igual en todos los
    expedientes. La entrada pasa a cinco columnas.
  - «Otras herramientas» conserva la revisión de las copias municipales de
    marcos.
- **Sin cambios en datos.** No se ha borrado ni movido ninguna copia municipal.
  Retirarlas exige una operación sobre Firestore con cotejo y copia
  recuperable.
- **Ajustes de móvil:**
  - la línea de estado de cada acceso de Diagnóstico se recorta a una línea;
  - por debajo de 420 px se oculta la etiqueta «Expediente cargado:», mientras
    el nombre del ámbito y «Cambiar ámbito» siguen visibles.

### Estadística territorial y Perfil externo

Hechos comprobados en el código (`TerritorialStatisticsPanel.tsx`,
`ExternalProfileDashboard.tsx`, `externalProfiles.ts`,
`MunicipalityRuntime.ts`). No se han observado con un expediente real.

1. «Preparar la nueva revisión del Perfil» (en Diagnóstico → Estadística)
   abre en Perfil un borrador que:
   - es una copia del Perfil vigente, con identificador nuevo;
   - declara `revisionOf` = vigente y `status: review`;
   - lleva los indicadores añadidos o actualizados;
   - añade a sus limitaciones una nota que dice que el PDF original no
     contiene esos datos.
2. El texto del Perfil, sus adjuntos originales y la versión vigente no
   cambian.
3. Al guardar, la revisión se añade a la biblioteca de versiones, pero
   `activeId` sigue apuntando a la vigente.
4. Priorización, Lectura Estratégica Local y Plan de Acción leen el Perfil
   vigente (`activeId`). Mientras nadie pulse «Establecer como vigente» en
   Gestión y versiones, la cadena aguas abajo no cambia.

Inferencia: la decisión de que la estadística condicione la priorización y el
Plan es explícita y humana, y queda registrada como cambio de versión vigente.

### Pendiente

- Decidir si se retiran las copias municipales de marcos en Granada-Zaidín, y
  en los expedientes reales que las tengan, con cotejo previo en Firestore.
- Comprobar en Firestore qué expedientes guardan copias de marcos.

---

## 2026-11-21 · Plan de Acción con el diseño de Inicio (#192)

**Publicado al empezar:** `70730b15760461d90d8df64e9bd769a681ce675b` (#191).
**Publicado al terminar:** el commit de fusión de #192. Hay que comprobar
`version.json` después de fusionar.

### Cambio

- **Portada.** Plan de Acción usa la portada común con la fase
  «04 · Planificar». Desaparecen el desplegable único «Secciones del Plan de
  Acción», la caja de título anterior y las pestañas internas.
- **Secciones.** Cada sección es una columna de fase plegable:
  - siempre: Líneas e indicadores y Plan resultante;
  - con Lectura Estratégica Local, además: Lectura estratégica,
    Participación y prioridades y Borrador de actuaciones.
  - Solo hay una abierta a la vez, que ocupa el ancho completo; su contenido
    se monta al abrirla.
- **Interior:**
  - la cabecera del catálogo sigue la jerarquía de la portada y sus
    explicaciones pasan a «Cómo funciona»;
  - desaparecen las cajas anidadas;
  - los controles de validación y descarga tienen el estilo de la aplicación;
  - el formulario G-PLS-7 se pliega y su estado sigue visible.
- **Plan resultante** muestra el nombre del ámbito y no su identificador.

### Comprobado con datos de prueba

Expedientes de `public/seeds`.

| Expediente | Tamaño | Al entrar | Líneas e indicadores abierta | Plan resultante abierto | Al plegar |
|---|---|---|---|---|---|
| Atarfe | 1280×720 | 1 pantalla | 1,5 pantallas | 1,6 pantallas | 1 pantalla |
| Granada-Zaidín | 1280×720 | 1 pantalla | 1,5 pantallas | 2,2 pantallas (antes 2,8) | 1 pantalla |
| Loja | 1280×720 | 1 pantalla | — | — | 1 pantalla |
| Atarfe, Loja y Granada-Zaidín | 390×844 | 1 pantalla | — | — | 1 pantalla |

- Ninguno de los tres expedientes activa la variante de cinco secciones: no
  hay Lectura Estratégica Local. Esa variante no se ha observado en pantalla.
- Integración continua: correcta.
- Suite completa: los mismos 15 fallos previos.
- `tests/plan-preparation.smoke.mjs`, que no está en la integración continua,
  ya fallaba en `master` antes del cambio porque no encuentra la pestaña.

### Comprobado con expedientes reales

Nada. No hay credenciales en la sesión.

### Pendiente

- Observar la variante de cinco secciones con un expediente que tenga Lectura
  Estratégica Local.
- «Otras herramientas» de Diagnóstico sigue con el estilo anterior.
- La denominación «Línea estratégica» de los módulos RELAS sigue pendiente de
  decisión (véase la entrada anterior).
- Revisar `tests/plan-preparation.smoke.mjs`.

---

## 2026-11-21 · Auditoría de la versión publicada y navegación de escritorio

**Publicado al empezar:** `0fe40edc75016cef9be67ef90116e79f4e175314` (#189).
**Publicado al terminar:** `240fcd2d7f841bd129e6d8250d35e718d4877f29` (#190),
construido a las 09:04:42 UTC.
El paquete `App-*.js` servido por Pages es idéntico byte a byte al construido
en local desde ese commit.

### Hechos observados

**Integración continua**

- El flujo *Plan document validation* estaba en rojo desde #185 (21-nov,
  00:53 UTC). Se fusionaron con él en rojo #185, #186, #187, #188 y #189.
  - La causa era `tests/fuente-vaqueros-hydration.smoke.mjs`, que esperaba un
    encabezado `<h2>` con el nombre del municipio. #185 retiró ese encabezado
    por diseño.
  - Con #190 la prueba localiza el municipio en la cabecera común. Abre el
    gestor documental y su catálogo, que están plegados por diseño, antes de
    comprobar el documento.
  - La condición verificada no cambia: 1 documento y 29 evidencias, también
    tras recargar con el JSON del seed bloqueado. El flujo vuelve a estar en
    verde.
- La suite completa (`npx vitest run`) tiene 15 fallos. Son los mismos 15 que
  ya fallaban en `dab5d78` (#184), antes del rediseño de interfaz. Ninguno
  figura en la lista que ejecuta la integración continua:
  - contratos de color sin valores literales: `agenda-visual-contract`,
    `citizen-participation-summary`, `local-health-cycle-phase-strip`,
    `sam-assess-sample`, `sam-tripyramid`;
  - `diagnosis-control-summary`;
  - `document-ingestion-origins`, idempotencia de Localiza;
  - `ibse-restoration-audit`;
  - `pa-relas-02-ui`;
  - `plan-preparation`, cuatro casos;
  - `profile-dashboard`, secciones censales;
  - `psl-c-impresion-regimen`, un solo bloque `@media print`.

**Vista inicial de las nueve pestañas**

- Se comprobó con los expedientes de Atarfe, Loja y Granada-Zaidín de
  `public/seeds`, a 1280×720 y a 390×844.
- Ninguna de las 54 vistas tiene desplazamiento vertical ni horizontal.
- Todas comparten la cabecera común: marco EPVSA, caja de logos y línea de seis
  colores.
- El desbordamiento horizontal de Inicio en móvil (671 px de ancho sobre
  390 px), observado en `373e1c2`, ya no se produce desde #189.

**Navegación de escritorio** (corregida en #190)

- A 1280, 1440, 1600 y 1920 px, la barra de pestañas tenía un ancho fijo de
  1124 px. Plan Local de Salud, 05 Implantación, 06 Evaluación y Gestor de
  Encuestas solo eran accesibles desplazando una barra horizontal de 3 px.
- Desde #190:
  - a partir de 961 px caben las nueve pestañas, y las etiquetas largas se
    parten en dos líneas por un punto fijo («Perfil de / Salud Local»);
  - entre 761 y 960 px se usa el selector «Ir a», como en móvil.
- Prueba estática: `tests/nav-desktop-fit.test.ts`.

**Paneles abiertos** (expediente de Atarfe del repositorio, 1280×720)

| Acceso | Alto de la página abierta | Observación |
|---|---|---|
| Diagnóstico · Ver estado y cronología | 1,5 pantallas | Métricas, línea temporal y filtros. |
| Diagnóstico · Gestor documental | 1,5 pantallas | Cabecera editorial y línea de color. El catálogo se abre aparte. |
| Diagnóstico · Estadística territorial | 1,4 pantallas | Cabecera editorial y línea de color. |
| Diagnóstico · Otras herramientas | 2,7 pantallas | 15 desplegables internos; tarjetas de estilo anterior. |
| Plan de Acción · Secciones | 2,2 pantallas | Dos cabeceras de estilo anterior en caja propia («Plan Local de Salud 2027–2030», «Plan de Acción · edición directa»); 122 desplegables internos. |

Al volver a plegar cualquiera de ellos, la vista regresa a una pantalla.

**Errata** (corregida en #190)

- La sección 1 del esbozo del Plan Local de Salud decía «ciclo de planificación
  local en salud delAtarfe». Ahora dice «de Atarfe».

**Líneas estratégicas de la EPVSA**

- La fuente oficial en el repositorio es
  `docs/source-material/strategic-frameworks/08_Lineas_EPVSA_02abril24.pdf`.
  Establece 4 líneas (LE 1 a LE 4) y 10 objetivos estratégicos
  (OE 1.1 a 1.7, OE 2.1, OE 3.1 y OE 4.1).
- `src/domain/agenda/historicEpvsaStructure.ts` reproduce literalmente líneas
  y objetivos. Solo lo usa el selector de actuaciones-tipo de Implantación.
- `src/domain/strategy/StrategicFrameworkRegistry.ts` y
  `src/application/epvsa/EPVSATranslator.ts` titulan las líneas con
  denominaciones que no figuran en la fuente: «LE1 · Acción local en salud y
  comunidad», «LE2 · Entornos y estilos de vida saludables», «LE3 · Equidad,
  determinantes sociales y vulnerabilidades» y «LE4 · Gobernanza, evaluación y
  conocimiento para la salud».
  - Esas denominaciones no aparecen en ninguna de las nueve pestañas.
  - Se recorrieron con todos los desplegables abiertos y el expediente de
    Granada-Zaidín. `EPVSAPanel` no está montado en la aplicación.
- Los nombres oficiales de las líneas tampoco aparecen en ninguna pestaña. La
  biblioteca estratégica de Diagnóstico ofrece el PDF como documento
  («Líneas estratégicas EPVSA»).
- El Plan de Acción rotula como «Línea estratégica» los tres módulos del
  catálogo RELAS: Envejecimiento saludable, Prevención y abordaje de las
  adicciones, y Bienestar emocional y salud mental.
  - La EPVSA solo figura como procedencia de algunos elementos
    (`ActionPlanCatalog.ts`):
    - Bienestar emocional: 13 de 41 elementos.
    - Envejecimiento saludable: 7 de 45.
    - Adicciones: 0 de 30.
  - Todas esas referencias remiten a objetivos de la LE 1 (OE 1.4, OE 1.6 y
    OE 1.7). Las LE 2, LE 3 y LE 4 no aparecen.

### Comprobado con datos de prueba

- Las cinco pruebas de humo de la integración continua, en local.
- La lista de la integración continua: 305 de 305.
- `npm run build`.
- Vistas iniciales y paneles abiertos con los expedientes del repositorio.
- Carga de un perfil sintético en formato Markdown en Perfil de Salud Local:
  se abre la revisión previa, pero guardar exige sesión de Firebase. No se
  guardó nada.
- Descarga de Estadística territorial para Atarfe (INE 18022) contra los
  servicios reales del INE y el IECA, en local y sin escribir en Firestore. La
  descarga avanzó hasta la consulta 21 de 24, pero no terminó en unos 5
  minutos.
  - No se pudieron observar las descargas guardadas, el detalle por bloques ni
    la preparación de una revisión del Perfil.
  - No queda establecido si se trata de lentitud del IECA o de un fallo del
    panel.

### Comprobado con expedientes reales

Nada. La aplicación publicada exige usuario y contraseña de Firebase, y la
sesión no disponía de credenciales.

### Afirmaciones previas no verificadas en esta sesión

Proceden del trabajo realizado el mismo día en otra conversación. Se conservan
como punto de partida, no como hecho comprobado.

- Que con #189 «pasaron 88 pruebas». La integración continua de esa rama falló
  tres veces antes de fusionarse (`8da3268`, `0366def`, `dfaa6e3`). No consta
  qué 88 pruebas se ejecutaron.
- Que las nueve vistas iniciales cabían sin desplazamiento con un expediente de
  prueba.
  - **Confirmado** en cuanto al desplazamiento vertical.
  - No advertía que cuatro pestañas quedaban ocultas en escritorio.
- Que Perfil permite abrir el documento y Gestión y versiones. Con los
  expedientes del repositorio, que no traen Perfil, solo se ofrecen «Incorporar
  un perfil» y «Comprobar PDF original».
- Que en Firestore los expedientes vigentes de Atarfe y Loja conservan dos
  descargas del 18-11-2026 cada uno (Atarfe: 408 y 498 observaciones; Loja: 582
  y 697), con sus fuentes.
- Que el informe de salud de Atarfe es una reconstrucción a partir del texto
  conservado y que su original no está acreditado. También queda por
  distinguir, en Loja, la referencia al documento de la comprobación efectiva
  de su original.

### Inferencias

- La cabecera «Marco estratégico · Estrategia de Promoción de una Vida
  Saludable en Andalucía» no tiene aún correspondencia en el Plan de Acción.
  Ningún módulo se presenta anclado a una línea EPVSA identificable por su
  nombre oficial.
- Fusionar con la integración continua en rojo dejó sin detectar durante cinco
  PRs que la prueba había dejado de comprobar la hidratación.

### Decisiones pendientes del responsable

- Denominación de los módulos del catálogo RELAS en el Plan de Acción, hoy
  «Línea estratégica». Para el responsable, «líneas estratégicas» son las de la
  EPVSA. La propuesta es «Módulo del catálogo RELAS».
- Si se incorpora al Plan de Acción una referencia plegable con las 4 líneas y
  los 10 objetivos oficiales de la EPVSA, indicando a cuáles se ancla cada
  módulo.
- Si se sustituyen las denominaciones no oficiales de
  `StrategicFrameworkRegistry.ts` y `EPVSATranslator.ts` por las de la fuente.
  No son visibles hoy, pero son la base de un traductor que podría volver a
  montarse.

### Hipótesis

- La descarga incompleta de Estadística territorial puede deberse a la
  latencia de las consultas del IECA (la 21 de 24 es una consulta BADEA) más
  que a la interfaz. Para confirmarlo, conviene repetir la descarga con un
  tiempo de espera mayor o consultar el registro de red del panel.

### Pendiente, por orden

1. **Auditoría con expedientes reales**, con la cuenta lectora descrita más
   abajo. Comparar Inicio, Diagnóstico y Perfil en escritorio y en móvil,
   cerrados y abiertos.
2. **Recorridos de punta a punta:**
   - Diagnóstico → Estadística → descargas guardadas → detalle → preparación de
     una revisión del Perfil.
   - Diagnóstico → Gestor documental → catálogo y búsqueda → ficha → original,
     procedencia y revisiones.
   - Perfil → documento completo → originales → versiones y validación.
   - Plan de Acción → líneas y objetivos → indicadores y procedencia.
3. **Lectura directa de Firestore** para verificar las afirmaciones previas:
   descargas guardadas, revisión activa de cada Perfil, originales y huellas
   SHA-256. Solo lectura.
4. **Plan de Acción y «Otras herramientas»** de Diagnóstico: llevarlos a la
   composición de Inicio, con una sola cabecera y bloques plegados por módulo.
5. **EPVSA**, según las decisiones pendientes.
6. **PRs abiertas por revisar:**
   - #169: procedencia y versiones del archivo. Su descripción pide no
     fusionarla sin verificar.
   - #161: cotejo bajo demanda contra Firebase.
7. **Menores:**
   - retirar `tmp-noop.txt`, que se declara a sí mismo residuo;
   - los 15 fallos previos de la suite completa;
   - actualizar las fechas de `README.md` y `ROADMAP.md`, que siguen en
     septiembre.

### Acceso y entorno

- El entorno de sesión en la nube «compas-ng-renovado» es personal y está
  asociado a este repositorio. Su red admite:
  - GitHub Pages: `bhermoso.github.io`;
  - Firebase: `firestore.googleapis.com`, `identitytoolkit.googleapis.com`,
    `securetoken.googleapis.com` y `oauth2.googleapis.com`;
  - INE: `servicios.ine.es` y `www.ine.es`;
  - IECA: `www.ieca.junta-andalucia.es` y `www.juntadeandalucia.es`.
- Credenciales previstas, que introduce el responsable en la configuración del
  entorno y no se registran aquí:
  - `COMPAS_AUDIT_EMAIL` y `COMPAS_AUDIT_PASSWORD`: cuenta de COMPÁS con rol
    `reader` en los ámbitos que se auditen.
  - `COMPAS_FIREBASE_SA_JSON`: cuenta de servicio del proyecto `compas-98dd7`
    con el rol *Cloud Datastore Viewer*, de solo lectura.
- Cualquier modificación de datos en Firestore exige antes:
  - identificar el problema y la revisión activa;
  - preparar el cotejo y una copia recuperable;
  - conservar la distinción entre documentos originales y reconstrucciones.
