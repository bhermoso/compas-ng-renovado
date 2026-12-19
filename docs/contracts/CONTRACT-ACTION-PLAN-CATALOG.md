# CONTRATO DEL CATÁLOGO TEMÁTICO DEL PLAN DE ACCIÓN

> PA-RELAS-02 · Versión 1.3 — 2026-11-28 (versión 1.2: 2026-11-21; versión 1.1: 2026-11-09; versión 1.0: 2026-09-04)  
> Estado: VIGENTE

## 1. Posición en la cadena

El catálogo solo se consulta después de una selección deliberativa vigente:

`PSL validado → Lectura Estratégica Local → selección del Grupo Motor → módulos temáticos propuestos`

El catálogo no participa en el diagnóstico ni altera retrospectivamente el
Perfil de Salud Local. Tampoco selecciona prioridades.

## 2. Primera versión del catálogo

La versión inicial contiene dos módulos documentados a partir del I Plan Local
de Salud del Distrito Zaidín 2027–2030:

| Módulo | Objetivos generales | Objetivos específicos | Indicadores trazadores |
|---|---:|---:|---:|
| Envejecimiento saludable | 9 | 18 | 18 |
| Prevención y abordaje de las adicciones | 6 | 12 | 12 |

Versión 1.1 (2026-11-09): se añade un tercer módulo, en construcción:

| Módulo | Objetivos generales | Objetivos específicos | Indicadores trazadores |
|---|---:|---:|---:|
| Bienestar emocional y salud mental (versión 0.2) | 7 | 17 | 17 |

Procede de una propuesta de COMPÁS elaborada a partir del I Plan Estratégico de
Salud Mental y Adicciones de Andalucía 2026–2029 (líneas 1, 2 y 5), la
Estrategia de Promoción de una Vida Saludable en Andalucía (objetivos 1.4, 1.6 y
1.7), la Estrategia de Salud Mental del SNS 2022–2026 (líneas 2, 3 y 8) y el
Monitor de bienestar socioemocional de Atarfe 2026.

Versión 0.2 (2026-11-10): cada elemento declara su procedencia
(`CatalogElementProvenance`), contrastada con los textos fuente: **literal**
(reproduce un objetivo o indicador oficial), **adaptado** (parte de un objetivo o
programa concreto con redacción de COMPÁS) o **propio** (redacción de COMPÁS sin
texto oficial equivalente). De 41 elementos (7 objetivos generales, 17 específicos y
17 indicadores), 2 son literales de la EPVSA (indicadores 1.4.5 y 1.6.3).
Se corrigen OE1.3 e I5.2 para que objetivo e indicador midan lo mismo, e I2.2 e
I3.3 para que reproduzcan la redacción de la EPVSA. La procedencia se muestra junto a
cada elemento en el Plan de Acción. Se orienta a la promoción y
la prevención desde el ámbito local; la atención clínica corresponde al SSPA.
Hasta su revisión técnica es una propuesta para deliberación, no un módulo validado.

Procedencia y documentación de apoyo (2026-11-10). Los tres módulos declaran la
procedencia de cada objetivo e indicador (`CatalogElementProvenance`: literal,
adaptado o propio, con la fuente citada) y enlazan los documentos del repositorio
común de documentación de apoyo (`src/domain/strategy/SupportDocuments.ts`): EPVSA,
ESCA y Plan Estratégico Integral para Personas Mayores en Andalucía 2020–2023
(originales en COMPÁS), PESMA-A 2026–2029, Estrategia de Salud Mental del SNS
2022–2026 y Estrategia Nacional sobre Adicciones 2017–2024 (dirección pública). En
envejecimiento saludable y adicciones, el origen directo sigue siendo el Plan Local
del Zaidín, declarado en el módulo y no en cada elemento, porque sus textos se
reutilizan en otros expedientes; la procedencia indica de qué estrategia procede
cada contenido, contrastada con los documentos. El registro
`StrategicFrameworkRegistry` no reproduce fielmente las líneas de esos marcos y no
se usa para la procedencia; su corrección queda pendiente de decisión.

Cada módulo conserva versión, procedencia, códigos y cautelas. La fuente es una
propuesta reutilizable, no evidencia de que sus contenidos sean adecuados para
otro municipio.

## 3. Regla de elegibilidad

Los módulos se muestran siempre como catálogo consultable en el espacio Plan de
Acción. Sus objetivos e indicadores pueden examinarse antes de decidir, pero no
pueden aceptarse, adaptarse o rechazarse todavía.

La revisión de un módulo solo se habilita cuando el Grupo Motor vincula
expresamente una prioridad seleccionada con el identificador estable del módulo.
No se permiten equivalencias por coincidencia textual, inferencia semántica,
puntuación ni expansión automática de palabras clave.

## 4. Revisión humana por elemento

Líneas estratégicas, objetivos generales, objetivos específicos e indicadores nacen en estado
`pending`. El Grupo Motor puede, de forma independiente:

- `accepted`: aceptar la propuesta sin cambios;
- `adapted`: conservar la propuesta y registrar una redacción municipal;
- `rejected`: rechazarla;
- `pending`: mantenerla pendiente.

Una adaptación sin redacción municipal explícita es inválida. La revisión debe
identificar al equipo o Grupo Motor que la registra.

## 5. Trazabilidad y obsolescencia

Cada revisión conserva:

- municipio;
- módulo y versión;
- Lectura Estratégica de origen;
- selección deliberativa de origen;
- escenarios seleccionados que habilitaron la propuesta;
- decisión y adaptación por elemento;
- autoría y fecha de la revisión.

La revisión queda obsoleta si cambia la Lectura Estratégica, la selección, los
escenarios de origen o la versión del módulo. Nunca se migra ni se reaprueba de
forma automática.

## 6. Límites institucionales

Las fuentes y periodicidades de los indicadores son propuestas para validación.
Antes de medir deben cerrarse definición operacional, numerador, denominador,
fuente, desagregaciones, línea base, meta y responsable del dato.

El catálogo no inventa actuaciones ni asigna responsables, plazos, recursos,
presupuestos o compromisos institucionales. Estas decisiones pertenecen al
municipio y son posteriores a PA-RELAS-02.

## 7. Preparación editable previa — actualización autorizada 2026-09-09

La preparación de un borrador puede realizarse antes de la elegibilidad formal.
Se guarda separadamente en `planPreparationDrafts`, por municipio y módulo, y no
alimenta la selección deliberativa, el PAI ni las revisiones formales. Permite
incluir, excluir, modificar o dejar pendientes elementos. Excluir un ascendiente
retira sus descendientes del borrador sin borrar sus decisiones, fichas o actuaciones.

Desde 2026-09-24, `PlanPreparationDraft` puede transportar también:

- `unaddressedNeeds?: UnaddressedNeed[]`, para documentar necesidades diagnosticadas no priorizadas o declarar que todas han quedado incorporadas al Plan de Acción (G-PLS-7);
- `evaluationFramework?: PLSEvaluationFramework`, para preservar preguntas, momentos, responsable y nota de línea base del futuro marco de evaluación del PLS (G-PLS-10).

Estos campos se editan en `PlanPreparationPanel` y viajan a `PlanDocument` cuando se valida o exporta la versión del Plan de Acción. Preparan el consumo posterior por `LocalHealthPlanCompiler`, pero su presencia no convierte la preparación editable en aprobación institucional ni en Plan Local de Salud compilado.

