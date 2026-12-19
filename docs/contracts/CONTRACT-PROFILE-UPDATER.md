# CONTRACT-PROFILE-UPDATER

> Actualizador de perfiles: aplicar un cambio declarado a cualquier expediente
> Versión 1.10.0 — 2026-12-19
> Estado: VIGENTE
>
> Implementación: `src/application/health-profile/profileUpdater.ts`,
> `src/application/territorial-statistics/compiledDataPages.ts`, pestaña
> «Actualizador de perfiles» del Perfil de Salud Local.

---

## 1. Problema

Los Perfiles se elaboran fuera de COMPÁS y se cargan en cada expediente. Un cambio
del modelo (por ejemplo, las seis páginas del contrato metodológico 2.5.0) o de los
datos (una descarga nueva de estadística territorial) obligaba a rehacer y cargar
cada Perfil a mano. El autor necesita aplicar cualquier cambio a cualquier
expediente de forma reproducible.

## 2. Estatuto

1. El actualizador produce, en cada expediente elegido, una **revisión nueva en
   revisión** del Perfil vigente. La vigente no cambia hasta que el usuario valida
   la nueva (`CONTRACT-PROFILE-PRODUCTION-AND-CUSTODY`).
2. Es una transformación declarada: cada tipo de cambio tiene reglas fijas, iguales
   en todos los expedientes. La revisión registra los cambios aplicados en su
   historial de revisión, que COMPÁS conserva y muestra en «Gestión y versiones», y
   en sus limitaciones. El historial no forma parte del texto del Perfil: el
   documento no habla de cómo se generó. En el texto solo cambian el número y la
   fecha de la revisión. Las notas que versiones anteriores del actualizador
   escribieron en el texto pasan al historial en la siguiente revisión generada.
3. No redacta conclusiones ni recomendaciones. El texto de autoría del equipo
   (cuerpo, recomendaciones, anexos) se conserva literalmente.

## 3. Cambios disponibles

| Cambio | Regla |
|---|---|
| Rótulos y temas del modelo | Las páginas «Quién vive aquí», «Desigualdad» y «Panel de salud» pasan a «Contexto y población», «Ejes de desigualdad» y «Salud y bienestar»; los indicadores con temas anteriores pasan al tema de su página (Art. 17 ter, compatibilidad). |
| Páginas de datos compiladas | Con la última descarga guardada del expediente: se ordenan las seis páginas; «Ejes de desigualdad», «Condiciones de vida» y «Servicios» se compilan enteras; «Contexto y población» conserva el texto del equipo y añade un bloque de datos que empieza por «Datos de la estadística territorial.»; «Salud y bienestar» no cambia. Las referencias citadas se añaden a «Referencias» sin duplicar etiquetas. |
| Indicadores de la descarga | Reglas de `CONTRACT-TERRITORIAL-STATISTICS` §10 bis: añadir lo ausente, sustituir lo desactualizado o distinto de la fuente, conservar lo demás. |

## 4. Texto compilado

1. Cada frase se construye con valores publicados y cita su tabla o consulta
   («[T31025]», «[B120971]»). Si falta un valor, la frase se omite.
2. Las frases describen y comparan con la fórmula «frente a»; no valoran ni
   concluyen (Art. 17 ter).
3. Con una sola sección censal se declara que no hay análisis interno.
4. Aplicar dos veces el mismo cambio con la misma descarga da el mismo texto.

## 5. Ejecución

1. Vista previa: para cada expediente, la revisión que se crearía y su lista de
   cambios, o el motivo por el que no se puede actualizar (sin Perfil vigente, sin
   descarga, sin cambios).
2. Aplicación: se lee cada expediente compartido, se añade la revisión y se guarda
   en Firebase solo si el expediente no ha cambiado desde la lectura.
3. Cada revisión puede descargarse como paquete `compas-profile-package/v1`.
4. El PDF de la revisión se exporta desde el propio Perfil una vez validada; el PDF
   original adjunto corresponde a la revisión anterior y así se declara.

## 6. Capa 2 · Cifras enlazadas de las conclusiones

1. Una revisión puede declarar **vínculos**: cada uno une una cifra o un año de una
   conclusión («C14») o de la lectura de conjunto («LECTURA») con un indicador del
   catálogo y un ámbito. Con cada descarga, el cambio «Cifras enlazadas de las
   conclusiones» sustituye esa cifra por la publicada, solo como número completo y
   solo en su párrafo.
2. Una revisión puede declarar **condiciones**: el enunciado que sostiene una
   conclusión, expresado como comparación entre dos valores («el Gini municipal es
   inferior al provincial»). Si una condición deja de cumplirse, o falta un valor, o
   la cifra enlazada ya no está en el texto, la conclusión se **marca para revisar**,
   y con ella las recomendaciones cuyo «Fundamento» la cita.
