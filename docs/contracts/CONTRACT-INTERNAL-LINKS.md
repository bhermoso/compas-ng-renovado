# CONTRACT-INTERNAL-LINKS

> Interoperabilidad interna de COMPÁS: toda mención lleva a lo que menciona.
> Versión 1.0 — 2026-12-18. Estado: VIGENTE (decisión del responsable, 18/12/2026).
>
> Complementa a `CONTRACT-NAVIGATION` (vocabulario y espacios de trabajo). Este contrato regula los saltos entre objetos.

## 1. Regla

Cuando COMPÁS nombra un objeto del expediente que existe, el nombre es un enlace a ese objeto. El enlace lleva a lo que se menciona, no a la pantalla donde vive: «el Informe» abre el Informe; «C3» abre el Perfil con la conclusión C3 a la vista y resaltada; «el indicador ZAGRA-I2.2.1» abre su ficha.

Una mención sin enlace a un objeto que existe es un defecto.

## 2. Objetos

Entran en el contrato cuatro familias. Para cada objeto se fija su destino: la forma de lectura en la que se abre.

| Familia | Objeto | Destino |
|---|---|---|
| Documentos | Informe de Salud | Lector: el archivo original y, cuando existe, el texto por apartados |
| | Perfil de Salud Local (revisión) | El Perfil en «Documento completo», en esa revisión |
| | Estudio complementario, exportación REDCap, CSV | Sus resultados en el expediente; el archivo, en el lector |
| | Presentación, acta, documento del archivo | Lector con el archivo; sin archivo, su ficha |
| | Documento del marco estratégico común | El documento en el lector o en su fuente oficial |
| Piezas del Perfil | Conclusión (C*n*), recomendación (R*n*) | El Perfil, situado en esa pieza y resaltada |
| | Cifra o indicador del Perfil | Su fila en el panel de datos del Perfil |
| | Laguna | Su entrada en «Lo que no sabemos» |
| | Activo (Localiza Salud) | Su ficha en el listado de activos |
| Piezas del Plan | Línea, objetivo general o específico | El Plan de acción, situado en esa pieza y desplegada |
| | Indicador del Plan | Su ficha de medición |
| | Decisión del Grupo Motor | La decisión en Priorización, con su fecha y modalidad |
| | Versión validada del Plan | El Plan resultante en esa versión |
| Ciclo | Fase o banner de Inicio | El objeto que la fase resume (el Informe, el Perfil vigente, el Plan validado…), no solo su pestaña |
| | Hito, sesión | El hito en Proceso |
| | Agenda, actuación | La agenda del año; la ficha de la actuación |
| | Evaluación | La ronda de evaluación |

Un objeto nuevo de COMPÁS se añade a esta tabla antes de mostrarse en otras pantallas.

## 3. Volver

Todo salto se puede deshacer sin buscar.

1. **Volver al origen.** Tras seguir un enlace, COMPÁS muestra «Volver a …», con el nombre del lugar de partida. Lleva a la misma pantalla y a la misma posición de lectura. Los saltos encadenados se deshacen en orden.
2. **Volver arriba.** En una pantalla larga, cuando el inicio queda fuera de la vista, COMPÁS ofrece un acceso fijo para volver a él.
3. **Cerrar.** Un lector o un panel superpuesto se cierra con «Cerrar» y con Esc, y devuelve a la posición anterior.

## 4. Si el objeto no existe

Si el objeto mencionado todavía no está en el expediente, el enlace lleva a donde se incorpora y lo dice («Cargar el Informe de Salud», «Registrar la decisión del Grupo Motor»). No lleva a una pantalla vacía. Cuando el usuario no tiene permiso de escritura, la mención aparece sin enlace y con la indicación de que falta.

## 5. Documentos generados

- **En pantalla** (presentaciones, Plan Local de Salud, Perfil): las menciones siguen las reglas anteriores.
- **Word y PDF:** una mención a una pieza del mismo documento es una referencia cruzada interna (C3 lleva a C3). Una mención a otro documento da su nombre exacto y su versión; si tiene dirección pública, también el enlace.

## 6. Invariantes

- **I-LINK-1.** Toda mención de un objeto existente de la tabla del §2 es un enlace a su destino.
- **I-LINK-2.** El destino muestra el objeto mencionado a la vista, no la parte superior de su pantalla.
- **I-LINK-3.** Todo salto ofrece volver al origen y a la posición de lectura.
- **I-LINK-4.** Abrir un documento muestra el documento; su ficha (metadatos, versiones, custodia) es una acción aparte.
- **I-LINK-5.** Un enlace a un objeto ausente lleva a incorporarlo, o se muestra sin enlace y marcado como ausente.

## 7. Aplicación

- Un único registro de destinos resuelve cada objeto (tipo e identificador) a su destino. Las pantallas no construyen destinos por su cuenta.
- Un único componente de enlace pinta las menciones; guarda el origen para «Volver a …».
- Estado el 18/12/2026: cumplen el contrato el acceso directo al Informe y el lector de documentos del archivo (I-LINK-4). El resto de superficies se revisa por inventario: Inicio, Proceso, Perfil, Priorización, Plan de acción, Plan Local de Salud, Implantación y Evaluación.

## Registro de revisiones

| Fecha | Versión | Cambio | Autoría |
|---|---|---|---|
| 2026-12-18 | 1.0 | Contrato inicial. Cuatro familias de objetos, destinos, volver, objetos ausentes y documentos generados. Decisión del responsable («toda mención a cada cosa lleva a esa cosa»; «debe ser fácil volver a un punto de partida después de un scroll») | Responsable |