Para El Zaidín (expediente retirado el 2026-11-21, §12) se presentaba la propuesta editorial 92418 en cuatro bloques, con los
18 códigos específicos y sus indicadores originales. El catálogo 3.1 y sus
revisiones se conservan como referencia formal anterior. No se traslada aprobación
entre versiones ni se aplica esta redacción local a otros municipios. La adopción
formal de la nueva versión requiere una integración posterior explícita; esta
entrega habilita preparación y revisión metodológica, no aprobación automática.

## 8. Actuaciones fuera del Plan de Acción — actualización autorizada 2026-10-19

El Plan de Acción lo componen líneas estratégicas, objetivos e indicadores. Las actuaciones y las agendas anuales son un instrumento separado (`CONTRACT-AGENDA-ACTUATIONS`). La ficha del indicador es solo de medición (decisión del responsable, 2026-11-28): definición, instrumento, responsable de la consolidación, línea de base, meta, entregas de datos por periodo y consolidación. Las actuaciones, con responsable, calendario y recursos, se registran en la Agenda y declaran a qué indicador contribuyen; la ficha y el mapa de vínculos las muestran como lectura. Las fichas de actuación anteriores con contenido se conservan como solo lectura. Ninguna actuación recibe una parte del resultado del indicador.

Desde la misma fecha, el Plan sigue la decisión vigente del Grupo Motor: solo se editan y entran en el Plan resultante las líneas adoptadas; las demás, y todas si no hay decisión vigente, quedan para consulta. El catálogo común no lleva hallazgos de ningún territorio; la procedencia territorial se conserva como variante del municipio (Bienestar emocional en Atarfe).

## 9. La EPVSA como módulo y ampliación del catálogo — actualización autorizada 2026-10-21

Decisiones del autor (2026-10-21):

- **La EPVSA es un módulo más.** Sus líneas, objetivos específicos e indicadores entran en el catálogo del Plan de Acción como módulo, con la misma versión, procedencia y cautelas que los demás. Su fuente es `08_Lineas_EPVSA_02abril24.pdf`. El módulo no se rellena con el registro actual de marcos estratégicos, cuyos nombres y objetivos no coinciden con ese documento (decisión pendiente del autor).
- **Ampliación.** Pueden añadirse módulos (por ejemplo, otras líneas temáticas), objetivos, indicadores y actuaciones-tipo vinculadas. Solo el autor lo hace. Cada ampliación conserva versión y procedencia.
- **Dónde vive lo añadido.** En el expediente de cada municipio, con su copia en Firebase. El catálogo del código no se modifica desde la aplicación.
- **Vínculos.** Se establecen por código estable de módulo, objetivo e indicador. Valen las reglas de elegibilidad de §3 y las de vínculo potencial y real de `CONTRACT-ACTUATION-TEMPLATES` §4 bis.
- **Qué no cambia.** Las actuaciones siguen fuera del Plan de Acción (§8). Ver las actuaciones-tipo vinculadas a un objetivo no las incorpora al Plan, ni a la agenda, ni asigna parte del resultado del indicador. El sistema no genera ni sugiere actuaciones.

## 10. Cuatro bloques en Zagra — encargo del autor de 2026-10-28

La línea de envejecimiento saludable de Zagra adopta la estructura vigente del
Zaidín: Edadismo, Soledad no deseada, Autonomía y Participación. Esta adaptación
expresa amplía a Zagra el ámbito de reutilización previsto en §7. Conserva los
18 códigos de objetivos específicos y sus indicadores, con textos referidos al
municipio de Zagra y procedencia identificada. No incorpora las decisiones del
expediente del Zaidín. Las otras líneas de Zagra conservan su estructura.

La versión territorial es `zagra-cuatro-bloques-2026-10-28`. Los cuatro grupos
usan códigos propios `ZAGRA-ENV-OG1` a `ZAGRA-ENV-OG4`, porque los antiguos
`ENV-OG1` a `ENV-OG9` agrupaban contenidos distintos. La edición, el Plan
resultante, la exportación y el esbozo del PLS utilizan la misma estructura.

Si existe un borrador municipal 3.1, se archiva íntegro antes de reagruparlo.
Se conservan las redacciones de objetivos específicos, indicadores, fichas y
actuaciones. La exclusión de un grupo anterior se conserva en sus objetivos
específicos; los nuevos grupos quedan pendientes de revisión. Una versión
desconocida no se transforma automáticamente. Esta operación no valida el Plan,
no sustituye versiones institucionales y no crea actuaciones ni compromisos.


### Compatibilidad y conservación — corrección de 2026-10-30

La misma transformación 3.1 se aplica al preparar la lectura del borrador
territorial de Firebase. Abrirlo no escribe: el coordinador guarda la nueva
versión con su original íntegro en `migration.draft`, dentro de la misma
transacción y con control de versión concurrente. Las revisiones previas siguen
asociadas a su versión de origen; no se reutilizan al iniciar una revisión nueva.
Las cuentas de consulta y administración conservan sus permisos existentes.

La exclusión conserva separadamente la decisión individual y su redacción. Una
reincorporación explícita recupera las adaptaciones; también al reincorporar un
módulo completo. Si el expediente ya fue reagrupado, la recuperación utiliza
exclusivamente su borrador original archivado y no sustituye ediciones posteriores.

Una referencia incompatible no se edita, proyecta ni exporta como la versión
actual. Los nombres de bloque pertenecen a la versión del módulo, no se deducen
de códigos reutilizados. Las salidas comparten el orden editorial y señalan los
bloques pendientes. Las descargas distinguen el borrador actual de la última
versión validada, que se mantiene inmutable.

### Notación visible de envejecimiento saludable — 2026-10-30

En las estructuras de cuatro bloques de Zaidín y Zagra se aplica una jerarquía
común: `ENV-OEST` (objetivo estratégico), `ENV-OGb` (objetivo general del bloque),
`ENV-OEb.n` (objetivo específico) y `ENV-Ib.n` (su indicador).

| Bloque | Objetivo general | Objetivos específicos | Indicadores |
|---|---|---|---|
| 1. Edadismo | ENV-OG1 | ENV-OE1.1 a ENV-OE1.2 | ENV-I1.1 a ENV-I1.2 |
| 2. Soledad no deseada | ENV-OG2 | ENV-OE2.1 a ENV-OE2.7 | ENV-I2.1 a ENV-I2.7 |
| 3. Autonomía | ENV-OG3 | ENV-OE3.1 a ENV-OE3.4 | ENV-I3.1 a ENV-I3.4 |
| 4. Participación | ENV-OG4 | ENV-OE4.1 a ENV-OE4.5 | ENV-I4.1 a ENV-I4.5 |

Son códigos de presentación, no claves de almacenamiento. Los identificadores
originales de objetivos, indicadores y grupos territoriales conservan sus
vínculos con decisiones, revisiones, fichas, instrumentos y actuaciones. No se
sustituyen claves por etiquetas numéricas, pues una etiqueta nueva puede
coincidir con un identificador antiguo de otro objetivo. La correspondencia se
resuelve siempre dentro de la versión del módulo.

Pantalla, controles accesibles, esbozo, instrumentos y exportaciones del borrador
usan la misma notación. Las versiones documentales ya validadas mantienen sus
códigos impresos. La visualización de una ficha guardada puede actualizar sus
etiquetas dentro de la misma versión sin cambiar su texto, sus datos ni la
referencia original; una versión distinta sigue marcada como referencia antigua.
El catálogo original 3.1, Loja y otras líneas mantienen su numeración anterior.

## 11. Plantilla común de dos líneas y envejecimiento en cuatro bloques — 2026-11-04