3. COMPÁS no reescribe el razonamiento de una conclusión marcada. Las marcas se
   muestran con la revisión y no forman parte del texto publicado.

## 7. Capa 3 · Paquete de texto redactado fuera de COMPÁS

1. La redacción nueva (conclusiones, lectura de conjunto, fundamentos, referencias,
   vínculos y condiciones) llega en un paquete `compas-profile-text-package/v1` con
   una entrada por expediente: municipio, título exacto de la revisión sobre la que
   se redactó y operaciones.
2. Operaciones: `replace-section` (cuerpo de una sección por su rótulo),
   `upsert-conclusion` (sustituye o añade «Cn.»), `set-fundamento` (de «Rn.»),
   `replace-paragraph` (por su comienzo, si es único), `add-references` (sin
   duplicar etiquetas), `set-links` (vínculos y condiciones) y `set-result-links`
   (las conclusiones a las que apoya cada resultado del paquete, `supportsConclusions`;
   sustituye la lista de cada resultado nombrado y una lista vacía la quita). Si un
   resultado no existe o cita una conclusión que no está en el texto, el paquete no se
   aplica (19/12/2026).
3. Si la revisión vigente no es aquella sobre la que se redactó el paquete, o una
   operación no encuentra su sitio, el paquete no se aplica a ese expediente.
4. El paquete se aplica con el actualizador, como cualquier otro cambio, y produce
   una revisión en revisión.

## 8. Campos del paquete derivados del texto

1. El resumen, las conclusiones y las recomendaciones del paquete del Perfil
   (`summary`, `findings`, `areas`) se derivan del texto: el resumen es la lectura de
   conjunto; las conclusiones, los párrafos «Cn.»; las recomendaciones, los bloques
   «Rn.» con su tipo y su «Fundamento». Se conserva la forma del título de las
   recomendaciones del Perfil de partida.
2. Cada vez que un cambio modifica el texto, el actualizador rehace esos campos en la
   misma revisión. Un paquete cuyo texto y cuyos campos describen revisiones
   distintas no es un estado válido.
3. El cambio «Resumen, conclusiones y recomendaciones del paquete a partir del texto»
   corrige un Perfil cuyos campos no siguen a su texto. Como el texto no cambia,
   produce una revisión de corrección: sube solo el último número («0.9.0» → «0.9.1»).
5. Propuesta que el texto actualizado no deja reconocer (decisión del responsable de
   2026-12-13). Si al rehacer los campos una conclusión «Cn.» o una recomendación «Rn.»
   del Perfil de partida no se reconoce en el texto, la revisión no se bloquea: esa
   propuesta conserva su redacción anterior y queda marcada para revisar, con el
   motivo, en la revisión nueva. El equipo técnico la confirma, la corrige o la
   descarta en la elección de propuestas antes de validar.
   Solo se marca la propuesta que el texto de partida dejaba reconocer y el actualizado
   no (15/12/2026). Si el texto de partida ya la redactaba en otro formato, la
   actualización no la pierde: se conserva sin marca, y una marca de este tipo heredada
   de una revisión anterior se retira. Antes, esa propuesta se marcaba de nuevo en cada
   revisión y el Perfil quedaba siempre «para revisar».
5 bis. Solo es un cambio lo que modifica el Perfil (15/12/2026): recompilar unas páginas
   de datos que ya están al día, o leer una descarga que no añade ni actualiza
   indicadores, no es una diferencia ni deja el Perfil «para revisar».
6. Indicador con varias filas compatibles en el Perfil (13/12/2026). Tampoco bloquea
   la revisión: ese indicador no se actualiza y queda marcado para revisar, con las
   filas compatibles, hasta que el equipo técnico elija la que corresponde.
4. La nota de limitaciones de cada revisión generada nombra los archivos originales
   adjuntos por su nombre de archivo, no por un número de revisión: una revisión
   generada hereda los originales de la última que se incorporó con PDF, que no es
   necesariamente la inmediatamente anterior. Solo menciona la estadística territorial
   cuando el cambio la usa. La corrección del punto 3 reescribe en ese sentido las
   notas anteriores que nombraban el PDF por número de revisión.

## 9. Control de vigencia (consulta)

El control de vigencia compara por separado las transformaciones disponibles con la revisión vigente y la última descarga guardada, sin guardar ni crear revisiones. Muestra la procedencia de la lectura (expediente abierto en memoria o expediente compartido), fecha de descarga, incidencias, estado de validación, revisiones derivadas pendientes, vínculos, condiciones y marcas. Distingue diferencias detectadas, ausencia de diferencias y comprobaciones no disponibles. No certifica conformidad integral con el contrato metodológico, actualidad de las fuentes oficiales ni validez de conclusiones no enlazadas. No sustituye la revisión técnica.

