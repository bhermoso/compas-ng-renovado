# COMPÁS NG — Contrato del repositorio de actuaciones-tipo

> Estado: CONCEPTUAL. Fecha: 2026-10-20. Actualizado 2026-10-21 (§4 bis).
> Petición del autor (2026-10-20): hay actuaciones comunes o muy parecidas entre municipios (GRAFA, GRUSE, talleres de los CPA, actividades de los Puntos Vuela). Debe existir un repositorio de actuaciones-tipo que se pueda modificar y adaptar a cada municipio.

## 1. Propósito

Evitar redactar desde cero las actuaciones que se repiten entre municipios. Una actuación-tipo es una plantilla; la actuación del municipio es una copia adaptada. Este repositorio sirve a la agenda (`CONTRACT-AGENDA-ACTUATIONS`). No forma parte del Plan de Acción ni del diagnóstico, y no es dato local.

## 2. Actuación-tipo

Recoge solo lo descriptivo y transferible: nombre, código, programa, descripción, tipo de actividad, tema principal, colectivo, etapa vital y grupos de edad. Puede llevar una sugerencia de entorno. Las fichas heredadas pueden llevar además población, línea y objetivo EPVSA atribuidos, recursos, profesionales y frecuencia; al adaptar, esos campos se copian a la actuación, que los edita.

No recoge lo propio del municipio: fechas, responsables, contacto, entidades colaboradoras, participantes, recursos, evidencias ni resultados. Esos datos se rellenan al adaptar.

## 3. Orígenes

**Solo redacción literal — decisión del responsable de 2026-12-14.** El catálogo de acciones-tipo ofrece únicamente acciones de redacción literal presentes en los instrumentos estratégicos que maneja COMPÁS (orígenes `epvsa` y `estrategico`, según la selección del §3 bis). Las heredadas del histórico (`historico`: 125 del catálogo y 32 fichas de Pádul) y las propias (`propia`) dejan de ofrecerse y la ficha de una actuación ya no se guarda como actuación-tipo propia. Sus datos se conservan: las heredadas en `src/domain/agenda/`, porque la estructura de líneas y programas del catálogo procede de ellas, y las propias ya guardadas en el expediente; las actuaciones creadas a partir de unas u otras mantienen su referencia y sus datos. La tabla siguiente describe los orígenes tal como se registraron.

| Origen | Contenido | Estado de la fuente |
|---|---|---|
| `historico` | 125 actuaciones en 15 programas, tomadas del repo histórico (COMPAS-RESCATE-20260514, `index.html:18390–19014`). Solo código y nombre. | Heredado, **no verificado**. Contrastado con `08_Lineas_EPVSA_02abril24.pdf`: 124 de 125 nombres no aparecen en su texto. Se rotula así en la interfaz. |
| `historico` (fichas) | 32 actuaciones con ficha completa, constante `ACTUACIONES_PADUL_2026` del histórico (`index.html:24458–25626`), redactadas para la agenda de Pádul 2026. Conservan descripción, población, etapa de vida, línea y objetivo EPVSA atribuidos, recursos, profesionales, frecuencia, indicador (solo referencia) y base de evidencia citada (solo se muestra). | Heredado, **no verificado**. No se importan trimestre, prioridad, año, meta, responsable ni organización. Su código «codigoEPVSA» no coincide con el del catálogo de 125 (el mismo código designa otra actuación), por eso no se usa como identificador. «Entorno» pasa solo como sugerencia. Son plantillas aparte del catálogo. |
| `epvsa` (13/12/2026) | 326 medidas y acciones de los quince programas de la EPVSA (P01 a P15, versión de 2 de abril de 2024), descargados de la ficha oficial de la Estrategia. Cada una conserva su redacción, programa, número, apartado si lo tiene y página. | **Verificado**: texto literal. Una prueba comprueba que cada medida empieza y termina como en el texto de su programa. |
| `estrategico` (13/12/2026) | 1.113 acciones de otros ocho instrumentos estratégicos del repertorio: ESA 2030 (203), ESCA 2026-2030 (59), PESMA-A 2026-2029 (377), Plan de Personas Mayores 2020-2023 (78), Plan de Salud de la Infancia y la Adolescencia 2023-2027 (135), Marco Estatal de las Soledades 2026-2030 (43 líneas de implementación estatal y 124 orientaciones para CC.AA. y EE.LL.), Plan de Acción de Salud Mental 2025-2027 (53) y Plan de Prevención del Suicidio 2025-2027 (41). Cada una conserva su redacción, su código si lo tiene, su página y el lugar que ocupa en la fuente (línea, eje, objetivo, programa, ámbito). Se ofrecen en la vista «Otros instrumentos estratégicos». | **Verificado**: texto literal; una prueba comprueba el inicio y el final de cada acción contra su fuente. En el Plan de Personas Mayores el PDF no codifica los dígitos: el texto procede del reconocimiento óptico de sus páginas, comprobado letra a letra contra el PDF; 13 medidas cuyos dígitos no se pudieron recuperar no se incluyen. |
| `propia` | Creadas por el equipo desde la ficha de una actuación («Guardar como actuación-tipo»). | Autoría humana del equipo; consta el municipio de origen. |

