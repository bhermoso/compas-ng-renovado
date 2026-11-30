# Texto extraído de los PDF del repertorio estratégico

Cada archivo es el texto de un PDF de `docs/source-material/strategic-frameworks/`,
extraído con `pdftotext -raw` (poppler 24.02.0) el 30/11/2026. Sirve para comprobar
que las entradas del repertorio estratégico (`src/domain/strategy/StrategicRepertoire.ts`)
reproducen literalmente su fuente (prueba `tests/strategic-repertoire.test.ts`).

| Archivo | PDF de origen |
| --- | --- |
| `pesma-a.txt` | `PESMAA 2026-2029.pdf` |
| `epvsa.txt` | `08_Lineas_EPVSA_02abril24.pdf` |
| `esca.txt` | `Estrategia de Salud Comunitaria de Andalucia 2026-2030-ESCA.pdf` |
| `esa-2030.txt` | `Estrategia de Salud de Andalucia 2030-ESA.pdf` |
| `mayores.txt` | `Plan de mayores 2020-23.pdf` |

La extracción no es una edición del documento: conserva los saltos de línea y los
cortes de palabra del PDF, que la prueba normaliza. En `mayores.txt` las cifras de
algunas tablas salen ilegibles por la fuente tipográfica del PDF; esas cifras se
comprueban en el PDF, no en este texto.

Para añadir un documento: guardar su PDF en `strategic-frameworks/`, extraer su
texto con el mismo comando y nombrar el archivo con el identificador del documento
en `SUPPORT_DOCUMENTS`.