**Decisión del autor:** la misma herramienta editorial de Plan de Acción que
se prepara en Granada-Zaidín y Zagra debe estar **disponible en cualquier
expediente**, incluidos Loja, Alfacar y municipios creados posteriormente.

El catálogo común presenta dos líneas:

1. Envejecimiento saludable: **Edadismo, Soledad no deseada, Autonomía y
   Participación**, con 18 objetivos específicos e indicadores (2, 7, 4 y 5).
2. Prevención y abordaje de las adicciones: conserva los 6 objetivos generales,
   12 específicos y sus indicadores del módulo 3.1 hasta la revisión expresa
   de esa línea.

**Compatibilidad territorial y procedencia.**

- El Zaidín conservaba la edición final y su versión identificada, incluida la
  redacción municipal y las decisiones ya presentes en el expediente. Esta
  excepción quedó sin efecto con la retirada del expediente (§12).
- Zagra conserva su versión territorial y la migración auditada de 2026-10-28.
- Los demás expedientes usan la plantilla
  `comun-cuatro-bloques-2026-11-04`, con cuatro grupos de identificadores
  internos `COMUN-ENV-OG1..4` distintos de los antiguos `ENV-OG1..9`.
  Los códigos de los 18 objetivos específicos e indicadores originales se
  mantienen, y sus códigos visibles se presentan con la nueva agrupación.
- Se explicita el origen Granada-Zaidín. La redacción general se neutraliza
  territorialmente, sin fabricar datos ni trasladar actuaciones, aprobaciones
  o compromisos de otros municipios.
- Un borrador antiguo 3.1 no se sustituye al abrirlo en COMPÁS. Debe aceptarse
  una acción visible para preparar los cuatro bloques; se archiva el original
  íntegro y se preservan decisiones individuales, exclusiones, adaptaciones,
  indicadores y campos de evaluación. Los cuatro bloques **nuevos comienzan
  pendientes**, sin heredar la aprobación de los anteriores.
- Las versiones desconocidas siguen bloqueadas para edición y exportación
  hasta revisión de compatibilidad. Los planes ya validados permanecen
  disponibles como versiones históricas inmutables.
- El editor, el Plan resultante, las exportaciones y el esbozo del Plan Local
  de Salud consumen la misma estructura. La modalidad territorial conectada
  a Firebase muestra ambas líneas y controla el guardado por cada una.
- Esta ampliación expresa no hace aplicable ningún módulo a un municipio sin
  selección ni validación humana. En todo momento se distingue catálogo,
  borrador y plan validado.

La plantilla nueva solo incorpora estructura, material editorial de catálogo
y reglas de compatibilidad. **No cambia datos ni el estado institucional
de ningún expediente municipal.**

## 12. Retirada del expediente Granada-Zaidín — 2026-11-21

**Decisión del responsable:** Granada-Zaidín se retira de COMPÁS. Esta sección
prevalece sobre las menciones anteriores a ese expediente.

- El I Plan Local de Salud del Distrito Zaidín 2027–2030 sigue siendo el
  **origen declarado** de los módulos de envejecimiento saludable y de
  adicciones (§2). La procedencia se conserva en el catálogo común; no implica
  que el expediente exista en COMPÁS.
- Dejan de aplicarse la propuesta editorial 92418 (§7) y la excepción de la
  edición final del Zaidín (§11). No hay rama territorial del Zaidín: el
  catálogo ofrece a cualquier expediente la plantilla
  `comun-cuatro-bloques-2026-11-04`, y Zagra conserva su versión territorial
  (§10).
- La notación de cuatro bloques (§10) y la jerarquía `ENV-OEST`, `ENV-OGb`,
  `ENV-OEb.n` y `ENV-Ib.n` no cambian.
- Los documentos del expediente retirado permanecen en el historial Git; no se
  copian a ningún otro expediente ni salida.

## 13. Marco de evaluación exigible para validar — decisión del responsable de 2026-11-29

1. Nada que forme parte del Plan de Acción queda sin evaluar. Cada línea tiene su marco de evaluación: preguntas de evaluación, momentos de medición, responsable de evaluación y nota sobre línea base.
2. El Plan de Acción no se valida mientras alguna línea no tenga completas las cuatro piezas. COMPÁS dice en cada línea si su marco está completo, incompleto (y qué le falta) o sin definir, y junto al botón de validar enumera las líneas pendientes y dónde se completan («Líneas e indicadores», «Marco de evaluación de la línea»).
3. Al validar, el marco de todas las líneas se reúne en la versión validada sin descartar ninguno, y queda fijado en ella. La evaluación lee el de la versión validada; para cambiarlo hay que validar una versión nueva.
4. Las versiones validadas antes de esta fecha sin marco se conservan; la vista Evaluación lo dice y explica cómo obtener una versión con marco.
5. **Menús de opción única (decisión del responsable de 2026-12-12).** El marco se elige en menús desplegables de opción única, sin texto libre, y hay tantos como objetivos del Plan: por cada objetivo específico incluido en la línea, uno para la pregunta de evaluación, otro para el momento de medición y otro para la línea base; y uno por línea para el responsable. Las opciones nombran el objetivo y su indicador; la línea base ofrece la registrada en la ficha del indicador, si existe, y el instrumento de su ficha de referencia. El marco está completo cuando cada objetivo incluido tiene sus tres elecciones y hay responsable; incluir un objetivo nuevo lo deja incompleto. Las cuatro piezas del punto 1 se derivan de las elecciones. Un marco anterior escrito en texto libre se conserva como historial y se muestra en solo lectura. Desde el 13/12/2026, por armonía entre expedientes, no cuenta como marco: una línea con objetivos incluidos solo se valida con las elecciones de los menús. La preselección de COMPÁS lo sustituye al aceptarla y lo guarda como marco anterior. Las versiones del Plan ya validadas no cambian.

## 14. Redacción literal y repertorio estratégico — decisiones del responsable de 2026-11-30

El cotejo del 30/11/2026 mostró que ningún objetivo del catálogo reproducía su
fuente: «adaptado» significaba redacción de COMPÁS a partir de una estrategia.
El responsable decide:

1. **Literal.** Todo objetivo del catálogo reproduce literalmente un objetivo, un
   objetivo de programa o una línea de acción de un repertorio estratégico, con su
   referencia exacta. Desaparecen «adaptado» y «propio». El municipio y la población
   destinataria se declaran aparte, sin tocar la redacción.
2. **Sin equivalente, fuera.** Lo que no tiene equivalente literal no entra en el
   catálogo, aunque responda a una conclusión del Perfil.
3. **Repertorio.** Se usan los documentos vigentes y también los caducados, y se
   incorporan a COMPÁS los marcos nuevos. Cada documento se guarda en PDF cuando es
   posible; su texto extraído permite comprobar la literalidad.
4. **Sistema sanitario.** Entran objetivos que comprometen a los servicios
   sanitarios: forman parte de los Planes Locales de Salud, y la ESCA se relaciona
   directamente con la RELAS, los diagnósticos territoriales y la recomendación de
   activos.
5. **Nivel.** Un objetivo puede ocupar en el Plan un nivel distinto del que tiene
   en su fuente; el nivel de origen queda anotado.
6. **Indicadores.** Se usa el indicador literal de la fuente aunque no se publique
   por municipio; en ese caso se prevé una encuesta municipal con el mismo
   instrumento. Cada indicador lleva su ficha de medida: instrumento (nombre,
   autoría, validación en España, punto de corte), fuente, población, momento,
   cálculo y quién recoge el dato.
7. **Envejecimiento.** Los cuatro bloques son una propuesta estructural de COMPÁS;
   sus objetivos e indicadores se buscan en el repertorio.