### Catálogo por línea y programa

Desde el 14/12/2026 cada programa ofrece solo sus medidas literales de la EPVSA (origen `epvsa`). Hasta entonces, el catálogo heredado de 125 actuaciones se ofrecía también ordenado por línea estratégica → programa → actuación (vista «Catálogo EPVSA por línea y programa» del repositorio), con filtros de línea, ámbito, programa y texto. La estructura (4 líneas, 15 programas, ámbito y objetivos estratégicos vinculados a cada programa) procede de `ESTRUCTURA_EPVSA` del histórico (`index.html:18252`, commit 58be063) Contrastada con `08_Lineas_EPVSA_02abril24.pdf`: las 4 líneas y los objetivos OE 1.1 a 1.7 coinciden literalmente; los textos de OE 2.1, 3.1 y 4.1 del histórico estaban resumidos y se sustituyen por los del documento. Los programas, su ámbito, su vínculo con línea y objetivos y las 125 actuaciones no figuran en el documento: son heredados, **no verificados**. Al añadir una actuación del catálogo, la ficha queda indicada con el marco EPVSA y la línea del programa (vínculo único en la fuente). No se rellena el objetivo, porque el programa se vincula a varios, ni el entorno. Es clasificación, no atribución de resultados ni dato local.

El catálogo heredado se ofrece como punto de partida y no como referencia con fuente. Su campo «ámbito» del histórico no asigna entorno. GRAFA, los talleres de los CPA y las actividades de los Puntos Vuela no figuran en él como actuaciones-tipo (solo «Colaboración con Puntos Vuela (Guadalinfo)», `P01-A21`, y «Grupos Socioeducativos (GRUSE)», `P03-A09`): las aporta el equipo.

## 4. Reglas

- **Adaptar copia, no enlaza.** Usar una plantilla crea una actuación nueva. La plantilla no cambia al editar la actuación, y la actuación guarda `templateRef` (id, origen, nombre) solo como referencia de procedencia.
- **El entorno lo decide una persona.** Cada acción-tipo del catálogo trae su entorno (15/12/2026, `src/domain/agenda/actionTypeSettings.ts`): el que fijó el responsable al distribuir las 175 acciones-tipo en Prueba, el expediente laboratorio cuyo resultado consolidado pasa a todos los expedientes. Al añadirla, la persona elige con el botón: «Añadir al entorno …» o «Sin asignar». Ningún entorno se aplica sin ese clic.
- **Sin atribución de resultados.** (Las fichas heredadas muestran el indicador que el histórico les atribuía como referencia; no se copia a la actuación.) La plantilla no declara contribución ni resultado. Puede declarar un objetivo y un indicador como orientación, en forma de vínculo potencial (§4 bis). La relación real entre una actuación y un indicador se establece en el Plan de Acción y no se reparte entre actuaciones.
- **El catálogo heredado no se edita.** Para modificar una de sus actuaciones, se adapta y se guarda como propia.
- **Lo propio de cada municipio no sale de su expediente.** Al guardar como actuación-tipo se descartan fechas, responsables, participantes y resultados (I-ACT-TPL-2).

## 4 bis. Vínculo potencial y vínculo real — actualización autorizada 2026-10-21

Decisión del autor (2026-10-21): una actuación-tipo puede indicar a qué objetivo específico, y a qué indicador de ese objetivo, suele orientarse. Es una hipótesis de diseño del catálogo y no un hecho sobre ningún municipio.

