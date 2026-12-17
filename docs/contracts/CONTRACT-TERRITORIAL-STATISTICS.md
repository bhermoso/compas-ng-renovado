# CONTRACT-TERRITORIAL-STATISTICS

> Estadística territorial oficial para el Perfil de Salud Local: búsqueda, descarga,
> conservación e integración en la revisión.
> Versión 2.1.0 — 2026-12-14
> Estado: VIGENTE
>
> Desarrolla el dominio «determinantes sociales» y el eje de desigualdad del
> Art. 17 quater de `CONTRACT-LOCAL-HEALTH-PROFILE-METHODOLOGY` (v2.4.0).
> Implementación: `src/application/territorial-statistics/`, panel «Estadística
> territorial» del expediente.

---

## 1. Problema

Los cuatro Perfiles vigentes (Alfacar, Atarfe, Loja, Zagra) usan una parte pequeña
de la estadística oficial disponible sobre determinantes sociales. Faltan, por
ejemplo, el índice de Gini, la distribución P80/P20 y la composición de la renta
por fuente de ingresos, que el INE publica para cada municipio y sección censal.
Cada dato se buscaba a mano, con su año y su fuente, y nada aseguraba que el
mismo indicador se tomara igual en todos los municipios.

El Art. 17 quater exige un núcleo común de indicadores, igual en todos los
municipios, con ficha y comparadores. Este contrato fija cómo se obtienen los de
determinantes sociales y desigualdad, cómo se conservan y cómo llegan al Perfil
sin alterar la revisión vigente.

## 2. Estatuto

1. **Material para la revisión, no evidencia del Perfil vigente.** Una descarga no
   modifica el Perfil vigente, no genera `EvidenceAtom` y no cambia la lectura de
   ningún expediente. Llega al Perfil cuando el equipo redactor la incorpora en
   una revisión nueva (`CONTRACT-PROFILE-PRODUCTION-AND-CUSTODY`).
2. **Datos, no diagnóstico.** Los valores describen el territorio. No priorizan,
   no recomiendan y no establecen relaciones causales con la salud (Art. 8 y 8 bis).
3. **Excepción acotada a la doctrina del piloto BADEA.** El piloto de 2026-07
   (`BADEA-IECA-TERRITORIAL-SCOPE-MAPPING.md`) excluía la consulta a la API en
   tiempo de ejecución. Este contrato la admite solo en el circuito aquí descrito:
   iniciada por el usuario, con procedencia completa y conservada como instantánea.
   El contexto BADEA 19824 del piloto no cambia.

## 3. Fuentes admitidas

| Fuente | Productor | Acceso | Escalas |
|---|---|---|---|
| Atlas de Distribución de Renta de los Hogares (ADRH) | INE | API wstempus, tablas por provincia y tablas nacionales | Municipio, distrito censal, sección; provincia, Andalucía y España como comparadores |
| Censo anual de población | INE | API wstempus, tablas por provincia | Municipio, distrito censal, sección; provincia como comparador |
| Banco de Datos Estadísticos de Andalucía (BADEA, SIMA) | IECA | API REST de consultas en www.ieca.junta-andalucia.es (antes en www.juntadeandalucia.es/institutodeestadisticaycartografia, que redirige y se usa como respaldo) | Municipio, sección; provincia y Andalucía cuando la consulta los publica |
| Distribución espacial de la población (malla de 250 m) | IECA | Servicio WFS | Celda de 250 m dentro del término municipal |
| Sistema de Información Demográfica de Andalucía (SIDEMA) | IECA | La misma API REST de consultas de BADEA | Provincia, Andalucía y España: no publica el municipio. Solo como referencia supramunicipal (§7.6) |

Una fuente nueva entra por reforma de este contrato y nueva versión del catálogo.

## 4. Catálogo de indicadores

1. El catálogo (`catalog.ts`, versión `2026-12-14`) contiene 57 indicadores, ordenados
   en los bloques del marco de determinantes sociales (Art. 4 quater del contrato
   metodológico): contexto y población, ejes de desigualdad, condiciones de vida y
   servicios. Cada bloque corresponde a una página de datos del Perfil. El anexo A
   los lista.
2. Cada indicador tiene una **ficha** con: identificador estable, título,
   definición, unidad, productor, periodicidad, escalas, comparadores, si la
   fuente publica intervalos, cautelas, tabla o consulta exacta y denominación de
   la serie o medida.
3. Las tablas del INE se fijan por provincia andaluza (ocho identificadores por
   tabla). La ficha vale para cualquier municipio andaluz con expediente.