8. **Expedientes.** Lo guardado en los expedientes que deje de corresponder al
   catálogo nuevo se rechaza.

**Medición en el municipio en el Plan (15/12/2026).** Bajo cada indicador, el Plan de Acción dice
cómo se mide en el municipio, con su ficha de medida: instrumento, población, momento, quién recoge
el dato y, si la correspondencia con el indicador de la fuente no es directa, su límite. Responde a
la revisión crítica de Prueba, que leyó los indicadores literales autonómicos o estatales como no
medibles por un ayuntamiento: lo son con la medida municipal que prevé el punto 6.

El repertorio está en `src/domain/strategy/StrategicRepertoire.ts`. Cada entrada
guarda el texto literal, la referencia y con qué se cotejó: «pdf» (texto extraído
del PDF que conserva COMPÁS, comprobado por `tests/strategic-repertoire.test.ts`) o
«web» (versión pública, pendiente de cotejo con su PDF).

Estado al 30/11/2026: repertorio inicial para la línea de bienestar emocional y
salud mental. Fuentes: PESMA-A, EPVSA, ESCA, Estrategia de Salud Mental del SNS,
Marco Estratégico Estatal de las Soledades y Plan de Acción para la Prevención del
Suicidio. Se incorporan además los PDF del Plan de Acción de Salud Mental
2025–2027, la ENA 2017–2024 y su evaluación.

### 14.1 Bienestar emocional y salud mental, versión 1.0 (30/11/2026)

La línea pasa a la redacción literal. Cada elemento lleva en su procedencia la
entrada del repertorio (`repertoire`) y, si el Plan la coloca en otro nivel que su
fuente, el nivel de origen (`originLevel`). Estructura: objetivo estratégico de la
línea, Estrategia SNS 2.1; siete objetivos generales (EPVSA OE 1.4; Estrategia SNS
2.2.4; Estrategia SNS 2.2; EPVSA OE 1.7; PESMA-A OE05, OE04 y OE10) y dieciséis
objetivos específicos, cada uno con un indicador literal. Cuando la fuente da el
indicador de otro objetivo de la misma materia, el emparejamiento consta en la
procedencia del indicador.

Quedan fuera de la línea, por no tener equivalente literal (§14.2), los objetivos
0.2 de desigualdades de bienestar, tranquilidad, soledad medida con la pregunta del
IBSE, competencias familiares, oferta para grupos sin recursos, formación de agentes
comunitarios, acceso a intervenciones grupales, difusión de la línea 024 y actitudes
estigmatizantes medidas antes y después. Entradas del repertorio sin indicador
literal tampoco entran como objetivo específico: el catálogo exige un indicador por
objetivo.

Códigos: los elementos que conservan su significado mantienen el código (BEM-OG1,
BEM-OE1.1 e BEM-I1.1, IBSE; BEM-OE2.2 e BEM-I2.2, apoyo social; BEM-OE3.3 e
BEM-I3.3, pantallas), de modo que las fichas y valores medidos guardados siguen
asociados. Los demás llevan códigos nuevos (`BEM-L-…`) para no heredar fichas ni
valores de otro significado; la notación visible es posicional (`displayCode`).

Expedientes (§14.8): un borrador 0.2 pasa a 1.0 con el botón «Pasar a la redacción
literal y conservar la versión anterior», que enumera antes lo que se rechaza. Solo
se conserva la decisión de un elemento cuyo código y texto de partida siguen en la
1.0; el resto se rechaza y queda pendiente. El borrador anterior se archiva íntegro
en el historial; el marco de evaluación y las necesidades no abordadas se mantienen.
La variante de Atarfe (procedencia territorial de los objetivos propios) desaparece
con esos objetivos.


### 14.2 Hábitos saludables, versión 1.0 (07/12/2026)

Módulo común `hab-2027-2030`, elegible en deliberación con las mismas reglas
que el resto del catálogo. La redacción es literal y los niveles de origen
figuran en la procedencia. Comprende alimentación, actividad física y sueño
y descanso. Sus seis específicos llevan indicadores andaluces y fichas de
medida con instrumentos VI EAS. [Guía de medición y alcance](../guides/HABITOS-SALUDABLES-MEDICION.md).
La selección de objetivos en una consulta ciudadana no mide sus indicadores.

**Decisión del responsable (07/12/2026): definición de actividad física.** Los
indicadores HAB-I2.1 y HAB-I2.2 reproducen la redacción del informe de
seguimiento de la EPVSA 2024–2025, la más actualizada: «entrenamiento… varias
veces por semana en su tiempo libre» (indicadores 1.2.1 y 1.2.2). No se usa la
del documento de indicadores de 02/04/2024, «ejercicio físico regular o varias
veces por semana». Son definiciones distintas y sus valores no son comparables:
en menores de 16 años, el documento de 2024 da 25,9 % (V EAS 2015/16) y el
seguimiento de 2025, 11,3 % (VI EAS 2023). Una
medición municipal se compara solo con la definición de 2025: categoría 4 de
P.24 (menores) y de P.34a (adultos) de la VI EAS.

**Referencia de evaluación (07/12/2026).** El marco de evaluación de la línea
muestra, sin escribir en el expediente, el objetivo y el indicador literales del
Plan Estratégico de Salud de la Infancia y la Adolescencia de Andalucía
2023–2027 sobre hábitos saludables en el ámbito comunitario y alcance de RELAS
(pp. 66 y 103). Ese plan y el programa ÓrbiTA están cargados en COMPÁS como
documentos de apoyo.

### 14.3 Equidad y reducción de las desigualdades en salud, versión 1.0 (08/12/2026)

- El objetivo estratégico procede de la línea 2 de la ESA 2030 (p. 74). Los
  objetivos generales del catálogo reproducen los OE 2.1, 2.2 y 2.3 de la
  ESCA (p. 86). Los específicos reproducen las líneas de acción 2.1.1,
  2.2.2 y 2.3.3, con los indicadores 2.1.1.3, 2.2.2.1 y 2.3.3.1
  de la tabla 32 (p. 100). Cada elemento identifica su nivel de origen
  cuando cambia.
- Las fichas proponen instrumentos y cálculos para el seguimiento. Los
  indicadores de la ESCA miden realización. El ámbito de cada medición
  debe declararse. Un resultado por UGC o EAP conserva ese ámbito, incluso
  cuando se consulte desde un expediente municipal. El marco de evaluación
  del Plan debe explicitar qué evidencia permitiría examinar si disminuyó
  una brecha. La línea no fija valores de partida, metas ni responsables
  municipales.
- En Priorización una recomendación o prioridad propia puede adoptarse con
  o sin vínculo a la línea. El Plan muestra qué prioridades desarrolla
  cada línea adoptada. El vínculo expreso habilita su preparación, conforme
  al §3. La línea entra en «<Municipio> elige» según la modalidad del §15.
- Cada registro de una decisión usa el instante del registro para
  identificarla y conserva por separado la fecha que el Grupo Motor indica
  como fecha de sesión. Las consultas y los vínculos del Plan se comprueban
  frente a esa decisión. Las nuevas versiones validadas del Plan conservan
  su referencia. Si la decisión deja de estar vigente, el Plan avisa y
  conserva la versión validada para su consulta. Las versiones anteriores
  sin esa referencia siguen disponibles.

### 14.4 Envejecimiento saludable y adicciones. Literalidad del circuito (08/12/2026)

- Envejecimiento y adicciones pasan a `literal-1.0`. Se conservan el
  identificador y la denominación de navegación de cada línea. Envejecimiento
  conserva sus cuatro bloques editoriales. La redacción que se selecciona
  procede del repertorio y se presenta junto a su referencia exacta.
