# Texto extraído de los PDF del repertorio estratégico

Cada archivo es el texto de un PDF de `docs/source-material/strategic-frameworks/`,
extraído con `pdftotext -raw`. Sirve para comprobar
que las entradas del repertorio estratégico (`src/domain/strategy/StrategicRepertoire.ts`)
reproducen literalmente su fuente (prueba `tests/strategic-repertoire.test.ts`).

| Archivo | PDF de origen |
| --- | --- |
| `pesma-a.txt` | `PESMAA 2026-2029.pdf` |
| `epvsa.txt` | `08_Lineas_EPVSA_02abril24.pdf` |
| `epvsa-indicadores.txt` | `INDICADORES_EstrategiaVidaSaludable_02abril2024.pdf` |
| `esca.txt` | `Estrategia de Salud Comunitaria de Andalucia 2026-2030-ESCA.pdf` |
| `esa-2030.txt` | `Estrategia de Salud de Andalucia 2030-ESA.pdf` |
| `mayores.txt` | `Plan de mayores 2020-23.pdf` |
| `sns-salud-mental.txt` | `Estrategia de Salud Mental del SNS 2022-2026.pdf` |
| `plan-salud-mental-2025-2027.txt` | `Plan de Accion de Salud Mental 2025-2027.pdf` |
| `plan-suicidio-2025-2027.txt` | `Plan de Accion para la Prevencion del Suicidio 2025-2027.pdf` |
| `marco-soledades.txt` | `Marco Estrategico Estatal de las Soledades 2026-2030.pdf` |
| `ena-2017-2024.txt` | `Estrategia Nacional sobre Adicciones 2017-2024.pdf` |
| `ena-2017-2024-evaluacion.txt` | `Evaluacion de la Estrategia Nacional sobre Adicciones 2017-2024.pdf` |
| `plan-infancia-andalucia.txt` | `Plan Estrategico de Salud de la Infancia y la Adolescencia de Andalucia 2023-2027.pdf` |
| `orbita.txt` | `Programa OrbiTA tejido adiposo infantil 2026.pdf` |

Los seis últimos se descargaron el 30/11/2026 de las sedes oficiales (sanidad.gob.es,
pnsd.sanidad.gob.es y dsca.gob.es); la dirección de cada uno consta en
`SUPPORT_DOCUMENTS`. El PDF de indicadores de la EPVSA se incorporó el
03/12/2026 desde la [ficha oficial de la Estrategia](https://www.juntadeandalucia.es/organismos/presidenciasanidadyemergencias/areas/sanidad/planificacion/estrategia-promocion-vida-saludable-andalucia.html).

`plan-infancia-andalucia.txt` y `orbita.txt` se extrajeron el 07/12/2026 con
`pdftotext -raw` de los originales descargados ese día de la Junta de Andalucía.
En el Plan de Infancia, la página impresa es una menos que la del PDF
(p. 66 impresa = p. 67 del PDF); las referencias usan la impresa.

La extracción no es una edición del documento: conserva los saltos de línea y los
cortes de palabra del PDF, que la prueba normaliza. En `mayores.txt` las cifras de
algunas tablas salen ilegibles por la fuente tipográfica del PDF; esas cifras se
comprueban en el PDF, no en este texto.

Para añadir un documento: guardar su PDF en `strategic-frameworks/`, extraer su
texto con el mismo comando y nombrar el archivo con el identificador del documento
en `SUPPORT_DOCUMENTS`.

`epvsa-seguimiento.txt` se extrae con `pdftotext -layout` de las páginas 14 y
16 del seguimiento EPVSA. En la página 14 la extracción `-raw` pierde los
espacios de la cabecera del indicador infantil.

`epvsa-p02.txt` y `epvsa-p04.txt` a `epvsa-p15.txt`, junto con
`epvsa-programas.txt` («Programas por ámbito o sector de actividad»), se
extrajeron el 13/12/2026 con `pdftotext -raw` de los PDF oficiales descargados
ese día de la ficha de la Estrategia. Son la fuente de
`src/domain/agenda/epvsaProgramMeasures.ts`.