4. Las denominaciones de serie se comparan sin tener en cuenta el orden de sus
   partes, porque el INE las ordena de forma distinta en municipio y sección.
5. El catálogo se revisa con el núcleo del Art. 17 quater, una vez al año. Cambiar
   una ficha exige nueva versión del catálogo; cada descarga conserva la versión
   con la que se hizo.

## 5. Descarga

1. La inicia el usuario desde el expediente, con el código INE del municipio. Si el
   expediente no lo tiene, el usuario lo indica y queda guardado con la descarga.
2. Cada tabla o consulta se pide una sola vez y en secuencia, con progreso visible.
3. Un fallo de una fuente se registra como incidencia y no detiene las demás. La
   descarga declara sus incidencias.
4. Las tablas del INE se piden con metadatos (`tip=AM`): cada serie trae el código
   territorial, de modo que el municipio y sus secciones se identifican por código,
   no por nombre.

## 6. Regla del valor literal

1. **Se conserva el valor publicado.** El valor numérico y su representación en la
   fuente (`format` en BADEA; el número del INE en formato es-ES, con coma decimal y
   punto de millares desde cinco cifras) se guardan sin redondear ni corregir.
2. **Secreto estadístico.** Un dato protegido se guarda como «Secreto estadístico»,
   sin valor numérico, y no entra en cálculos ni en sumas. En la malla, el valor
   `-1` es secreto: la celda no se suma y se cuenta aparte.
3. **Derivados declarados.** Algunos porcentajes del Censo no se publican como tales.
   COMPÁS los calcula como cociente de dos recuentos publicados, redondeado a un
   decimal, y conserva ambos recuentos. El derivado se declara en la ficha, en la
   observación y en el paquete; nunca se presenta como dato de la fuente.
4. **Redondeos de la fuente.** La mediana de la renta del ADRH se publica redondeada.
   Una coincidencia entre ámbitos no indica igualdad exacta.
5. **Textos.** Solo se repara la doble codificación de caracteres de algunas
   respuestas del IECA. No se reescribe ninguna denominación.

## 7. Comparadores

1. Un recuento (personas, centros, viviendas) no se compara con ámbitos superiores:
   depende del tamaño del ámbito. Se comparan tasas, porcentajes, medias y medianas.
2. Se descargan los ámbitos superiores que la fuente publica en tablas o consultas
   del mismo producto: provincia, Andalucía y España para el ADRH; provincia para el
   Censo anual; provincia y Andalucía para las consultas BADEA que los incluyen.
3. Un comparador que la fuente no publica se omite y no se estima. Las tablas
   municipales del Censo anual no publican Andalucía; ninguna de estas fuentes
   publica el Distrito sanitario.
4. En la tasa municipal de desempleo registrado, el IECA publica la provincia y
   Andalucía por grado de urbanización. Se usa el del propio municipio y se nombra.
5. Ninguna de estas fuentes publica intervalos ni significación: el panel no marca
   «mejor», «similar» ni «peor» (Art. 17 quater, 3).
6. Referencia supramunicipal (14/12/2026). Un indicador que la fuente no publica por
   municipio (SIDEMA: esperanza de vida, mortalidad infantil, natalidad) se recoge para
   la provincia del municipio, Andalucía y España y se rotula como referencia: sitúa el
   contexto, no describe al municipio ni se compara con él. No tiene escala municipal,
   no entra en la cobertura frente al Perfil y en la página de datos va en una tabla
   aparte, sin columna del municipio. Su valor municipal no se estima.

## 8. Escala

1. El dato de sección o de celda es agregado. No se atribuye a calles, viviendas ni
   personas (Art. 17 quater, desarrollo del eje de renta).
2. La renta es un eje de desigualdad, no un índice de privación múltiple.
3. Con una sola sección se muestra su dato y se declara que no permite analizar
   diferencias internas.
4. Las sumas de la malla localizan la población dentro del término; no sustituyen
   las cifras oficiales del municipio.
5. Un ámbito COMPÁS que no es municipio (por ejemplo, un distrito urbano) no tiene código INE propio.
   Se descarga el municipio matriz y sus secciones; seleccionar las secciones del
   ámbito queda pendiente (§12).

## 9. Conservación

1. Cada descarga es una instantánea (`compas-territorial-statistics/v1`): municipio,
   código INE, fecha, autor, versión del catálogo, fuentes con su dirección y su
   fecha de consulta, observaciones, malla e incidencias.