- Envejecimiento toma el objetivo estratégico de la ESA 2030, LE 1, objetivo 3.
  Los objetivos de sus bloques proceden de la ESA y del I Plan para personas
  mayores en Andalucía. Los indicadores proceden de ese plan y del Marco
  Estatal de las Soledades. Adicciones toma sus objetivos de la ENA
  2017–2024 y del PESMA-A, con indicadores del PESMA-A. Las fichas explican
  los límites de las correspondencias parciales y el ámbito de medición.
- Se usan identificadores nuevos para objetivos e indicadores cuyos textos
  han cambiado. Los borradores anteriores siguen consultables y el paso al
  catálogo literal se guarda por decisión expresa. Solo se trasladan
  elecciones sobre elementos con el mismo código y texto fuente. Se conserva
  el borrador íntegro, su marco de evaluación y sus necesidades no abordadas.
  Las fichas históricas y las versiones validadas conservan sus referencias.
- El Grupo Motor vincula prioridades a líneas en Priorización. La opción
  muestra el nombre de navegación, el literal estratégico y la fuente.
  El Plan permite incorporar o excluir los textos del repertorio y conserva
  las referencias en su versión de pantalla y en el documento.
- Las consultas nuevas conservan la modalidad y el literal de la línea.
  Si el Grupo Motor priorizó líneas, se eligen sus objetivos generales y
  específicos. Cada elección computa como apoyo a la línea correspondiente.
  En elección popular se pueden marcar líneas y objetivos. Los indicadores
  documentan la preparación y quedan fuera de las preguntas ciudadanas.
  La nueva estructura se guarda con el diccionario. Las consultas anteriores
  quedan como histórico con sus preguntas, columnas y resultados.

## 15. «<Municipio> elige» — encargo del responsable de 2026-12-07

**Decisión del responsable (07/12/2026).** Cada expediente tiene, dentro del
Plan de Acción, un espacio «<Municipio> elige» (Loja elige, Alfacar elige,
Atarfe elige…). Presenta los resultados, conclusiones y recomendaciones del
Perfil de Salud Local vigente y la consulta ciudadana sobre líneas, objetivos
generales y objetivos específicos del Plan. La recogida se hace en REDCap
mediante un proyecto del Gestor de Encuestas. El espacio informa y apoya al
Grupo Motor.

- **Perfil.** Se muestran las cifras clave, la lectura de conjunto, las
  conclusiones y las recomendaciones, estas agrupadas por Conocer, Contrastar y
  Abordar, con el texto literal del Perfil vigente. En una revisión validada se
  omiten las propuestas que el equipo técnico descartó (Art. 16 ter). Si la
  revisión no está validada, el espacio lo dice. COMPÁS no resume ni completa
  el Perfil.
- **Oferta.** La consulta incluye siempre todo el catálogo: todas las líneas,
  con todos sus objetivos generales y específicos (decisión del responsable de
  2026-12-19, que sustituye a la oferta de solo las líneas adoptadas). Es una
  consulta ciudadana y no selecciona módulos para el Plan, por lo que no
  contradice el §1. Con una priorización vigente del Grupo Motor, la consulta
  la cita y no exige más; sin ella, exige la aprobación del Perfil vigente por
  el Grupo Motor. Con una priorización que ya no está vigente no se prepara. Los textos
  son los del catálogo en su versión municipal.
- **Implicación.** Elegir un objetivo específico implica elegir su objetivo
  general y la línea; elegir un general implica la línea. Quitar una línea o un
  general quita lo que depende de ellos. El cuestionario REDCap lo refleja con
  lógica de ramificación y el recuento lo aplica a cada respuesta completa.
  Con una sola línea o con líneas previamente priorizadas por el Grupo Motor,
  no se pregunta por la línea en las consultas nuevas.
- **Presentación en REDCap.** Al preparar la consulta se fija lo que se
  presenta del Perfil, y el diccionario lo incluye como campo descriptivo al
  principio del instrumento: la misma portada, cenefa de logos, cifras clave,
  lectura de conjunto, conclusiones y recomendaciones. Es HTML con estilos en
  línea; los logos se cargan desde la web publicada de COMPÁS. Si después
  cambia el Perfil vigente, el Gestor lo avisa y permite preparar una consulta
  nueva; la anterior se conserva con lo que presentó.
- **Selección y diccionario (precisión del responsable, 07/12/2026).** En el
  Plan de Acción, «<Municipio> elige» presenta la oferta como un árbol: líneas,
  objetivo estratégico, objetivos generales y objetivos específicos con su
  indicador. Una consulta nueva parte sin marcas: el equipo técnico marca lo
  que se pregunta, y la implicación se aplica también aquí. Rectifica la
  precisión del 07/12/2026, que lo traía todo marcado.
- **Propuesta de partida (decisión del responsable, 09/12/2026).** Sin
  priorización, la consulta ofrece todas las líneas y objetivos, con la
  presentación del Perfil y una propuesta realista para un primer Plan Local
  de Salud estratégico, ajustada a la información disponible; marcarlo todo
  de entrada no lo es. La propuesta procede de la tabla de correspondencias
  del §15 bis (decisión del responsable, 09/12/2026). El botón «Generar el
  diccionario REDCap» guarda la consulta con lo elegido y descarga el CSV. Los
  indicadores acompañan a los específicos y no se preguntan. Una consulta sobre
  parte de la oferta sigue vigente mientras sus textos coincidan con los de la
  oferta; vale la última generada, y las anteriores se conservan como registro.
  Sin permiso de edición o con la consulta bloqueada, el botón no actúa y dice
  por qué.
- **Gestor de Encuestas.** Lleva a elegir y generar en el Plan, ofrece de nuevo
  el diccionario de la consulta vigente, guarda el enlace público de la encuesta y lee la exportación CSV
  con nombres y valores brutos. Cuenta solo registros completos; una respuesta
  completa sin marcas es una abstención; los duplicados bloquean el recuento.
  Se conservan con el expediente la consulta, el recuento agregado, las
  observaciones revisadas y la huella SHA-256 del CSV.
- **Alcance (confirmado por el responsable el 07/12/2026).** La consulta
  informa al Grupo Motor y no decide hasta que el Grupo Motor da por bueno el
  Plan de Acción que resulta de ella. El recuento no modifica borradores,
  prioridades ni el Plan. Las
  consultas por línea de la sección siguiente siguen siendo el cauce para
  incorporar objetivos al borrador. Si cambian la priorización o el catálogo,
  la consulta guardada queda como registro no vigente.
- **Modalidades (decisión del responsable, 07/12/2026).** Se mantienen las
  dos, según el municipio: (a) Plan de preselección del Grupo Motor más
  consulta popular, cuando el expediente tiene una priorización vigente;
  (b) Plan de elección popular tras la aprobación del Perfil por el Grupo
  Motor, cuando no la tiene.
- **Aprobación del Perfil por el Grupo Motor (decisión del responsable,
  07/12/2026).** Se registra en «Priorización», junto a la decisión del Grupo
  Motor: revisión del Perfil aprobada, fecha de la sesión, acta o referencia
  opcional, quién la registra y cuándo. Solo se aprueba una revisión validada
  por el equipo técnico, y la aprobación vale para esa revisión. Retirarla la
  conserva en el historial. Sin una aprobación en vigor del Perfil vigente, la
  consulta de elección popular no se prepara; la consulta guardada anota en qué
  aprobación se apoya.