## 10. Vigencia del expediente y representaciones

Al abrir o recargar un expediente municipal se consulta la estadística territorial INE/IECA sin persistir resultados (sin malla geográfica en esta comprobación). Se compara con la descarga conservada, se declara la cobertura incompleta y se distingue una novedad de una ausencia de diferencias. La caché en memoria dura quince minutos; se permite consulta manual. No se guarda ninguna descarga ni se crea ninguna revisión por esta vía.

El indicador del expediente distingue vigencia estadística, diferencias del Perfil respecto a la descarga guardada y coherencia de campos editoriales. En Gestión y versiones se comprueba también cada revisión conservada, sin activarla. El lector y la impresión generada desde el lector comparten la estructura de texto seleccionada; la presentación en datos usa los resultados de esa revisión. Esto acredita la ruta de proyección, no equivalencia integral de cifras o del PDF impreso. Los originales externos se custodian separadamente y nunca se sobrescriben. La comprobación no sustituye la validación técnica.

- Consulta sin novedades (15/12/2026). Si la consulta del día coincide con la descarga guardada, el
  impacto provisional no cuenta: compilar con ella solo cambiaría la fecha de consulta que citan las
  páginas de datos, no el Perfil. El indicador sigue a la comparación con la descarga guardada.

## 11. Circuito integrado de mantenimiento

Se distingue la comparación con la descarga conservada de la evaluación provisional con la consulta oficial ligera. La segunda no se guarda ni se aplica como descarga completa. Las novedades requieren comprobar y conservar la descarga completa en Diagnóstico; las operaciones sugeridas se refieren exclusivamente a la descarga conservada. Una comprobación incompleta no equivale a vigencia acreditada. El indicador abre el detalle y el Actualizador con las operaciones detectadas; sigue siendo obligatoria la vista previa y la confirmación. Las marcas y las conclusiones no cubiertas por vínculos requieren criterio técnico.

El diagnóstico exportable incluye la revisión exacta, estadística conservada y consulta provisional, marcas, operaciones, referencia a originales y prompt para autoría externa. No acredita la lectura de Firebase ni incluye los archivos originales: antes de redactar se exige verificar el expediente compartido y los contratos vigentes. El retorno usa el paquete de texto de §7. No se autoriza activación ni validación automática, ni modificación de decisiones de fases posteriores. El cotejo de las salidas completas queda pendiente.

## 12. Vigilancia programada (activación controlada)

El monitor de servidor lee el manifiesto compartido y comprueba fuentes oficiales, cambios documentales entre lecturas, estructura reconocible y custodia parcial. Guarda un informe derivado y compacto en Firebase, separado del expediente. Desde el 11/12/2026 actualiza además el expediente según §12 bis; fuera de ese caso no crea ni modifica revisiones. El indicador y el control colectivo distinguen informes actuales, anteriores o ausentes. Ningún informe equivale a conformidad integral. La primera lectura establece una referencia documental; la ausencia de diferencias no acredita que las evidencias estén integradas. La tarea queda deshabilitada hasta aprovisionar la identidad de servicio y autorizar su ejecución según `docs/guides/MONITOR-PERFILES.md`.

## 12 bis. Actualización automática (2026-12-11)

En cada pasada, el monitor hace sin intervención los dos pasos que antes eran manuales, con las mismas reglas que la aplicación:

1. **Descarga.** La consulta oficial del expediente, si corresponde a su municipio y código INE, se une a la guardada fuente a fuente (`CONTRACT-TERRITORIAL-STATISTICS` §9.5): lo que respondió se renueva y lo que no respondió conserva su dato y su fecha. La unión se guarda si aporta algo (fuentes recuperadas, valores nuevos o distintos, catálogo nuevo) y no es menos completa que la guardada. El autor de la descarga es «Vigilancia programada de COMPÁS».
2. **Revisión en borrador.** Si el Perfil vigente está validado, no tiene otra revisión pendiente y la descarga guardada produce diferencias en las páginas de datos, en los indicadores o en las cifras enlazadas, el Actualizador prepara una revisión «en revisión» con esos cambios (§3, §6). Su historial dice que la preparó la vigilancia programada.
3. **Límites.** No valida ni activa revisiones, no aplica cambios de modelo ni paquetes de texto, no apila una segunda revisión pendiente y no actúa sobre un Perfil vigente que esté en revisión. La revisión vigente no cambia hasta que el equipo técnico valida la nueva (§2.1).
4. **Escritura.** Se guarda con el protocolo del expediente compartido: fragmentos primero y manifiesto al final, solo si nadie guardó desde la lectura. Si alguien guardó entretanto, no se escribe y se intenta en la pasada siguiente.
5. **Informe.** El informe de la pasada enumera lo hecho y lo no hecho, con su motivo, y se muestra en el detalle de vigencia del expediente.
6. La variable de repositorio `COMPAS_MONITOR_AUTO_UPDATE=false` detiene la actualización automática y deja solo la vigilancia.
7. **Horario de escritura.** El monitor solo escribe en los expedientes entre las 00:00 y las 07:00, hora de Madrid. Una pasada fuera de esa franja comprueba e informa, pero no guarda nada en el expediente, salvo que el responsable la lance a mano marcando «escribir». Una sesión que tenga abierto el expediente mientras el monitor guarda incorpora sus cambios sin perder los suyos; si chocan, decide la persona (conciliación del expediente, 11/12/2026).