2. Se guarda en el expediente compartido (campo `territorialStatistics`) cuando el
   usuario lo decide, tras revisarla, o cuando la vigilancia programada obtiene una
   consulta que aporta algo a la guardada (`CONTRACT-PROFILE-UPDATER` §12 bis). En
   ambos casos rige el punto 5.
3. Copia única: el expediente conserva una sola descarga. En el Archivo del
   expediente, las descargas oficiales se pueden consultar y exportar. Su renovación
   se realiza desde el panel de Estadística territorial o por la vigilancia.
4. La evolución entre ciclos se obtiene pidiendo más periodos a la fuente (§12.3),
   no conservando descargas anteriores.
5. **Actualización fuente a fuente.** Una descarga nueva no sustituye entera a la
   guardada: se une con ella por fuentes (cada tabla del INE, cada consulta del IECA
   y la malla). Cada fuente que respondió se toma de la nueva, con la fecha de hoy;
   cada fuente que no respondió conserva sus datos y la fecha en que se consultó.
   Constan como incidencias solo las fuentes sin datos en ninguna de las dos. Con
   otra versión del catálogo, solo se conservan las fuentes que constan como
   fallidas. La unión no se guarda si es menos completa que la guardada, con más
   fuentes sin respuesta o menos valores publicados: COMPÁS dice por qué. Motivo:
   las fuentes fallan por separado (el 9/12/2026, la API del INE caída; el 11/12,
   el IECA bloqueado en un navegador), y una descarga entera dependía de que todas
   respondieran a la vez.
6. Cuando las fuentes de la descarga tienen fechas distintas, el panel, las páginas
   de datos y las referencias del Perfil dan la fecha de cada una.
7. Una descarga que, unida a la guardada, sigue teniendo fuentes sin respuesta solo
   se guarda desde el panel si la persona lo confirma tras ver cuántas consultas
   fallaron de cada fuente. La vigilancia la guarda si aporta algo, porque la unión
   nunca empeora la guardada. Que una fuente **no publique el municipio** (tablas del
   INE o consultas del IECA que no recogen municipios pequeños) no es una incidencia
   sino una ausencia estructural: consta en la descarga, pero no impide guardarla ni
   cuenta como fuente sin respuesta. Motivo: el 9/12/2026 se guardó en Zagra una
   descarga sin ningún dato del INE, y sus dos ausencias estructurales del IECA
   impedían que la vigilancia guardara ninguna otra.

## 10. Paquete para la revisión

El panel genera, a partir de una descarga:

1. **Resultados** con la forma de `compas-profile-package/v1`: valor publicado,
   unidad, fuente, tabla o consulta y fecha de consulta, periodo, cautelas,
   dominio, escala municipal y comparadores publicados.
2. **Cobertura frente al Perfil vigente.** Para cada indicador: «No figura en el
   Perfil», «Hay un dato más reciente», «Mismo periodo, valor distinto», «Al día» o
   «Sin dato descargado». La coincidencia se busca por el nombre del indicador y
   debe comprobarse.
3. **Tablas:** valores con procedencia completa (CSV) y valores por sección censal
   (CSV).
4. **Malla de 250 m** en GeoJSON, tal como la devuelve el servicio.

El paquete no modifica la revisión vigente ni constituye validación.

### 10 bis. Nueva revisión del Perfil con los datos descargados (v1.1.0)

1. Desde una descarga guardada, el usuario puede preparar una **nueva revisión** del
   Perfil vigente. La vigente no cambia; la nueva queda «en revisión» hasta que el
   usuario la guarda y la valida (`CONTRACT-PROFILE-PRODUCTION-AND-CUSTODY`).
2. Reglas de incorporación, por indicador y escala (municipio o sección):
   - **Ausente en el Perfil:** se añade.
   - **Dato más reciente** o **mismo periodo con valor distinto del publicado por la
     fuente:** se sustituye. Conserva el identificador del resultado y sus vínculos
     con las conclusiones, y la cautela declara el valor sustituido.
   - **Al día, periodo posterior en el Perfil u otra medida:** se conserva el del Perfil.
3. Destino en las páginas de datos (Art. 17 ter): los indicadores de población
   van a «Quién vive aquí»; los de desigualdad a «Desigualdad», y además por
   sección censal un conjunto fijo de ocho indicadores cuando el municipio tiene
   más de una sección. Los de determinantes sociales van al panel, bajo ese dominio.