- **Estética.** Portada como la de inicio, con la cenefa de logos y el contrato
  visual: blanco y grises, separadores finos, el azul institucional como único
  acento.

### 15.1. Zagra elige — elección ciudadana abierta (17/12/2026)

Decisión expresa del responsable: ofrecer **todas** las líneas del catálogo de
COMPÁS, incluidas las no priorizadas, todos sus objetivos generales y
específicos, y las parejas literales revisadas de la propuesta del 17/12.
Si el mismo objetivo literal ya existe en una línea, se conserva su código y
se muestra la ficha de indicador revisada, sin duplicar la pregunta. El
cuestionario incluye la oferta completa; no se recorta al modificar las ocho
marcas de trabajo del Plan y de Proceso. La ciudadanía elige libremente.
La aprobación registrada del Perfil vigente habilita esta modalidad, aun si
hay una priorización anterior. No modifica la decisión del Grupo Motor ni
valida el Plan. La fecha de aprobación del Perfil y la fecha de adopción de
las líneas son acuerdos distintos. La consulta anterior queda en el historial;
la nueva oferta se utiliza en Elige, REDCap y Gestor de Encuestas.

## 15 bis. Tabla de correspondencias entre recomendaciones y líneas — decisión del responsable de 2026-12-09

La propuesta de partida de «<Municipio> elige» se apoya en una tabla de
correspondencias. Desde el 19/12/2026 la declara COMPÁS (§22); el responsable
puede corregirla.

- **Qué relaciona.** Cada fila une una recomendación del Perfil vigente con una
  línea del catálogo y, si procede, con objetivos específicos de esa línea.
  Una fila sin objetivos propone solo la línea.
- **A qué se refiere.** La tabla pertenece a una revisión concreta del Perfil.
  Una revisión nueva necesita su propia tabla.
- **Estado y autoría.** Se guarda como borrador o validada, con quién la
  registra y cuándo. Cada cambio añade una tabla nueva al historial del
  expediente; las anteriores se conservan.
- **Aplicación.** Solo se aplica la última tabla de la revisión vigente, y solo
  si está validada. Se aplica a las recomendaciones que muestra el Perfil
  vigente (en una revisión validada, las elegidas por el equipo técnico) y
  dentro de las líneas que se ofrecen: todas sin priorización, las adoptadas
  con priorización vigente.
- **Propuesta, no decisión.** Una consulta nueva parte de la propuesta. Cada
  marca propuesta indica de qué recomendación procede. El equipo técnico la
  cambia antes de generar el diccionario, y la ciudadanía elige con libertad.
  Sin tabla validada, la consulta parte sin marcas y lo dice.
- **Pendiente.** Indicar en la presentación de REDCap de qué recomendación
  procede cada elemento propuesto.

## Consultas de objetivos del Plan en el Gestor de Encuestas

- En «Líneas e indicadores», «Consulta en línea» muestra la vista previa interactiva de la línea adoptada. Usa las preguntas y opciones del diccionario REDCap. Si hay una consulta vigente pendiente de incorporar, se muestra la más reciente. Desde la vista se abre la misma consulta o la preparación de esa línea en el Gestor. Las marcas de prueba se quedan en la vista previa.
- Se prepara una consulta por línea adoptada a partir de una priorización vigente del Grupo Motor. Se guarda la referencia a esa decisión, la versión y los textos del catálogo utilizados. La papeleta permite marcar todos los objetivos generales y específicos que la persona considere oportunos. Los específicos aparecen bajo el general elegido. Los indicadores están vinculados a los específicos del catálogo y se trasladan con ellos al borrador.
- El Gestor genera el CSV del diccionario al guardar las opciones elegibles y su identificador de consulta. Los mínimos de votos y respuestas completas se fijan en la misma consulta antes de recoger respuestas. El Gestor habilita el retorno cuando se guardan las reglas. Las reglas no cambian el CSV ni su identificador. Puede fijarse un máximo de específicos para la propuesta agregada. Si el máximo queda vacío, se proponen todos los que alcanzan el mínimo. Un empate que cruza el límite requiere una resolución del Grupo Motor documentada.
- COMPÁS lee la exportación CSV de REDCap con nombres y valores brutos. El identificador del instrumento debe corresponder al de la consulta. Los duplicados y los específicos marcados sin su general bloquean el recuento. Los registros incompletos quedan fuera. Una respuesta completa sin selecciones cuenta como abstención para el mínimo de participación. Las consultas guardadas con el formato anterior conservan sus reglas.
- La vista previa muestra votos, observaciones y propuestas por nivel. Un cambio de prioridades o del catálogo impide incorporar ese retorno. Los resultados se incorporan al borrador tras revisión humana. Un general propuesto sin específicos queda pendiente de concretar. Se pueden dejar fuera en el mismo paso los demás objetivos pendientes de esa línea. Una decisión anterior de exclusión o un borrador de versión incompatible requieren revisión separada.
- La consulta, el resultado agregado y la huella SHA-256 del CSV se conservan con el expediente. El CSV original y los identificadores de los registros quedan en la custodia del proyecto de encuesta. Los resultados se aplican una vez y el Plan conserva su validación por separado.
- El marco de evaluación se presenta después de los objetivos. Ofrece preguntas y momentos editables y permite recuperar valores de partida ya registrados en fichas municipales compatibles. Un texto de partida expresa una propuesta al equipo. Su elección queda registrada en el borrador mediante una acción explícita.

## 16. Preparación de la deliberación sobre objetivos

Antes de solicitar la decisión al Grupo Motor, el equipo técnico puede preparar
una propuesta breve para las líneas que se van a deliberar. Se parte del Perfil
identificado, la decisión anterior y su vigencia, la participación disponible
y los activos contrastados. Cada candidatura indica su justificación local,
la versión del catálogo y el objetivo específico. La pantalla resuelve el
general del que depende y muestra ambos textos literales. Un objetivo
condicionado identifica qué recurso, compromiso o medida falta confirmar.

La propuesta se conserva con la presentación de Proceso y se consulta también
en Plan de Acción → Líneas e indicadores. Es material de deliberación. La
adopción de líneas, la selección de objetivos y la consulta ampliada se
registran por sus procedimientos ordinarios. Los indicadores y su medición
se cierran técnicamente. Tras un cambio de Perfil se pide cotejar la propuesta
completa; tras un cambio de versión del catálogo se señala el objetivo afectado.

La sesión comprueba a quién representan los participantes y qué perspectivas
faltan. El Grupo Motor puede decidir en sesión con una motivación explícita,
recabar aportaciones de colectivos concretos o ampliar la consulta a la
ciudadanía y profesionales. En los tres casos se documenta qué objetivos se
eligen o aplazan y por qué. La decisión municipal puede diferir en cada
expediente. Las herramientas de preparación y comprobación son comunes.

Cuando un expediente requiere un ajuste del procedimiento, se comprueba en un
segundo expediente si el mismo ajuste debe estar disponible. Las mejoras de
método se incorporan al flujo común y se prueban sin copiar los datos ni las
decisiones de un municipio a otro.

## 17. Preselección de COMPÁS en Priorización y en el Plan de Acción — decisión del responsable de 2026-12-12

COMPÁS ofrece una preselección en cada paso de la cadena que va del Perfil al
Plan de Acción. Una persona la acepta tal cual o la cambia. Una decisión del
Grupo Motor la sustituye.

- **Perfil.** Sin paso de elección desde el 18/12/2026: las conclusiones y
  recomendaciones se aceptan con la validación técnica (metodológico Art. 16 ter,
  v3.5.0).
