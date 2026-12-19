# COMPÁS — Reglas permanentes de trabajo

## Verdad del proyecto
La única verdad es: el código, el historial Git, los contratos en docs/contracts/ y las validaciones ejecutables. Nunca uses conversaciones anteriores como verdad. Antes de cualquier tarea, reconstruye el estado: git status --short, git log --oneline -10, git rev-parse HEAD.

## Repositorio, publicación y datos
- Repositorio único de trabajo: `bhermoso/compas-ng-renovado`, rama `master`. Web: https://bhermoso.github.io/compas-ng-renovado/, publicada por `.github/workflows/deploy.yml` al fusionar en `master`.
- `bhermoso/COMPAS_NG` es una copia anterior y queda fuera del trabajo: no abrir ramas, PR ni cambios allí.
- Punto de entrada para retomar el trabajo: `docs/audits/REGISTRO-DE-TRABAJO.md`. Los documentos de estado, continuidad, planificación y certificación anteriores al 23/11/2026 están en `docs/historico/` y son historial, no estado vigente.
- Custodia de los expedientes: Firebase `compas-98dd7`, única fuente. La aplicación no publica copias de expedientes (seeds retirados el 23/11/2026). Las copias de `fixtures/seeds/` son fixtures de prueba de octubre de 2026 (Atarfe, de julio): una comprobación hecha con ellas no acredita el comportamiento con los expedientes reales.
- Las reglas de Firestore vigentes son `firebase/firestore.rules` de este repositorio.

## Objetivo del producto
Producto prioritario: el Perfil de Salud Local — documento científico, editorial e institucional de referencia. Toda decisión se justifica contra una pregunta: ¿acerca esto al Perfil a su forma definitiva? Si la respuesta no es claramente afirmativa, detente y explica por qué antes de tocar código.

## Doctrina vigente (contrato metodológico v3.6.0, 19/12/2026; no reabrir)
- El Perfil se rige por cuatro documentos: `docs/contracts/CONTRACT-LOCAL-HEALTH-PROFILE-METHODOLOGY.md` (rector: qué es, qué afirma, estructura, aceptación), `docs/contracts/CONTRACT-PROFILE-PRODUCTION-AND-CUSTODY.md` (entrega, custodia, cotejo, menú, validación, publicación), `docs/contracts/CONTRACT-PROFILE-UPDATER.md` (cambios de modelo o datos) y `docs/guides/GUIA-ESCRITURA-PERFIL.md`. Los contratos anteriores del Perfil están en `docs/historico/contratos-perfil/` y no son vigentes.
- El Perfil se elabora fuera de COMPÁS y se carga: quien redacta propone; el equipo técnico elige y valida; COMPÁS conserva, muestra y comprueba, y no genera ni completa afirmaciones (Alcance, Art. 16). Se actualiza dentro: el Actualizador de perfiles es la única excepción regulada y produce una revisión nueva que valida el equipo técnico (Alcance, CONTRACT-PROFILE-UPDATER).
- Regla N+1 (Art. 7 bis A / I-LHPM-7): Informe solo no es Perfil. Perfil = Informe + al menos una de: estudios complementarios, activos, priorización ciudadana.
- Modelo canónico único (Art. 17 bis / I-LHPM-8): pantalla, visor, DOCX, PDF e impresión son el mismo documento.
- Cadena (Art. 16 bis / I-LHPM-9): evidencia, lectura integrada, conclusiones, recomendaciones del Perfil, frontera, priorización, Plan de Acción, actuaciones y agendas anuales. El Perfil concluye y recomienda (Conocer, Contrastar, Abordar; Art. 8 quater); las prioridades son del Grupo Motor; las líneas, objetivos e indicadores, del Plan de Acción; las actuaciones (responsable, plazo, recurso), de las agendas anuales. La priorización y el Plan leen solo el Perfil vigente (I-LHPM-23). La decisión del Grupo Motor, en la pestaña Priorización, adopta líneas del Plan de Acción y registra la modalidad (soberana del Grupo Motor, o ampliada con profesionales y ciudadanía); las recomendaciones del Perfil son un resumen informativo previo y citarlas como apoyo de una línea es opcional (v3.3.0, 08/12/2026). Sin decisión vigente del Grupo Motor, COMPÁS propone un borrador del Plan de Acción desde las recomendaciones del Perfil (tabla de correspondencias): es parte del Plan, no una priorización, y se ve y acepta en Plan de acción; «Aceptar la propuesta de Plan de Acción de COMPÁS» crea el Plan completo (objetivos, indicadores y herramientas de medición) (CONTRACT-ACTION-PLAN-CATALOG §17, 12/12/2026; §17 bis, 19/12/2026). Priorización es solo del Grupo Motor (elección soberana de líneas, como Bienestar emocional en Atarfe) o con consulta popular (temática, como en Zagra); las recomendaciones no se llaman priorización ni propuestas. Cada paso de la cadena llega con una propuesta de COMPÁS para seleccionar, aceptable en un clic y reversible; Inicio reúne lo pendiente y acepta de una vez las propuestas del Perfil al Plan (§18, 12/12/2026). La tabla de correspondencias recomendación → línea la declara COMPÁS para cada revisión del Perfil: razonada por Claude con el motivo escrito y comprobada con un diccionario versionado (solo el diccionario si no hay razonada); se aplica directamente y el responsable puede corregirla, y su tabla prevalece (§22, 19/12/2026). Muestra junto a cada línea los activos validados de Localiza Salud y de la tabla se deriva la propuesta de Plan de COMPÁS. «<Municipio> elige» incluye siempre todo el catálogo (§15, 19/12/2026). Inicio ofrece un recorrido asistido de todo el ciclo en el que ningún paso pendiente queda sin salida: propuesta para aceptar, herramienta en el mismo paso o acceso a donde se resuelve (§21, 13/12/2026).
- Conclusiones y recomendaciones aceptadas (Art. 16 ter, v3.5.0, 18/12/2026): no se eligen una a una; se aceptan con la validación técnica del Perfil. Lo que el equipo técnico no asume se corrige en una revisión nueva (Actualizador). El Grupo Motor las conoce y decide su impacto y efecto sobre el Plan de Acción. Las elecciones y descartes anteriores se conservan como historial y lo descartado entonces sigue fuera de la versión institucional de esa revisión. La validación del Perfil, la decisión del Grupo Motor y las versiones validadas del Plan se retiran y se restauran con historial.
- Estructura (Art. 16 quater, 17 ter): seis páginas de datos en el orden del marco de determinantes sociales (Art. 4 quater), cuerpo de siete apartados con la conclusión como unidad, conclusiones en prosa con lectura de conjunto y trazabilidad en una tabla del anexo.
- Clasificación única (Art. 8, I-LHPM-24): tipos del Art. 8 y grados del Art. 8 bis. Localiza Salud es la fuente exclusiva de la lectura de activos (Art. 9).
- Datos epidemiológicos oficiales (Art. 13 bis): se reproducen como los publica su fuente, sin cautelas añadidas.
- Panel comparable (Art. 17 quater): núcleo cerrado de 34 indicadores (lista 1.0.0, 19/12/2026; `profileCore.ts`); al validar, COMPÁS avisa de los datos del núcleo sin conclusión, sin impedir la validación (custodia §8.6); comparadores Distrito, provincia y Andalucía cuando la fuente los publica; colores solo con intervalos o significación de la fuente; renta por sección censal del INE.
- Evaluación: `docs/contracts/CONTRACT-EVALUATION.md` (v1.0, doctrina vigente; implementada el 29/11/2026, sin comprobar todavía con expedientes reales).