4. El texto del Perfil no se modifica. La revisión añade a sus limitaciones la fecha
   de la descarga y la advertencia de que el PDF original adjunto no contiene estos
   datos. Para que el documento publicado los recoja, hay que regenerar el PDF.
5. Antes de guardar, el usuario ve cada cambio con el valor anterior y su motivo.

### 10 ter. Consolidación conservadora de importaciones censales anteriores

- En una revisión nueva se consolida la doble incorporación documentada del Atlas de Renta 2024 (registro RC2024 y registro de tabla oficial 31025/31030) cuando corresponde al mismo indicador de renta por persona, renta por hogar o umbral de pobreza, código completo de sección y periodo. Se comprueba la identificación de ambos registros y la procedencia; no se fusiona por mera semejanza de títulos.
- Se conserva el registro de la tabla oficial, con su literal sin recalcular, y se declara en cautela el ID, literal, unidad, periodo, fuente y metadatos de la fila anterior. Se unen los vínculos a conclusiones. No se reemplaza una cifra por una ausencia; una cota idéntica sigue siendo una cota. Las dos filas originales continúan en la revisión de origen.
- Se registra el número de consolidaciones en la vista previa e historial de revisión. La misma transformación repetida no vuelve a reducir el inventario.
- El desempleo registrado total y los desgloses por sexo o duración se cotejan como medidas diferentes; una colisión no resuelta sigue marcada para revisión técnica.

## 11. Invariantes

| ID | Invariante |
|---|---|
| I-TS-1 | Una descarga no modifica el Perfil vigente ni genera evidencia del expediente. |
| I-TS-2 | Todo valor conserva proveedor, tabla o consulta, dirección, periodo y fecha de consulta. |
| I-TS-3 | El valor publicado no se redondea, corrige ni completa. |
| I-TS-4 | Un dato con secreto estadístico no tiene valor numérico ni entra en cálculos. |
| I-TS-5 | Un valor derivado declara su método y los valores publicados de los que procede. |
| I-TS-6 | Un comparador no publicado se omite; no se estima. |
| I-TS-7 | El dato de sección o de celda no se atribuye a unidades menores. |
| I-TS-8 | Las descargas guardadas son inmutables y conservan la versión del catálogo. |
| I-TS-9 | El expediente conserva una sola descarga: la última guardada. |

## 12. Cuestiones abiertas

1. **Distrito sanitario como comparador.** Ninguna de estas fuentes lo publica.
2. **Andalucía en el Censo anual.** Existen tablas autonómicas con desgloses
   distintos (68519, 68520, 66600, 67127). Usarlas exige comprobar que miden lo mismo.
3. **Series temporales.** La descarga toma el último año publicado. La tendencia
   entre ciclos (Art. 17 quater, 5) puede obtenerse pidiendo más periodos.
4. **Ámbitos inframunicipales de COMPÁS.** Asociar a un ámbito inframunicipal sus secciones
   censales requiere una relación declarada entre ámbito y secciones.
5. **Ficha municipal del SIMA.** Se publica como hoja de cálculo; leerla exigiría
   incorporar un lector de ese formato.

---

## Anexo A. Indicadores del catálogo 2026-11-18

La columna «Dominio» refleja la versión 2026-11-17. Desde la 2026-11-18 cada indicador pertenece a un bloque del marco: contexto y población (población, edad, origen, tamaño del hogar, grado de urbanización); ejes de desigualdad (renta y su distribución, IRPF, estudios, ocupación); condiciones de vida (fuentes de ingreso, paro y desempleo, pensiones, hogares unipersonales y soledad, vivienda); servicios.