- **Priorización.** Sin decisión vigente del Grupo Motor, COMPÁS preselecciona
  líneas y objetivos. Aplica la tabla de correspondencias validada (§15 bis) a
  las recomendaciones del Perfil vigente que el equipo técnico no ha
  descartado; COMPÁS no infiere la relación. Sin tabla validada no hay
  preselección y la pantalla lo dice; la tabla se declara y valida en la misma
  pantalla. Con una decisión del Grupo Motor (soberana o ampliada) no se
  presenta preselección, aunque se tomara sobre otra revisión del Perfil: esa
  decisión no caduca, se confirma o se actualiza sobre el Perfil vigente.
  Aceptar la priorización COMPÁS exige que no haya ninguna decisión registrada;
  nunca sustituye una.
- **Aceptación.** «Aceptar la priorización COMPÁS y generar Plan de acción»
  registra la decisión con la modalidad «Priorización COMPÁS aceptada», el
  nombre de quien la acepta, la fecha, la tabla aplicada y los códigos
  preseleccionados. Las líneas preseleccionadas quedan adoptadas. Se retira y
  se restaura como cualquier decisión, con historial, y una decisión posterior
  del Grupo Motor la sustituye.
- **Plan de Acción.** Para cada línea adoptada que no tenía borrador, COMPÁS
  crea uno completo: objetivo estratégico, objetivos generales y específicos
  preseleccionados, el indicador de cada objetivo específico y la herramienta
  de medición de cada indicador. La herramienta es el instrumento de la ficha
  de referencia del indicador o, si no tiene ficha, su fuente propuesta. Lo no
  preseleccionado queda excluido y se puede volver a incluir. Una línea que la
  tabla relaciona sin precisar objetivos entra entera. Un borrador que ya
  existía en la misma versión del catálogo se conserva sin cambios. Uno de
  otra versión, que no se puede editar, pasa al historial de borradores del
  expediente, como al pasar a la redacción literal, y lo sustituye el
  preseleccionado. Priorización solo trata líneas y
  objetivos; los indicadores y las herramientas pertenecen al Plan de Acción.
- **Validación.** El Plan preseleccionado se revisa y se valida por el
  procedimiento ordinario. La preselección no valida nada.

## 17 bis. La propuesta de COMPÁS es parte del Plan de Acción, no priorización — decisión del responsable de 2026-12-19

- **Cadena.** Conclusiones del Perfil → recomendaciones del Perfil (que parten de las conclusiones) → priorización → Plan de Acción. Las recomendaciones no se presentan como «priorización técnica» ni como «propuestas»: son lo que recomienda el Perfil.
- **Priorización** es del Grupo Motor: elección soberana de las líneas del Plan (Bienestar emocional y salud mental en Atarfe), o ampliada con una consulta popular, que puede ser temática (Zagra) o sobre el catálogo («<Municipio> elige»).
- **Propuesta de COMPÁS.** Lo que el §17 llamaba «priorización COMPÁS» es un borrador del Plan de Acción que COMPÁS deriva de las recomendaciones mediante la tabla de correspondencias; si el Grupo Motor ya ha priorizado, parte de sus líneas. Se muestra y se acepta en Plan de acción («Propuesta de COMPÁS»), y Priorización solo remite a ella. Al aceptarla, el expediente conserva el registro técnico que genera el Plan (modalidad «compas»), rotulado «Propuesta de Plan de Acción de COMPÁS aceptada», y una decisión del Grupo Motor lo sustituye.
- **Mapeo y recomendación de activos, siempre.** La propuesta de COMPÁS incluye siempre, en Bienestar emocional y salud mental, el objetivo general BEM-L-OG4 con sus específicos BEM-L-OE4.1 (mapeo) y BEM-L-OE4.2 (recomendación de activos), aunque ninguna recomendación los cite: la distancia entre recursos y activos de Localiza Salud es trabajo de todo Plan. Si la línea entra entera, ya los incluye.
- **Presentación de Proceso.** Tras conclusiones y recomendaciones: la propuesta de Plan de COMPÁS (de las recomendaciones a las líneas y su mapa de objetivos), los dos caminos para validar el Plan (soberano o «<Municipio> elige») y las decisiones de la sesión.

## 18. Una propuesta de COMPÁS para seleccionar en cada paso — decisión del responsable de 2026-12-12

En todos los expedientes, cada paso de la cadena del Perfil al Plan de Acción
llega con una propuesta de COMPÁS que se acepta en un clic o se cambia antes.
Todo se registra con autoría y fecha y se puede deshacer.

- **Tabla de correspondencias.** No llega propuesta: la declara y valida el
  responsable, recomendación por recomendación (§19, 13/12/2026). Los pasos
  siguientes parten de ella.
- **Objetivos de las líneas adoptadas por el Grupo Motor.** Mientras una
  línea adoptada no tenga decisiones, ofrece «Aceptar preselección COMPÁS» con
  los objetivos que la tabla validada relaciona con las recomendaciones
  vigentes; entran con su indicador y el resto queda excluido.
- **Marco de evaluación.** Los menús sin elección muestran la preselección
  (pregunta del semáforo, cierre de cada año del Plan, línea base de la ficha o
  primera medición, coordinación del Grupo Motor) y «Aceptar preselección
  COMPÁS» la registra sin tocar lo ya elegido.
- **Necesidades no priorizadas.** COMPÁS propone, para seleccionar, una por
  cada recomendación vigente que la tabla validada no relaciona con ninguna
  línea adoptada; su justificación recoge solo la recomendación y la decisión
  con su fecha.
- **Asistente en Inicio.** Inicio reúne lo que queda por decidir en el
  expediente vigente: la elección del Perfil (aceptar su preselección, o elegir y
  descartar una a una en el mismo paso con el menú de elección, mientras el Perfil
  no esté validado; 13/12/2026), su validación técnica, el paso del Perfil al Plan y la validación del Plan. «Aceptar
  las propuestas de COMPÁS» calcula y guarda de una vez, en una sola escritura,
  sobre la tabla de correspondencias validada por el responsable, la priorización COMPÁS si no
  hay ninguna decisión registrada, los objetivos preseleccionados de las líneas
  adoptadas sin decisiones, el marco de evaluación preseleccionado y las
  necesidades no priorizadas propuestas. Antes de guardar enumera lo que hará.
  No sustituye una decisión del Grupo Motor, aunque se tomara sobre otra revisión
  del Perfil: en ese caso se detiene y remite a Priorización. No valida el Perfil
  ni el Plan; ofrece sus botones de validación por separado. Sin tabla validada
  se detiene en ese paso y remite a Priorización (13/12/2026).

## 19. La tabla de correspondencias la declara el responsable — decisión del responsable de 2026-12-13 (§19.1 y §19.2 sustituidos por el §22 el 2026-12-19)

Sustituye la preselección de líneas y objetivos del 12/12/2026 y la tabla
general de correspondencias (§20). Rige para cualquier expediente.

19.1 Sin heurística. COMPÁS no deduce del texto de las recomendaciones a qué
línea u objetivo del catálogo corresponden: ni por las palabras de su
encabezado, ni por las de su contenido, ni para decidir si una recomendación es
de método o nombra un eje de desigualdad.

19.2 Declaración. La tabla de correspondencias (§15 bis) llega vacía. El
responsable relaciona cada recomendación del Perfil vigente con las líneas del
catálogo que justifica y, si procede, con sus objetivos específicos, y la
valida. Una recomendación sin línea marcada no se relaciona con el catálogo. La
perspectiva de reducción de las desigualdades la aplica quien declara la
tabla, marcando la línea de Equidad o los objetivos de equidad que procedan.