- **Vínculo potencial.** Pertenece a la actuación-tipo. Se identifica por códigos estables del marco (marco, objetivo, indicador opcional), no por coincidencia de texto. Conserva origen y fecha. No indica contribución, magnitud ni resultado. En el catálogo heredado no existe: las atribuciones del histórico siguen siendo «no verificado» y no se convierten en vínculos.
- **Vínculo real.** Pertenece a la actuación del municipio y se establece en el Plan de Acción, por decisión del equipo. Usar una plantilla no lo crea. Cuando la actuación se adopta desde un objetivo del Plan, el vínculo potencial puede ofrecerse como punto de partida, y la persona lo acepta o no.
- **Quién edita.** Solo el autor crea, modifica o retira vínculos potenciales. El resto del equipo los consulta y puede proponer cambios fuera de la herramienta.
- **Dónde viven.** Los vínculos potenciales de las actuaciones-tipo propias se guardan en el expediente, con su copia en Firebase (§5). Compartirlos entre municipios sigue pendiente.
- **Qué no hace el sistema.** No sugiere actuaciones a partir de un indicador ni de un diagnóstico. Muestra las que el autor vinculó, cuando la persona consulta ese objetivo.

## 5. Dónde viven

- Catálogo heredado: código (`historicActuationCatalog.ts`), igual para todos los expedientes.
- Actuaciones-tipo propias: en el expediente del municipio (`actuationTemplates`), con su persistencia y su copia en Firebase.

**Decisión pendiente (autor):** compartir las actuaciones-tipo propias entre municipios exige un almacén común (colección propia en Firebase con sus reglas de acceso) o un fichero de intercambio. Hoy cada expediente conserva las suyas y no hay vía automática para pasarlas de un municipio a otro. No se asume ninguna de las dos.

## 6. Relación con otros contratos

`CONTRACT-AGENDA-ACTUATIONS` (la actuación adaptada es una actuación de agenda), `CONTRACT-ACTION-PLAN-CATALOG` (el repositorio no es parte del Plan de Acción).

## 7. Invariantes

- **I-ACT-TPL-1:** adaptar una plantilla no la modifica.
- **I-ACT-TPL-2:** una actuación-tipo propia no contiene fechas, responsables, contacto, participantes, evidencias ni resultados.
- **I-ACT-TPL-3:** el origen y el estado de la fuente se muestran siempre; lo heredado se rotula «no verificado».
- **I-ACT-TPL-4:** ninguna plantilla asigna entorno, trimestre ni prioridad por sí sola. El entorno de la acción-tipo se aplica solo con el botón que lo nombra (15/12/2026).
- **I-ACT-TPL-5:** un vínculo potencial es una orientación declarada por el autor; no es contribución, no se convierte en vínculo real sin decisión del equipo y no se infiere por texto.

### 3 bis. Qué es una acción-tipo — decisión del responsable de 2026-12-13

Una acción-tipo es una intervención concreta que un municipio o su centro de salud pueden poner en marcha y reconocer. Cumple dos condiciones:
- nombra un formato reconocible (taller, grupo, ruta, campaña, consulta, curso, visita, espacio…) o un programa con nombre propio;
- su ámbito de ejecución es local o comunitario, no la planificación de la Consejería, el SAS o el Ministerio.

Lo que los instrumentos llaman «acción», «medida» o «línea de acción» y es en realidad un objetivo u orientación no se ofrece como acción-tipo. Se conserva en los datos literales (`epvsaProgramMeasures.ts`, `strategicActions.ts`) como referencia del instrumento. La selección (`actionTypeSelection.ts`) la propuso COMPÁS sobre las 1.439 entradas literales y la validó el responsable el 13/12/2026. En la revisión del 14/12/2026 el responsable retiró 20 entradas que eran objetivos u orientaciones o cuya ejecución no es local, y mantuvo cuatro dudosas (EPVSA P01-10, P02-09, P06-27 y P08-31). Quedan 175 acciones-tipo: 125 de la EPVSA y 50 de los demás instrumentos.

Literalidad (comprobación del 13/12/2026). Cada entrada literal, de la EPVSA y de los demás instrumentos, está entera en el texto de su fuente y en el mismo orden; solo la parten los saltos de página (pie, cabecera o recuadro lateral que el PDF intercala). Lo comprueban `tests/epvsa-program-measures.test.ts` y `tests/strategic-actions.test.ts` sobre las 1.439 entradas. Se retiró de cuatro acciones del Marco Estatal de las Soledades el enlace de navegación «índice» que su PDF repite al pie de página.