| Dominio | Indicador | Fuente | Tabla o consulta | Escalas | Comparadores |
|---|---|---|---|---|---|
| Desigualdad | Renta neta media por persona | INE · ADRH | renta (Granada 31025; nacional 53689) | Municipio, distrito, sección | Provincia, Andalucía, España |
| Desigualdad | Renta neta media por hogar | INE · ADRH | renta | Municipio, distrito, sección | Provincia, Andalucía, España |
| Desigualdad | Mediana de la renta por unidad de consumo | INE · ADRH | renta | Municipio, distrito, sección | Provincia, Andalucía, España |
| Desigualdad | Población por debajo del 60 % de la mediana (total, mujeres, hombres) | INE · ADRH | umbrales (Granada 31030; nacional 53694) | Municipio, distrito, sección | Provincia, Andalucía, España |
| Desigualdad | Índice de Gini | INE · ADRH | Gini (Granada 37698; nacional 53688) | Municipio, distrito, sección | Provincia, Andalucía, España |
| Desigualdad | Distribución de la renta P80/P20 | INE · ADRH | Gini | Municipio, distrito, sección | Provincia, Andalucía, España |
| Determinantes sociales | Peso del salario, las pensiones, las prestaciones por desempleo y otras prestaciones en la renta | INE · ADRH | fuentes (Granada 31026; nacional 53687) | Municipio, distrito, sección | Provincia, Andalucía, España |
| Población | Población, edad media, 65 y más años, menores de 18 | INE · ADRH | demográficos (Granada 31033; nacional 53776) | Municipio, distrito, sección | Provincia, Andalucía, España |
| Determinantes sociales | Hogares unipersonales; tamaño medio del hogar | INE · ADRH | demográficos | Municipio, distrito, sección | Provincia, Andalucía, España |
| Población | Nacionalidad extranjera (derivado) | INE · Censo anual | nacionalidad (Granada 69178) | Municipio, distrito, sección | Provincia |
| Población | Nacida en el extranjero (derivado) | INE · Censo anual | nacimiento (Granada 69179) | Municipio, distrito, sección | Provincia |
| Determinantes sociales | Educación superior; primaria o inferior, 15 y más años (derivados) | INE · Censo anual | estudios (Granada 66721) | Municipio, distrito, sección | Provincia |
| Determinantes sociales | Parados y ocupados sobre población de 16 y más años (derivados) | INE · Censo anual | actividad (Granada 66723) | Municipio, distrito, sección | Provincia |
| Determinantes sociales | Tasa municipal de desempleo registrado (total, mujeres, hombres) | IECA · BADEA | 120971 | Municipio | Provincia y Andalucía, mismo grado de urbanización |
| Determinantes sociales | Paro registrado | IECA · BADEA | 37015 | Municipio | Provincia, Andalucía |
| Determinantes sociales | Afiliaciones por lugar de residencia | IECA · BADEA | 49483 | Municipio | — |
| Determinantes sociales | Pensionistas y pensión contributiva media | IECA · BADEA | 46121 | Municipio | Provincia, Andalucía |
| Desigualdad | Renta disponible media por declaración (IRPF) | IECA · BADEA (AEAT) | 105037 | Municipio | Provincia, Andalucía |
| Población | Grado de urbanización | IECA · BADEA | 19824 | Municipio | — |
| Desigualdad | Tasa de desempleo registrado y de larga duración por sección | IECA · BADEA | 119350 | Sección | — |
| Determinantes sociales | Índice de soledad por sección | IECA · BADEA | 119351 | Sección | — |
| Desigualdad | Mediana de las pensiones contributivas por sección | IECA · BADEA | 119349 | Sección | — |
| Condiciones de vida | Paro registrado de mujeres y de hombres | IECA · BADEA | 37015 | Municipio | — |
| Condiciones de vida | Paro registrado de más de un año (% del paro) | IECA · BADEA | 117866 | Municipio | Provincia, Andalucía |
| Condiciones de vida | Pensión contributiva media de mujeres y de hombres | IECA · BADEA | 46121 | Municipio | Provincia, Andalucía |
| Condiciones de vida | Viviendas familiares no principales (Censo 2021) | IECA · BADEA | 108129 | Municipio | — |
| Condiciones de vida | Cuantía media del alquiler de vivienda colectiva por sección | IECA · BADEA | 121064 | Sección | — |
| Servicios | Centros de atención primaria | IECA · BADEA | 40161 | Municipio | — |
| Servicios | Centros de servicios sociales | IECA · BADEA | 58270 | Municipio | — |
| Población y contexto | Población, 65 y más años, afiliaciones, pensiones y demandantes de empleo por celda | IECA · malla de 250 m | `grid:gridp_250` (2024) | Celda | — |

| Contexto y población | Nacimientos, defunciones y crecimiento vegetativo | IECA · SIMA (Movimiento Natural de la Población) | 22084 | Municipio | — (recuentos) |
| Contexto y población | Índice de envejecimiento | IECA · SIMA (Padrón) | 51744 | Municipio | — (la consulta no los publica) |
| Contexto y población | Índice de dependencia | IECA · SIMA (Padrón) | 51752 | Municipio | — (la consulta no los publica) |
| Referencia supramunicipal | Esperanza de vida al nacer (total, mujeres, hombres) | IECA · SIDEMA | 28892 | — | Provincia, Andalucía, España |
| Referencia supramunicipal | Esperanza de vida a los 65 años | IECA · SIDEMA | 28909 | — | Provincia, Andalucía |
| Referencia supramunicipal | Tasa de mortalidad infantil | IECA · SIDEMA | 105188 | — | Provincia, Andalucía |
| Referencia supramunicipal | Tasa bruta de natalidad | IECA · SIDEMA | 52457 | — | Provincia, Andalucía, España |