19.3 Información junto a cada línea. La tabla muestra el texto completo de cada
recomendación y, junto a cada línea, los activos de Localiza Salud del
municipio con validación declarada que le corresponden según la tabla declarada
y versionada «temática de Localiza Salud → línea» (`lineProposalSources.ts`,
versión 1.0.0). Es información para decidir: no marca nada.

19.4 Lo que se deriva de la tabla. Con la tabla validada, la priorización
COMPÁS (§17), los objetivos de las líneas adoptadas, el marco de evaluación y
las necesidades no priorizadas (§18) se derivan de lo declarado y se aceptan o
no como hasta ahora. Sin tabla validada no hay priorización COMPÁS y el
asistente de Inicio se detiene en ese paso.

19.5 Límites. Una decisión del Grupo Motor no se sustituye nunca (§17). La
correspondencia es un criterio de planificación; no acredita que un objetivo o
un activo vaya a producir efecto alguno.

## 20. Tabla general de correspondencias — retirada el 2026-12-13

La tabla general del 12/12/2026 relacionaba cada objetivo del catálogo con
temas buscados en el texto de las recomendaciones. Se retira por la decisión
del §19: ningún expediente aplica una tabla que no haya declarado el
responsable. Las tablas propias ya validadas de los expedientes se conservan.

20.6 Revisión nueva del Perfil en Inicio (13/12/2026). Cuando el expediente tiene una
revisión del Perfil creada a partir de la vigente y todavía no vigente, el asistente
de Inicio la presenta como primer paso, con lo que trae marcado para revisar, y
propone «Establecer como vigente». Al aceptarla, la revisión pasa a vigente sin
registrar ninguna elección: sus conclusiones y recomendaciones se eligen después, en
el paso «Elección del equipo técnico», una a una o aceptando la preselección
(corrección del 13/12/2026). La revisión anterior se conserva y se puede volver a ella en «Gestión y
versiones». La validación técnica sigue siendo un paso aparte.

## 21. Recorrido asistido del expediente — decisión del responsable de 2026-12-13

Inicio presenta el recorrido completo del expediente vigente, en el orden del
ciclo: Informe sobre la situación de salud; revisión nueva del Perfil, si la hay;
elección del equipo técnico; validación técnica del Perfil; del Perfil al Plan de
Acción; validación del Plan de Acción; Plan Local de Salud; implantación;
evaluación. Señala el siguiente paso pendiente.

21.1 Ningún paso pendiente queda sin salida. Donde el recorrido se interrumpe por
falta de información o de una decisión, el paso dice qué falta y ofrece cómo
avanzar, por este orden de preferencia:
- la propuesta de COMPÁS, para aceptarla en un clic;
- la herramienta para decidir en el mismo paso: el menú de elección del Perfil y
  la tabla de correspondencias se declaran y validan en Inicio;
- el acceso a la pantalla donde se resuelve: incorporar el Informe o el Perfil,
  revisar el documento, confirmar o actualizar la decisión del Grupo Motor,
  validar el Plan, abrir el Plan Local de Salud, el catálogo de actuaciones-tipo
  o la evaluación.

21.2 Un paso que depende de otro anterior lo dice y lleva a ese paso.

21.3 Sin permiso de edición, el recorrido lo indica: para registrar hace falta
recuperar el expediente compartido con permiso de edición.

21.4 Límites. El recorrido no decide por nadie: no elige propuestas del Perfil sin
que se acepte la preselección, no declara la tabla de correspondencias, no
sustituye una decisión del Grupo Motor y no valida el Perfil ni el Plan.

### 21 bis. Una sola fuente de estado — 2026-12-15

- El paso «Validación del Plan de Acción» de Inicio usa la misma comprobación que el Plan de Acción:
  si la última versión validada se basó en otra decisión del Grupo Motor, el paso queda pendiente y
  ofrece revisar y validar el Plan. El Plan Local de Salud, que se compone con esa versión, también.
- El paso «Validación técnica del Perfil» comprueba la estructura del Art. 16 quater y 17 ter por el
  rótulo de cada parte: las páginas de datos 2 a 5 en el texto (la portada y «Salud y bienestar» se
  componen también con los resultados) y los apartados del cuerpo, con «Convergencias y
  divergencias» omitible. Si falta alguno, lo nombra y no ofrece validar; se completa en una revisión
  nueva. Un Perfil ya validado con la estructura incompleta lo muestra en Inicio (corrección del
  15/12/2026: el primer criterio, seis rótulos y siete números, avisaba de Perfiles bien construidos).
- Origen: revisión crítica de Prueba del 15/12/2026, que encontró Inicio «8 de 8» con el Plan
  pendiente de revalidar y un Perfil de cinco apartados validado sin aviso.

## 22. La tabla de correspondencias la declara COMPÁS — decisión del responsable de 2026-12-19

Sustituye el §19.1 y el §19.2. Rige para cualquier expediente.

22.1 Quién la declara. COMPÁS declara la tabla de correspondencias (§15 bis)
de cada revisión del Perfil: relaciona cada recomendación con las líneas del
catálogo que justifica y, si procede, con sus objetivos específicos.

22.2 Dos vías, comparadas.
- **Razonada.** Claude lee cada recomendación de la revisión y la relaciona
  con líneas y objetivos, con el motivo escrito; las recomendaciones que deja
  sin línea llevan también su motivo. Se conserva versionada en el código
  (`compasCorrespondence.ts`, `DECLARED_CORRESPONDENCES`), por municipio y
  revisión del Perfil.
- **Diccionario versionado.** Términos declarados por objetivo del catálogo
  (versión 1.0.0), aplicados al texto completo de cada recomendación. Cada fila
  muestra el término que la justifica. No usa palabras sueltas de uso general.
- Con razonada, se aplica la razonada y se muestran sus diferencias con el
  diccionario. Sin razonada, se aplica la del diccionario.

22.3 Aplicación directa. La tabla de COMPÁS se aplica como validada, firmada
«COMPÁS (razonada)» o «COMPÁS (diccionario 1.0.0)». No espera validación.

22.4 Corrección. El responsable puede corregirla en la propia tabla: marca o
desmarca y valida. Su tabla para esa revisión sustituye a la de COMPÁS y se
conserva con historial.

22.5 Cuándo es pertinente. COMPÁS la declara cuando hay una revisión vigente
del Perfil sin tabla propia, cuando no hay decisión vigente del Grupo Motor
(priorización COMPÁS, §17) y al preparar «<Municipio> elige» (marcas de
partida).

22.6 Límites. Se mantienen el §19.3 a §19.5: la tabla muestra los activos de
Localiza Salud junto a cada línea, no sustituye una decisión del Grupo Motor y
es un criterio de planificación que no acredita efecto alguno.

## Acuerdo municipal de Zagra (17/12/2026)

La versión municipal `zagra-acuerdo-2026-12-17-v1` es independiente de los
módulos históricos del catálogo. La estructura aprobada (2 líneas, 4 objetivos
generales, 8 específicos y sus 8 indicadores literales) se conserva en
`ZagraApprovedPlanDefinition.ts`, fuente única para el árbol, presentación y
documento de Plan. No se aplica Zagra elige ni se generan objetivos adicionales.
En Plan resultante, la persona responsable revisa los menús de evaluación de
cada indicador y confirma personalmente la validación técnica; no hay
validación automática. Se requiere perfil técnicamente validado, decisión
vigente y escritura confirmada en el expediente compartido. El acta de la sesión
queda pendiente de incorporación. Los valores basales y metas no acordados
permanecen pendientes; los documentos históricos se conservan sin alteración.