### 3 ter. Recursos sanitarios de orientación comunitaria — decisión del responsable de 2026-12-14

Los grupos de afrontamiento de la ansiedad (GRAFA) y los grupos socioeducativos (GRUSE) son recursos sanitarios de orientación comunitaria: actividades que el sistema sanitario público ofrece en salud comunitaria y que constan como activos validados en Localiza Salud. Entran en el catálogo como origen propio, `recurso-sanitario`, en la vista «Recursos sanitarios de orientación comunitaria». Más adelante podrán sumarse otros del mismo tipo, como los grupos de deshabituación tabáquica, por decisión del responsable.

- **Fuente del texto.** La actuación-tipo es la ficha de recurso de Localiza Salud del municipio, con su número. Nombre, descripción, temas y condiciones se copian literalmente, erratas incluidas; no se copian teléfonos ni correos. Las fichas se consultaron el 14/12/2026 en la provincia de Granada (`src/domain/agenda/healthSystemResources.ts`).
- **Respaldo.** Cada recurso cita las medidas literales que lo respaldan: GRAFA, la acción del PESMA-A en el programa P.05.01 (p. 138); GRUSE, esa misma acción y las medidas 38, 39 y 40 del programa P03 de la EPVSA (p. 5). Una prueba comprueba que existen y nombran el recurso.
- **Solo donde hay ficha.** El recurso se ofrece en un expediente solo si Localiza Salud tiene su ficha en el municipio, o en uno de los municipios de la mancomunidad, según el código INE. Si el expediente no registra código INE, se usa el de su última descarga estadística, que queda indicado en la vista. Sin ficha, se indica y no se ofrece.
- **Fichas del 14/12/2026 en los municipios de los expedientes.** GRAFA: Atarfe (47600), Alfacar (48317), Churriana de la Vega (63476) y Padul (46037; Localiza Salud repite la ficha con el número 26017). GRUSE: Atarfe (61584), Alfacar (48322), Alhama de Granada (26164), Loja (26157) y Padul (26166). No hay ficha de ninguno en Fuente Vaqueros, La Zubia, Láchar ni Zagra, ni de GRAFA en Loja o Alhama de Granada. La actividad «GRUSE» de Loja (79726) no se usa: no consta identificada de forma participativa ni organizada por el centro de salud.
- **Entorno.** La sugerencia es el entorno sanitario; como en el resto del catálogo, no se aplica sola (I-ACT-TPL-4).

### 3 quater. Catálogo por entorno y área — decisión del responsable de 2026-12-15

- La vista principal del repositorio ordena las acciones-tipo por **entorno** (sanitario, comunitario,
  educativo, laboral) y, dentro de cada entorno, por **área temática**: las diez categorías de la
  priorización ciudadana de Zagra (`THEMATIC_TOPICS`) y cuatro áreas que esas categorías no cubren
  (hábitos de vida en conjunto; soledad no deseada y envejecimiento; activos y participación
  comunitaria; otras áreas de salud). Reúne la EPVSA, los demás instrumentos y los recursos sanitarios
  del municipio; el marco de cada acción sigue en su fuente y su ficha.
- El área de cada acción consta en `src/domain/agenda/actionTypeAreas.ts`, asignada por su texto literal
  y revisada acción por acción. Las vistas por marco (EPVSA por línea y programa, lista, otros
  instrumentos, recursos sanitarios) se conservan.

### Instrumentos sin acciones-tipo

No traen acciones o medidas propias, y por eso no aportan acciones-tipo: el documento de líneas de la EPVSA (líneas y objetivos), su cuadro de indicadores y su informe de seguimiento; la Estrategia de Salud Mental del SNS 2022-2026 (objetivos y recomendaciones); la Estrategia Nacional sobre Adicciones 2017-2024 y su evaluación (objetivos; sus acciones estaban en planes de acción aparte que no están en el repertorio); el Programa OrbiTA (es en sí un programa asistencial); el extracto del Plan Estratégico Nacional para la Reducción de la Obesidad Infantil, y las referencias de apoyo (cuestionarios de la Encuesta Andaluza de Salud y guía de sueño).