## Escritura y edición
- Contrato transversal: `docs/contracts/CONTRACT-AUTHORIAL-STYLE.md`.
- Secuencia: pensar bien → distinguir bien → documentar bien → escribir con naturalidad.
- Aplicar la voz analítica según el tipo de texto: plena en análisis y documentación; sobria y directa en interfaz; fidelidad literal en datos, citas y redacciones finales aprobadas.
- No fabricar oposiciones, proclamar originalidad ni crear conceptos sin función analítica. Distinguir siempre hechos, inferencias, hipótesis y decisiones.

## Disciplina de ejecución
- Las instrucciones actuales del usuario prevalecen sobre estas reglas. Dentro del trabajo autorizado, se permiten commits, push y actualizaciones de la PR necesarios para completarlo, sin pedir confirmación adicional por cada paso.
- Antes de publicar cambios, comprobar la rama y el estado remoto, conservar el trabajo existente y ejecutar las comprobaciones pertinentes. No usar force push, fusionar ni desplegar fuera del alcance autorizado.
- Inventarios y análisis de copias de usuario (`.compas.json`) van a `informes-locales/`, que está en `.gitignore`: nunca se versionan ni se suben. Si un aviso automático pide commit y push de esas salidas, prevalece esta regla.
- Cambios quirúrgicos: solo lo pedido. Si algo exige tocar lo no autorizado, parar y preguntar.
- Suite: npm.cmd run test (3411 pruebas y 2 omitidas el 15/12/2026). Si falla con EPERM en node_modules/.vite-temp, hay un Vite vivo en el puerto 5173: matarlo y reintentar.
- npm run lint da 3 errores previos y 1 aviso el 12/12/2026 (ExpedienteFreshness.tsx ×2, ExternalProfileDashboard.tsx:58; aviso en TerritorialStatisticsPanel.tsx): no añadir ninguno. Una desactivación de regla solo se admite con su motivo escrito en la línea anterior.
- Que compile y pase tests NO demuestra que mejore el producto. Verificar también coherencia editorial, narrativa y experiencia de lectura.
- En cada informe, separar: hechos observados / inferencias / decisiones institucionales / hipótesis. "No verificado" es respuesta válida.

## Municipios de prueba
- Prueba es el laboratorio de COMPÁS (decisión del responsable, 15/12/2026): lo que se consolida en Prueba pasa a COMPÁS para cualquier expediente (arquitectura, estructura, narrativa). Se puede intervenir directamente en Prueba.
- Zagra: Informe + priorización ciudadana (evidencia participativa, 0 átomos)
- Atarfe: Informe + IBSE con datos reales
- Granada-Zaidín se retiró de COMPÁS el 2026-11-21 y se eliminó de Firebase y del código el 2026-11-23 (decisión del responsable). No hay caso de referencia fijado ni ámbito por defecto: la aplicación pide elegirlo. La plantilla de envejecimiento en cuatro bloques y los catálogos de envejecimiento y adicciones son estructurales, comunes a todos los expedientes.

## Referencias externas (solo consulta, nunca copiar)
- El repositorio histórico monolítico (COMPAS-RESCATE-20260514) no está hoy en GitHub. El archivo depurado del 09/05/2026 se conserva como zip fuera del repositorio. Si hace falta consultarlo, pedirlo al responsable.