Decisión del responsable del 11/12/2026: la vigilancia guarda la descarga y prepara la revisión en borrador; la validación sigue siendo del equipo técnico.

## Registro de revisiones

| Fecha | Versión | Cambio | Responsable |
|---|---|---|---|
| 2026-12-19 | 1.10.0 | §7.2: operación `set-result-links`, para que quien redacta declare qué resultados apoyan cada conclusión. Motivo: en Loja los enlaces de los resultados seguían una numeración anterior de las conclusiones | COMPÁS |
| 2026-12-15 | 1.9.1 | §10: una consulta sin novedades no deja el Perfil «para revisar» por la fecha que citarían las páginas de datos. Origen: Prueba 0.4.0, al día con la descarga guardada, seguía en ámbar | COMPÁS |
| 2026-12-15 | 1.9.0 | §8.5 y §8.5 bis: no se marca la propuesta que el texto de partida ya no dejaba reconocer, se retira la marca heredada y no se anuncia como cambio lo que no modifica el Perfil. Origen: en Prueba, R1–R3 y las páginas de datos dejaban el indicador «Perfil» en ámbar tras cada revisión validada | COMPÁS |
| 2026-12-11 | 1.8.0 | §12 bis.1: la vigilancia une la consulta a la descarga guardada fuente a fuente en lugar de exigir una consulta completa (CONTRACT-TERRITORIAL-STATISTICS 2.0.0). Decisión del responsable | COMPÁS |
| 2026-12-11 | 1.7.0 | §12 bis.7: la vigilancia solo escribe de 00:00 a 07:00 (Madrid); fuera de esa franja, solo con escritura forzada a mano. Las sesiones abiertas concilian sus cambios. Decisión del responsable | COMPÁS |
| 2026-12-11 | 1.6.0 | §12 bis: la vigilancia programada guarda la descarga completa y prepara la revisión en borrador; la validación sigue siendo del equipo técnico. Decisión del responsable | COMPÁS |
| 2026-11-30 | 1.5.0 | §12: vigilancia programada, informe separado y activación controlada | COMPÁS |
| 2026-11-30 | 1.4.0 | §9–11: control de vigencia y circuito integrado, diagnóstico provisional y encargo externo | COMPÁS |
| 2026-11-24 | 1.3.0 | §2.2: el registro de cambios sale del texto del Perfil y pasa al historial de la revisión (`revisionLog`); las notas anteriores se trasladan en la siguiente revisión. Decisión del responsable del 2026-11-24, a propuesta de COMPÁS, tras la lectura completa de los cuatro Perfiles vigentes | COMPÁS |
| 2026-11-18 | 1.2.1 | §8.4 la nota de limitaciones nombra los archivos adjuntos. Origen: las correcciones 0.9.1, 0.8.1, 0.6.1 y 0.4.1 decían que el PDF adjunto correspondía a 0.9.0, 0.8.0, 0.6.0 y 0.4.0, que no tienen PDF propio | COMPÁS NG |
| 2026-11-18 | 1.2.0 | §8 campos del paquete derivados del texto y revisión de corrección. Origen: las revisiones de Atarfe, Loja y Zagra del 18/11/2026 conservaban el resumen, las conclusiones y las recomendaciones de la revisión anterior | COMPÁS NG |
| 2026-11-18 | 1.1.0 | §6 cifras enlazadas y condiciones de las conclusiones (capa 2); §7 paquete de texto redactado fuera de COMPÁS (capa 3). Decisión del autor: «de momento capas 2 y 3» | COMPÁS NG |
| 2026-11-18 | 1.0.0 | Creación. Encargo del autor: «necesito poder aplicar cualquier cambio a cualquier expediente»; actualizador dentro de COMPÁS | COMPÁS NG |