Las tablas por provincia de las otras siete provincias andaluzas figuran en `catalog.ts`.

## Registro de revisiones

| Fecha | Versión | Cambio | Responsable |
|---|---|---|---|
| 2026-12-14 | 2.1.0 | Catálogo 2026-12-14: once indicadores nuevos para todos los expedientes, actuales y futuros. Del SIMA, por municipio: nacimientos, defunciones, crecimiento vegetativo, índices de envejecimiento y de dependencia. Del SIDEMA, como referencia supramunicipal (§7.6): esperanza de vida al nacer y a los 65 años, mortalidad infantil y natalidad. El lector de BADEA localiza el territorio por su dimensión, repara la codificación de los códigos y reconoce Andalucía y España en las consultas supramunicipales. Decisión del responsable: «busca en el IECA», «esto es para todos los expedientes, actuales y futuros» | COMPÁS |
| 2026-12-11 | 2.0.0 | §9.5-9.7: la descarga se actualiza fuente a fuente (cada fuente con su fecha) en lugar de sustituirse entera; fechas por fuente en panel, páginas de datos y referencias. Decisión del responsable: «piensa en una solución más estable» | COMPÁS |
| 2026-12-11 | 1.5.0 | §9.6: confirmación antes de guardar una descarga con fuentes sin respuesta; «no publica el municipio» es ausencia estructural, no incidencia. Decisión del responsable | COMPÁS |
| 2026-12-11 | 1.4.0 | §9.2: la vigilancia programada también guarda descargas, solo completas y nunca menos completas que la guardada. Decisión del responsable | COMPÁS |
| 2026-12-09 | 1.3.2 | §9.5: una descarga menos completa no sustituye a la guardada. Decisión del responsable: «aplica también el resto de lo pendiente», tras perderse con el INE caído las tablas del INE de seis expedientes | COMPÁS |
| 2026-11-24 | 1.3.1 | §9: la estadística territorial oficial queda fuera del borrado manual del Archivo. Se consulta, se exporta o se renueva con otra descarga. | COMPÁS NG |
| 2026-11-23 | 1.3.0 | §9: copia única (la descarga guardada sustituye a las anteriores) y eliminación desde el Archivo del expediente, con bloqueo de la única descarga si el Perfil tiene cifras enlazadas. I-TS-9. Sustituye a «se conservan las seis más recientes» y a la conservación de la evolución entre descargas. Decisión del responsable: «prepárala», sobre la propuesta de aplicar a la estadística la regla de las demás fuentes | COMPÁS NG |
| 2026-11-21 | 1.2.1 | Ejemplos de ámbito inframunicipal sin nombre propio tras la retirada de Granada-Zaidín de COMPÁS. Sin cambios de regla. | COMPÁS NG |
| 2026-11-18 | 1.2.0 | Catálogo 2026-11-18: 46 indicadores en los bloques del marco de determinantes sociales (contrato metodológico v2.5.0); nueve nuevos (paro y pensión media por sexo, paro de larga duración, viviendas no principales, alquiler por sección, centros de atención primaria y de servicios sociales); los recuentos dejan de compararse con ámbitos superiores. El IECA sirve sus API desde www.ieca.junta-andalucia.es: la dirección anterior redirige y esa redirección bloquea la consulta desde el navegador; se usa como respaldo | COMPÁS NG |
| 2026-11-18 | 1.1.0 | §10 bis: nueva revisión del Perfil con los datos descargados (añadir, sustituir o conservar por indicador y escala; destino en las páginas de datos; el texto no cambia). Cobertura comparada en la escala del resultado del Perfil. Valor numérico tomado de la representación publicada por el IECA. Motivo: el autor pidió que los datos se reflejen en el Perfil | COMPÁS NG |
| 2026-11-17 | 1.0.0 | Creación: fuentes, catálogo de 37 indicadores, descarga, valor literal, comparadores, conservación y paquete para la revisión. Comprobado contra las API del INE y del IECA con Alfacar (18011). Encargo del autor: «todo el circuito», integración como paquete para la revisión, cuatro fuentes | COMPÁS NG |
