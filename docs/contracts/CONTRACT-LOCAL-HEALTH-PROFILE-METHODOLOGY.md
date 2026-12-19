# CONTRACT-LOCAL-HEALTH-PROFILE-METHODOLOGY

> Contrato metodológico canónico del Perfil de Salud Local (PSL) en COMPÁS.
> Versión 3.6.0 — 2026-12-19 (historial en el registro de revisiones)
> Estado: VIGENTE. Contrato rector del Perfil.
>
> Este contrato define qué es metodológicamente un Perfil de Salud Local, qué
> puede afirmar y qué no, cómo se construye su evidencia, cómo se estructura y
> qué condiciones debe cumplir para ser aceptable como documento institucional.
>
> No describe implementación ni tipos de datos. El Perfil se rige por cuatro
> documentos, cada uno con su pregunta:
>
> | Documento | Responde a |
> |---|---|
> | Este contrato | Qué es el Perfil, qué puede afirmar, cómo se estructura y cuándo es aceptable |
> | [`CONTRACT-PROFILE-PRODUCTION-AND-CUSTODY`](CONTRACT-PROFILE-PRODUCTION-AND-CUSTODY.md) | Cómo llega un Perfil a COMPÁS y cómo se custodia, se coteja, se elige, se valida y se publica |
> | [`CONTRACT-PROFILE-UPDATER`](CONTRACT-PROFILE-UPDATER.md) | Cómo se aplica un cambio de modelo o de datos a cualquier expediente |
> | [Guía de escritura del Perfil](../guides/GUIA-ESCRITURA-PERFIL.md) | Cómo se escribe: lector, voz, prosa, citas y comprobación antes de entregar |
>
> Si otro documento contradice a este, prevalece este.

---

## Alcance

Este contrato rige el Perfil de Salud Local de COMPÁS, lo redacte quien lo redacte. Desde el 29 de octubre de 2026 el Perfil se elabora fuera de la aplicación y se carga en el expediente; COMPÁS no genera diagnóstico.

El reparto de papeles es este:

- **Quien redacta propone.** El equipo redactor, persona o equipo identificable, escribe el Perfil completo: páginas de datos, cuerpo, conclusiones, recomendaciones y anexo, conforme a este contrato y a la guía de escritura.
- **El equipo técnico valida.** El equipo técnico del municipio valida la revisión (Art. 17); con ella acepta sus conclusiones y recomendaciones (Art. 16 ter).
- **COMPÁS conserva, muestra y comprueba.** Custodia los originales, presenta el documento y el menú de elección, registra elecciones y validaciones y comprueba lo que puede comprobarse sin interpretar. No completa, no reescribe y no genera afirmaciones del Perfil.
- **COMPÁS actualiza lo declarado.** La única excepción es el Actualizador de perfiles (`CONTRACT-PROFILE-UPDATER`). Aplica cambios de modelo o de datos con reglas fijas, iguales en todos los expedientes: compila frases descriptivas con valores publicados y citados, sustituye las cifras enlazadas a una conclusión, marca para revisar las conclusiones cuya condición deja de cumplirse e incorpora el texto que llega redactado de fuera. No redacta conclusiones ni recomendaciones. Su resultado es siempre una revisión nueva, que solo pasa a vigente cuando el equipo técnico la valida.

Este contrato aplica a todo Perfil que se cargue, conserve, elija, valide o publique en COMPÁS, y a sus revisiones.

Este contrato no aplica a:
- El Plan de Acción, la Agenda ni el Marco de Seguimiento.
- El Motor de Traducción Estratégica ni sus outputs.
- El Plan Local de Salud compilado.

---

## Capítulo I — Naturaleza y finalidad

### Art. 1. Naturaleza del Perfil

El Perfil de Salud Local es el instrumento de síntesis interpretativa del diagnóstico territorial. Su naturaleza es epistémica: organiza, interpreta y presenta lo que la evidencia disponible revela sobre el estado de salud de una comunidad municipal.

El Perfil **no es**:

- Un plan. No contiene compromisos, actuaciones ni plazos.
- Una declaración de intenciones. No anticipa lo que se va a hacer.
- Un documento del sistema sanitario. Es del municipio, validado por el equipo técnico de salud pública.
- Un catálogo de servicios sanitarios. Los servicios que el sistema sanitario presta en el territorio son activos o datos de contexto, no el objeto del diagnóstico.
- Un producto eterno. Tiene un momento de generación, un responsable y una vigencia implícita ligada al siguiente ciclo diagnóstico.

### Art. 2. Finalidad

La finalidad del Perfil es proporcionar al municipio, al Distrito Sanitario y a la Junta de Andalucía una lectura organizada, trazable y revisable de la situación de salud del territorio, como base para las decisiones de planificación que deberán tomarse en etapas posteriores.

El Perfil existe para que el diagnóstico preceda a la planificación y no la justifique. No existe para legitimar decisiones ya tomadas. No existe para reemplazar el juicio del equipo técnico. No existe para producir compromisos de acción de forma automática.

### Art. 3. Separación entre diagnóstico, priorización, planificación y decisión

El Perfil pertenece a la etapa de síntesis diagnóstica. Las etapas de priorización, planificación y decisión institucional son posteriores y dependen metodológicamente del Perfil, pero no están contenidas en él.

| Etapa | Pregunta que responde | Producto |
|---|---|---|
| **Diagnóstico (Perfil)** | ¿Qué dice la evidencia sobre el territorio? | PSL |
| **Priorización** | ¿Qué necesidades merecen atención preferente? | Deliberación del Grupo Motor |
| **Planificación** | ¿Qué se quiere conseguir y cómo se medirá? | Plan de Acción: líneas estratégicas, objetivos e indicadores |
| **Implantación** | ¿Qué se hace, quién, con qué recursos y cuándo? | Actuaciones y agendas anuales de implantación del PLS |
| **Decisión** | ¿La corporación asume el plan como compromiso institucional? | PLS aprobado |

El Perfil concluye y orienta. No decide. Formula recomendaciones del Perfil derivadas de sus conclusiones y lagunas (Art. 8 quater): qué conocer, qué contrastar, qué abordar. No selecciona prioridades, no asigna líneas estratégicas, no fija actuaciones operativas (responsable, plazo, recurso, indicador de ejecución), no asume compromisos y no sustituye la deliberación del Grupo Motor.

La recomendación del Perfil propone, la priorización elige, el Plan de Acción fija líneas, objetivos e indicadores, las agendas anuales concretan las actuaciones y la decisión compromete.

La mezcla de estas etapas en el contenido del Perfil es un defecto metodológico grave que invalida el diagnóstico como base de planificación.

---

## Capítulo II — Identidad territorial

### Art. 4. Singularidad territorial

El Perfil de Salud Local es singular: no puede pertenecer a otro municipio. Esta singularidad no es administrativa; es metodológica.

Un Perfil es singular cuando:
- La lectura territorial emerge de la evidencia específica de ese municipio, no de plantillas ni de textos tipo.
- Los activos comunitarios identificados son los de ese territorio.
- Las tensiones entre fuentes reflejan las contradicciones reales de ese contexto.
- Las cautelas metodológicas se refieren a las limitaciones concretas de los estudios realizados en ese municipio.

Un Perfil que podría intercambiarse con el de otro municipio sin que ningún lector lo notara no ha cumplido su función metodológica.

### Art. 4 bis. Unidades de lectura derivadas del expediente

Las unidades en que el Perfil organiza su lectura integrada se derivan del expediente del municipio. No proceden de una lista de temas fija ni del índice del Informe de Salud.

1. **Existencia.** Una unidad existe cuando al menos una fuente del expediente la sostiene: una prioridad ciudadana, un problema documentado en el Informe o en los estudios, o un grupo de activos. Sin fuente, no hay unidad.
2. **Temas como coordenadas.** Los temas de salud (los de la papeleta de priorización temática y los que añada el Informe) sirven para situar y cruzar fuentes. No determinan qué unidades se escriben.
3. **Tres planos.** Cada unidad cruza capacidad (activos), necesidad documentada (Informe y estudios) y voz (priorización ciudadana y material cualitativo). Un plano sin fuente se declara como laguna (Art. 8), no se rellena.
4. **Correspondencia declarada.** La relación entre temas del Informe, temas de la priorización y ámbitos de activos consta en una tabla declarada, versionada y validada por una persona. Ningún emparejamiento se infiere del texto.
5. **Orden de la lectura dentro de la unidad:** lo que sostiene la salud, lo que se sabe del problema y su escala, lo que dice la comunidad, lo que falta saber y lo que queda para la priorización.

### Art. 4 ter. Ejes de lectura declarados

Un tema que el Informe de Salud trata y que la priorización temática no recoge (el envejecimiento y la dependencia, por ejemplo) no genera por sí solo una unidad de lectura. Puede hacerlo si una persona del equipo técnico lo declara como eje de lectura.

1. **Declaración.** El eje se declara con su definición, las dimensiones del Informe que agrupa y la autoría y la fecha de quien lo declara. Sin declaración, el tema no genera unidad ni conclusión.
2. **Estatuto.** Un eje es una agrupación de evidencia, no un hallazgo. Declararlo no lo prioriza: priorizar corresponde al Grupo Motor (Art. 3).
3. **Versión.** Cada cambio del eje es una versión nueva, con autoría y fecha.

### Art. 4 quater. Marco de los determinantes sociales de la salud

El Perfil es un informe de salud basado en los determinantes sociales. Su marco de lectura común, igual en todos los municipios, es el de la Comisión sobre Determinantes Sociales de la Salud de la OMS (Solar e Irwin, *A conceptual framework for action on the social determinants of health*, OMS, 2010), en la adaptación de la Comisión para Reducir las Desigualdades Sociales en Salud en España (*Avanzando hacia la equidad*, Ministerio de Sanidad y Política Social, 2010; Gac Sanit. 2012;26(2):182-189).

1. **Orden de lectura.** El Perfil recorre el marco en este orden: contexto y población; ejes de desigualdad o determinantes estructurales (renta y su distribución, nivel educativo, ocupación, sexo, edad, origen y territorio); condiciones de vida o determinantes intermedios (empleo y paro, ingresos y prestaciones, hogares, convivencia y soledad, vivienda); servicios sanitarios y sociales; y salud y bienestar.
2. **Estatuto.** El marco organiza la evidencia y la lectura; no es un hallazgo ni prioriza. No sustituye a los ejes de lectura que declare el equipo (Art. 4 ter), que se sitúan dentro de él.
3. **Relación con la salud.** Situar un resultado de salud junto a un determinante no demuestra que el determinante lo cause. La lectura de conjunto puede señalar coincidencias territoriales o por grupo de población que la evidencia muestre, con el grado de sustento que permita (Art. 8 bis); no afirma causalidad.
4. **Desigualdad, no solo media.** Cada eje se lee, cuando la fuente lo permite, por sexo, por edad, por origen y por sección censal. Si la fuente solo publica la media municipal, el Perfil lo declara: la ausencia de desagregación no equivale a ausencia de desigualdad.

*Consecuencia si se viola:* el Perfil vuelve a ser un inventario de indicadores sanitarios con un apartado social al margen, y no puede explicar por qué la salud se distribuye como se distribuye.

### Art. 5. Perfil como explicación territorial

El Perfil no es la acumulación de datos: es su explicación. La diferencia entre acumular y explicar es la distinción entre el expediente —que contiene los datos— y el Perfil —que los organiza en una lectura con sentido.

La explicación territorial del Perfil tiene tres movimientos:

1. **Descripción:** qué datos existen y qué muestran.
2. **Interpretación:** qué patrones emergen, qué tensiones existen entre fuentes, qué áreas del territorio merecen atención.
3. **Delimitación:** qué no se puede afirmar con la evidencia disponible, qué está fuera del alcance del diagnóstico, qué permanece incierto.

El tercer movimiento es tan importante como los dos primeros. Un Perfil que explica sin delimitar su propio alcance genera falsa certeza.

### Art. 6. Razonamiento multidisciplinar

El Perfil integra evidencia de naturaleza distinta: epidemiológica, sociológica, psicológica, comunitaria, cualitativa. Esta integración no se resuelve mediante jerarquías entre disciplinas.

La evidencia cuantitativa no tiene primacía sobre la evidencia comunitaria cualitativa. Las dos tienen condiciones de validez distintas y aportan conocimiento complementario. El Perfil reconoce esta complementariedad y evita presentar una sola dimensión como suficiente.

Cuando distintas disciplinas o fuentes producen resultados que apuntan en direcciones opuestas, el Perfil declara la contradicción. No la resuelve artificialmente.

---

## Capítulo III — Evidencia y afirmaciones

### Art. 7. Familias de evidencia admisibles

El Perfil puede integrar evidencia de las siguientes familias:

| Familia | Tipo de conocimiento que aporta |
|---|---|
| **Indicadores cuantitativos** | Estado de salud medible: bienestar socioemocional, apoyo social, salud percibida, hábitos |
| **Determinantes sociales** | Condiciones que estructuran el estado de salud: nivel educativo, empleo, vivienda, entorno |
| **Activos comunitarios** | Recursos, capacidades y fortalezas del territorio movilizables para la salud |
| **Evidencia cualitativa** | Perspectivas, relatos y conocimiento experiencial de los actores del territorio |
| **Participación ciudadana** | Prioridades, percepciones y preferencias de la comunidad expresadas en el proceso participativo |
| **Informes institucionales** | Diagnósticos producidos por el sistema sanitario, servicios sociales u otras instituciones |
| **Evidencia longitudinal** | Cambios observados entre ciclos diagnósticos anteriores y el actual |
| **Cautelas metodológicas** | Limitaciones de las fuentes anteriores que condicionan la interpretación |
| **Marcos estratégicos y normativos** | Orientaciones programáticas autonómicas o estatales relevantes para la planificación: Estrategia de Salud de Andalucía 2030 (ESA), EPVSA, ESCA, Plan Estratégico de Salud Mental y Adicciones de Andalucía 2026–2029 (PESMAA), RELAS y otros que el expediente incorpore |

Ninguna familia tiene rango superior a las demás. El Perfil declara de qué familia proviene cada afirmación y con qué nivel de confianza metodológica.

### Art. 7 bis. Estatuto del Informe de Salud como fuente primaria

El Informe de Salud del municipio (Informe de Situación de Salud u equivalente) tiene un estatuto diferenciado del resto de las fuentes de evidencia:

1. **Es la base epidemiológica oficial del Perfil.** Sintetiza el estado de salud de la población desde la perspectiva del sistema sanitario público. El Perfil lo referencia como fuente primaria, no lo sustituye.
2. **Se preserva íntegro.** El Informe de Salud se carga, conserva y visualiza como documento, no como evidencia atomizada. COMPÁS no lo transforma en unidades de evidencia ordinarias del expediente.
3. **No se atomiza.** Las secciones del Informe no se convierten en unidades de evidencia del expediente ni alimentan una lectura automática. El Perfil cita el Informe con su apartado, tabla o página.
4. **El Perfil contextualiza el Informe, no lo reemplaza.** Lo que el Perfil añade, una vez cumplida la regla N+1, es la lectura integrada: determinantes sociales, estudios complementarios, activos y capacidades, y priorización ciudadana. Esta lectura enriquece el Informe sin modificarlo.
5. **Admite DOCX y PDF.** Ambos formatos se aceptan. El DOCX permite visualización estructurada; el PDF se preserva como fuente primaria sin extracción de contenido.

### Art. 7 bis A. Regla N+1 del Perfil

El Informe de Salud constituye la base epidemiológica oficial del Perfil, pero por sí solo no constituye un Perfil de Salud Local. El Informe de Salud solo es el componente **N**.

Hay Perfil cuando esa base se interpreta a la luz de al menos una fuente adicional (**+1**) perteneciente a una de estas tres familias:

1. Estudios Complementarios.
2. Activos y capacidades del territorio.
3. Priorización ciudadana.

Cualquiera de estas fuentes puede activar la regla N+1, en cualquier combinación. El Perfil no resume el Informe de Salud: lo cruza con evidencia territorial adicional. Si solo existe el Informe de Salud, el producto sigue siendo el Informe de Salud, no un Perfil.

### Art. 7 ter. Limitaciones diagnósticas y áreas territoriales

Las observaciones sobre la calidad de la base documental (ausencia de determinantes, cautelas metodológicas, base insuficiente) son **limitaciones diagnósticas**, no áreas territoriales de intervención.

**Reglas de separación obligatorias:**

- Una carencia de información no es un área de intervención territorial.
- Una cautela metodológica no es una candidatura para la deliberación del Grupo Motor.
- La ausencia de determinantes identificados no puede escalar a área priorizable.
- Las discrepancias de método entre fuentes no son áreas de intervención.
- Las limitaciones diagnósticas se declaran como lagunas (Art. 8) o decisiones posteriores, no como áreas.

Solo pueden pasar a la sección de áreas de intervención del Perfil los aspectos que representen **tensiones territoriales sustantivas** con base en datos reales: convergencia de determinantes, activos en relación con necesidades identificadas, hallazgos participativos contrastados con indicadores. Las limitaciones diagnósticas se muestran, como máximo, como "Aspectos pendientes de contraste" o "Limitaciones del diagnóstico".

### Art. 7 quater. Cierre del Perfil

El Perfil se cierra con sus conclusiones y sus recomendaciones (Art. 16 quater, apartados 2 a 5). Ese cierre no es un Plan de Acción.

El cierre establece:
- Qué comprensión del territorio emerge del conjunto del diagnóstico.
- Qué tensiones o patrones deben contrastarse con el Grupo Motor.
- Qué capacidades territoriales pueden sostener el proceso comunitario.
- Qué incertidumbres deben quedar explícitas antes de la priorización.
- Qué recomendaciones del Perfil se derivan de las conclusiones y de las lagunas (Art. 8, tipo «Recomendación del Perfil»; Art. 8 quater).

Cada recomendación cita las conclusiones o lagunas de las que deriva y, si se apoya en una relación, su grado de sustento (Art. 8 bis). Una recomendación de tipo «Abordar» solo puede apoyarse en relaciones de grado 1 o 2.

El cierre no establece compromisos, no selecciona prioridades y no asigna líneas estratégicas, no ordena las recomendaciones entre sí y no fija actuaciones operativas (responsable, plazo, recurso, indicador de ejecución). Las líneas, los objetivos y los indicadores pertenecen al Plan de Acción; las actuaciones, con su responsable, plazo y recurso, a las agendas anuales de implantación del Plan Local de Salud (CONTRACT-LOCAL-HEALTH-PLAN-DOCUMENT §3.1 bis; CONTRACT-AGENDA-ACTUATIONS). Ambos son productos distintos del Perfil. El Perfil termina cuando el territorio queda comprendido y las recomendaciones están formuladas.

### Art. 8. Tipos de afirmación

El Perfil opera con exactamente ocho tipos de afirmación. Toda afirmación incluida en el Perfil debe ser clasificable en uno de estos tipos. Si no puede clasificarse, debe revisarse antes de incluirse.

**Hecho:** afirmación que describe un dato observado, con fuente identificada y trazable.
*Ejemplo: "El 32,8 % de la muestra adulta declara sueño de duración insuficiente (Sueño-EAS, n=152 válidos)."*

**Interpretación:** afirmación que da sentido a uno o varios hechos en el contexto del territorio. Requiere autoría humana explícita y no puede generarse automáticamente.
*Ejemplo: "La convergencia entre bajo apoyo social funcional y alto porcentaje de sueño insuficiente sugiere un patrón de aislamiento social que merece atención diagnóstica."*

**Hipótesis:** afirmación sobre relaciones causales o patrones no demostrados en la evidencia disponible, formulada como posibilidad para orientar la planificación.
*Ejemplo: "Es posible que la dispersión geográfica de las pedanías esté relacionada con la escasez de activos comunitarios en esas zonas."*

**Recomendación del Perfil:** afirmación propositiva derivada de una o varias conclusiones o lagunas, que indica qué conviene conocer, contrastar o abordar (Art. 8 quater). Requiere autoría humana explícita, cita las conclusiones o lagunas de las que deriva y, si se apoya en una relación, el grado de sustento de esta (Art. 8 bis). No fija responsable, plazo, recurso, indicador de ejecución, prioridad ni línea estratégica.
*Ejemplo: "Si el Grupo Motor confirma la soledad no deseada como problema, se recomienda abordar su conexión con los activos de participación declarados por el equipo técnico."*

**Percepción:** afirmación que recoge el conocimiento experiencial de actores del territorio, sin pretensión de validación cuantitativa.
*Ejemplo: "Las personas mayores del municipio señalan el transporte como barrera principal de acceso a los servicios de salud."*

**Cautela:** afirmación que limita el alcance de otra afirmación o advierte sobre condiciones que reducen su fiabilidad.
*Ejemplo: "El tamaño muestral del estudio IBSE (n=47) es insuficiente para estimaciones estables por grupo de edad."*

**Laguna:** declaración de que una dimensión relevante del territorio no está cubierta por la evidencia disponible.
*Ejemplo: "No se dispone de datos sobre salud mental adulta en este municipio en el ciclo diagnóstico actual."*

**Decisión posterior:** declaración explícita de que un aspecto del diagnóstico no puede resolverse en el Perfil y debe ser objeto de deliberación en la etapa de priorización o planificación.
*Ejemplo: "La comparación entre el bienestar socioemocional escolar y los determinantes socioeconómicos requiere una discusión deliberativa que el Grupo Motor debe abordar en la etapa de priorización."*

El Perfil declara siempre el tipo de afirmación que realiza. Las interpretaciones no se presentan como hechos. Las hipótesis no se presentan como interpretaciones. Las lagunas no se ocultan.

**Clasificación única.** El estatuto de una afirmación se rige solo por estos ocho tipos y, cuando se apoya en una relación, por los tres grados del Art. 8 bis. No se usan otras clasificaciones del conocimiento ni del estatus causal.

### Art. 8 bis. Relaciones entre determinantes y problemas de salud

El Perfil puede formular relaciones entre potenciales determinantes y problemas de salud del territorio. Toda relación es una hipótesis (Art. 8) y cumple estas condiciones:

1. **Sustento declarado.** Cada relación cita su base: estudio, guía, encuesta o tabla, con año, población y escala. Una relación sin fuente verificable no entra como relación; puede figurar como laguna («relación plausible sin fuente verificada») para contraste con el Grupo Motor.
2. **Grado de sustento, declarado en cada relación.**
   - *Grado 1 — Observada en el territorio:* ambos extremos constan en la evidencia local del mismo ciclo. Describe coexistencia, no causa.
   - *Grado 2 — Documentada en referencia externa:* la relación procede de una fuente de ámbito superior o de la literatura, con fuente verificable (por ejemplo, valores de la Encuesta Andaluza de Salud para Andalucía o Granada), etiquetada «no local». No sustituye el dato municipal.
   - *Grado 3 — Plausible, sin sustento verificado:* se marca «no verificado». No sostiene una recomendación de tipo «Abordar»; admite recomendaciones de tipo «Conocer» y «Contrastar» (Art. 8 quater).
3. **Lenguaje proporcionado al sustento.** «Se asocia con», «coexiste con» o «es compatible con». «Causa», «provoca» o «explica» solo cuando la fuente citada demuestra causalidad y así lo dice.
4. **Tabla declarada.** Las relaciones elegibles proceden de una tabla versionada y validada por una persona, como las correspondencias del Art. 4 bis. COMPÁS no infiere relaciones por coincidencia de términos en un texto.
5. **Escala.** Una asociación observada en un ámbito superior no se atribuye al municipio ni a las personas que lo habitan; se declara la escala (Art. 13).
6. **Contraevidencia.** Si consta evidencia que contradice la relación, se declara junto a ella (Art. 14).

### Art. 8 ter. La afirmación como unidad y la cadena de lectura

Cada afirmación del cuerpo del Perfil tiene tipo (Art. 8), texto, evidencia con localización, afirmaciones de las que deriva, grado de sustento cuando se apoya en una relación (Art. 8 bis) y su procedencia. La evidencia es obligatoria; solo la cautela y la laguna pueden limitarse a remitir a otra afirmación. En el cuerpo, el tipo se nota en cómo se dice; los campos constan en la tabla de trazabilidad del anexo (Art. 16 quater).

La conclusión no es un tipo más: es el paso en que las afirmaciones de los pasos anteriores se resumen o se interpretan, y sus afirmaciones son de los tipos que ese paso admite. La lectura de cada unidad (Art. 4 bis) recorre cinco pasos. Cada paso admite solo ciertos tipos y tiene una prohibición propia.

| Paso | Tipos que admite | Prohibido |
|---|---|---|
| Describir | hecho, percepción, laguna | cifra sin año y fuente; dato aproximado; sustituir el dato local por el de otro ámbito |
| Analizar | hecho, percepción, cautela, laguna | umbral sin fuente; presentar una referencia no local como dato municipal |
| Inferir | interpretación, hipótesis, cautela | causalidad sin grado 1 o 2; sostener una recomendación de tipo «Abordar» con una relación de grado 3 |
| Concluir | hecho, interpretación, laguna | conclusión sin evidencia citada |
| Orientar | recomendación del Perfil, decisión posterior, cautela | responsable, plazo, recurso o indicador de ejecución; decidir prioridades o asignar línea estratégica |

1. **Referencias no locales.** Las referencias de ámbito autonómico o provincial (por ejemplo, la Encuesta Andaluza de Salud) entran en el paso de análisis solo como referencia comparativa rotulada «no local», con encuesta, año y tabla. Nunca sustituyen el dato municipal.
2. **Tabla de relaciones.** Las relaciones del paso de inferencia constan en una tabla declarada y versionada, con su grado y su fuente. La valida una persona del equipo técnico, y cada versión lleva su autoría y su fecha.
3. **Autoría.** Todas las afirmaciones del Perfil las redacta el equipo redactor. COMPÁS no genera afirmaciones: puede comprobar que una relación citada consta en la tabla declarada, con su grado y su fuente, y señalar lo que no consta.

*Consecuencia si se viola:* el Perfil contiene frases que no se pueden clasificar ni rastrear, o una recomendación descansa en una relación sin sustento.

### Art. 8 quater. Recomendaciones del Perfil

La recomendación del Perfil es el último paso de la cadena de lectura (Art. 8 ter, «Orientar») y cierra el Perfil. Es de uno de tres tipos:

| Tipo | Qué formula | Deriva de | Condición |
|---|---|---|---|
| **Conocer** | Qué dato cerraría una laguna y en qué fuente o ámbito puede estar | Una laguna, o una conclusión con un límite de información | Ninguna adicional |
| **Contrastar** | Qué debe validar el Grupo Motor o la comunidad antes de dar una cifra o una lectura por buena | Una conclusión o una laguna, de cualquier grado | Ninguna adicional |
| **Abordar** | Una línea de trabajo sobre un problema o una capacidad que las fuentes sostienen | Una conclusión sostenida por una relación de grado 1 o 2 | Grado 1 o 2 (Art. 8 bis) |

Reglas:

1. **Forma.** Verbo en infinitivo y objeto. Declara la conclusión o la laguna de la que deriva y la decisión del Grupo Motor que habilita.
2. **Lo que no es.** No incluye responsable, plazo, recurso, indicador de ejecución, prioridad ni línea estratégica. No ordena las recomendaciones entre sí y no compromete a nadie. Esas determinaciones pertenecen a la priorización, al Plan de Acción (líneas, objetivos e indicadores) y a las agendas anuales de implantación (actuaciones con responsable, plazo y recurso).
3. **Una laguna no es un área de intervención** (Art. 7 ter). Sobre una laguna solo caben recomendaciones de tipo «Conocer» o «Contrastar».
4. **Autoría y aceptación.** La recomendación es de autoría humana (Art. 8) y se acepta con el Perfil validado (Art. 16 ter).
5. **Derivación desde el Plan.** Toda línea, objetivo e indicador del Plan de Acción, y toda actuación de las agendas, debe poder derivarse de una recomendación o de una conclusión del Perfil. El elemento que no pueda derivarse declara la fuente en que se apoya.
6. **Diferencia con el Plan y con la actuación.** La recomendación responde a qué hay que conocer, contrastar o abordar. El Plan de Acción responde a qué se quiere conseguir y cómo se medirá. La actuación de la agenda responde a quién hace qué, cuándo y con qué recursos.

*Consecuencia si se viola:* el Perfil prescribe o prioriza sin deliberación, o recomienda abordar un problema que ninguna fuente sostiene.

### Art. 9. Activos para la salud con rango equivalente a los déficits

El Perfil identifica y presenta los activos comunitarios del territorio —recursos, capacidades, fortalezas, redes, prácticas— con el mismo rango metodológico que los indicadores de necesidad.

Los activos no son un apartado opcional ni un complemento pedagógico del diagnóstico. Son evidencia territorial con valor explicativo propio. Un municipio con indicadores por debajo del referente provincial y un tejido asociativo activo tiene una situación distinta de otro municipio con los mismos indicadores y sin tejido comunitario. El Perfil refleja esta diferencia.

La descripción de activos obedece a las mismas exigencias de trazabilidad que cualquier otra evidencia: fuente identificada, tipo de activo, accesibilidad y relación con las necesidades de salud identificadas.

Localiza Salud es la fuente exclusiva de la lectura de activos del Perfil: solo entra en ella lo que consta en Localiza Salud (Art. 9 bis). Otras fuentes —ERACIS, documentación territorial, material cualitativo, diagnósticos de programas, memorias participativas o informes institucionales— pueden señalar recursos, que se conservan como candidatos pendientes de registro en Localiza y no se cuentan en la lectura. Si el municipio no tiene registros en Localiza Salud, el Perfil lo declara como laguna.

Un Perfil que solo diagnostica déficits viola su función metodológica.

### Art. 9 bis. Estatuto de los activos y patrones de cruce

**Recurso y activo.** Un registro de Localiza Salud es un **recurso** del territorio. Es **activo para la salud** cuando consta su validación conforme a los criterios de registro y validación de activos para la salud en Andalucía, que incluyen su identificación por la comunidad. La validación la declara una persona, por recurso o para todo el documento; el sistema no la infiere. El Perfil nombra cada registro por su estatuto: un recurso sin validación declarada es capacidad potencial y no se presenta como activo.

**Estatuto.** Solo entra en la lectura del Perfil lo que consta en Localiza Salud. Un mapa previo de recursos (guía local, anexo de un perfil anterior, memoria participativa) no está validado: se conserva como candidato y sigue tres estados, cada paso con decisión humana:

| Estado | Entra en la lectura | Presentación |
|---|---|---|
| Candidato previo, sin coincidencia en Localiza | No | Lista de revisión, «pendiente de reconciliación» |
| Revisado y registrado en Localiza Salud | Sí | Recurso con fuente Localiza (capacidad potencial) |
| Validado | Sí | Activo validado |

La coincidencia entre un candidato y Localiza la declara una persona.

**Patrones de cruce.** Cada unidad declara qué combinación de planos sostiene la evidencia, sin umbrales ni puntuaciones:

| Patrón | Afirma | No afirma |
|---|---|---|
| Correspondencia | Necesidad documentada, recurso registrado y voz coinciden | Que el recurso funcione, llegue o se use |
| Recurso sin necesidad documentada | Capacidad no puesta en relación con un problema por el diagnóstico | Que no exista necesidad |
| Necesidad sin recurso registrado | El mapa de Localiza no la cubre | Que el recurso no exista: es una laguna del mapa, no un hallazgo |
| Voz sin contraste | La comunidad lo señala y el Informe no lo trata | Que el Informe lo contradiga |

Las conclusiones del Perfil se formulan por patrón. Siguen siendo conclusiones, no recomendaciones (Art. 16 bis).

### Art. 9 ter. Conexión entre determinantes y activos: de lo deficitario a lo salutogénico

La lectura de cada problema o determinante se acompaña de su lectura de capacidad: los factores y activos que sostienen la salud frente a ese problema o determinante, o la declaración expresa de que no hay activo registrado. No se redacta un párrafo de déficit sin su contraparte.

1. **Conexión declarada.** La conexión entre un activo y un determinante o tema la declara el equipo técnico, por activo, con el tema, la justificación, la autoría y la fecha. Es independiente de las temáticas de Localiza Salud, que no se modifican. El sistema no la infiere de las palabras del nombre o la descripción del activo.
2. **Estatuto.** La conexión es una interpretación de capacidad: qué puede sostener el activo. Su efecto sobre el determinante es una hipótesis salvo que se cite evidencia (Art. 8 bis).
3. **Patrones de cruce.** A los del Art. 9 bis se suman: determinante o problema con activo conectado; determinante o problema sin activo conectado; activo conectado a un determinante sin problema documentado. Cada patrón se declara como tal y ninguno se resuelve por analogía.
4. **Orden de lectura.** Se mantiene el del Art. 4 bis: primero lo que sostiene la salud, después lo que se sabe del problema y su escala, después la voz de la comunidad y por último lo que falta.

### Art. 10. Participación como evidencia

Los resultados del proceso participativo —qué ha seleccionado la ciudadanía como prioritario, qué ha identificado como problema, qué conocimiento experiencial ha aportado— son evidencia del diagnóstico.

Esta evidencia tiene tipo específico (percepción o afirmación participativa) y condiciones de validez propias: representatividad del proceso, acceso de los grupos más vulnerables, método utilizado. El Perfil declara estas condiciones.

La participación ciudadana no decide prioridades en el Perfil: informa el diagnóstico. El Perfil escucha; no decide. Registra qué ha dicho la comunidad; el Grupo Motor delibera sobre cómo integrarlo con el análisis técnico en la etapa de priorización.

Cuando el proceso participativo no se realizó, el Perfil lo declara como laguna y señala su implicación para la completitud del diagnóstico.

### Art. 11. Desigualdades e inequidades

El Perfil incorpora la perspectiva de equidad como dimensión transversal del diagnóstico, no como sección adicional.

En cada dominio de evidencia, el Perfil responde: ¿quién está en peor situación dentro del territorio? ¿Las brechas entre grupos son mayores o menores que las diferencias entre el municipio y su referente territorial? ¿El proceso participativo ha dado voz a los grupos con mayor riesgo de salud?

Cuando los datos no permiten desagregar por grupo de población, el Perfil lo declara como limitación metodológica. Los agregados globales que ocultan inequidades sin declarar ese ocultamiento son metodológicamente inaceptables.

---

## Capítulo IV — Rigor metodológico

### Art. 12. Comparación territorial y temporal

**Comparación territorial**

Cada indicador cuantitativo del Perfil se presenta con su referente de comparación: provincial, autonómico o normativo del instrumento. Un indicador sin referente es descriptivo; con referente, es diagnóstico.

Cuando no existe referente disponible, el indicador se presenta sin comparación y se declara esa ausencia. Presentar un indicador como si la comparación fuera posible cuando no lo es constituye una falsedad metodológica.

En COMPÁS, el referente provincial es más informativo que el referente nacional para municipios andaluces de tamaño pequeño y medio, por razones de comparabilidad socioeconómica y demográfica. El referente nacional se usa cuando no existe referente provincial o cuando el instrumento tiene validación normativa de ámbito estatal sin desagregación provincial.

**Comparación temporal**

Cuando existe evidencia de ciclos anteriores, el Perfil registra la evolución de los indicadores entre ciclos. La evidencia longitudinal es una familia de evidencia con las mismas garantías de trazabilidad que cualquier otra.

Cuando no existe evidencia de ciclos anteriores, el Perfil lo declara. El primer ciclo de diagnóstico de un municipio carece, por definición, de referente temporal propio.

### Art. 13. Incertidumbre situada

La incertidumbre es una característica de todo diagnóstico real, no un defecto del proceso.

El Perfil declara la incertidumbre de cada afirmación en el lugar en que esa afirmación aparece, no en un apéndice técnico separado. Una cautela metodológica desplazada al final del documento no cumple su función: el lector ha interpretado los datos sin conocerla.

Las principales fuentes de incertidumbre que el Perfil debe declarar son:
- Tamaño muestral insuficiente para estimaciones estables.
- Datos de ámbito superior al municipal (Zona Básica, Distrito) usados como proxy.
- Instrumentos en estado borrador o sin contraste con fuente primaria.
- Brechas temporales entre los datos disponibles y el momento del diagnóstico.
- Representatividad limitada del proceso participativo.

Las muestras municipales de COMPÁS no permiten inferencia estadística rigurosa comparable a la de encuestas de referencia poblacional. Los comparadores son indicativos, no estadísticamente significativos. La falsa precisión es más peligrosa que la incertidumbre reconocida.

### Art. 13 bis. Datos epidemiológicos oficiales

Los datos epidemiológicos procedentes de fuentes oficiales —el Informe de Salud, los registros sanitarios, los atlas de mortalidad, la vigilancia epidemiológica— se reproducen tal como los publica su fuente, con su valor literal, su año, su ámbito y su referencia.

El Perfil no los cuestiona ni les añade cautelas propias: no comenta su método de cálculo, su denominador, la estabilidad de las tasas en poblaciones pequeñas ni las incoherencias internas de la fuente. Esa revisión corresponde a quien elabora la fuente, no al Perfil.

Se mantienen, porque son hechos y no juicios sobre el dato:
- El año o período de cada cifra.
- La escala, cuando el dato no es municipal (Art. 13, dato de ámbito superior usado como contexto).
- La ausencia de datos posteriores, dicha como un hecho sobre el conocimiento del municipio («No hay datos posteriores a 2015»).

Las cautelas del Art. 13 siguen rigiendo para los estudios realizados en el municipio con COMPÁS, para la representatividad de los procesos participativos y para el uso de datos no locales como si fueran municipales.

*Consecuencia si se viola:* el Perfil desautoriza la fuente oficial que le da base, sin capacidad para corregirla, y el lector pierde la referencia sobre qué cifras sostienen el diagnóstico.

### Art. 14. Convergencia y divergencia de evidencias

Cuando varias fuentes apuntan en la misma dirección, el Perfil declara esa convergencia. La convergencia de fuentes independientes aumenta la solidez de una interpretación.

Cuando fuentes distintas producen resultados contradictorios sobre el mismo aspecto del territorio, el Perfil declara la contradicción sin resolverla artificialmente. La resolución de contradicciones entre evidencias es un acto de deliberación que corresponde al equipo técnico en los capítulos de autoría humana y, si persiste, al Grupo Motor en la etapa de priorización.

Suprimir o minimizar evidencia que contradice la lectura mayoritaria es un defecto metodológico grave. Las tensiones entre fuentes son información sobre el territorio, no ruido a eliminar.

---

## Capítulo V — Articulación institucional

### Art. 15. Compatibilidad metodológica con la Estrategia de Salud Comunitaria de Andalucía

#### 15.1 La ESCA como marco del sistema sanitario, no del municipio

La Estrategia de Salud Comunitaria de Andalucía (ESCA) es un mandato operativo del Sistema Sanitario Público de Andalucía (SSPA) para sus equipos de Atención Primaria y Comunitaria. No es un marco de contenidos para el municipio: es un plan operativo territorial obligatorio para los Distritos Sanitarios.

El Perfil registra la ESCA en su capítulo de marco estratégico como referencia institucional del sistema sanitario que opera en el territorio. Esta referencia informa al diagnóstico sobre qué capacidades del SSPA están disponibles en el municipio; no determina las prioridades del municipio.

#### 15.2 Separación de responsabilidades entre el SSPA y el municipio

Las actuaciones del Plan Operativo ESCA son compromisos del SSPA, no del municipio. El Perfil distingue entre:

- Lo que el SSPA garantiza estructuralmente en el territorio (actuaciones ESCA).
- Lo que el municipio puede comprometerse a hacer en coordinación con el SSPA (compromisos del plan local).

El error metodológico más frecuente en la articulación ESCA-Perfil es presentar actuaciones garantizadas por el SSPA como necesidades del municipio no cubiertas, o como prioridades de intervención municipal. Este error produce planes locales que duplican obligaciones del sistema sanitario y ocultan las necesidades genuinas que el municipio sí puede abordar.

#### 15.3 La ESCA no es un instrumento de evaluación ni un estudio complementario

La ESCA es un plan operativo estratégico. No es una escala, no es un instrumento psicométrico, no genera puntuaciones, no produce datos cuantitativos para el expediente. El Perfil no trata la ESCA como una fuente de evidencia sobre la población.

#### 15.4 Las líneas estratégicas de la ESCA no son objetivos municipales

Las líneas estratégicas de la ESCA definen la orientación del sistema sanitario público. No son objetivos que el municipio deba trasladar mecánicamente a su plan local. La correspondencia entre las prioridades del diagnóstico territorial y las líneas institucionales es objeto de la etapa de traducción estratégica, posterior al Perfil. El Perfil no establece esa correspondencia.

---

## Capítulo VI — Autoría y validación

### Art. 16. Autoría y papel de COMPÁS

El Perfil es de autoría humana en su totalidad. Su autoridad metodológica depende de que pueda reconstruirse la cadena que va desde la fuente hasta la afirmación.

1. **Quien redacta propone.** El equipo redactor escribe el cuerpo, las conclusiones, las recomendaciones, las páginas de datos y el anexo, y declara su autoría y la versión.
2. **El equipo técnico valida.** Valida la revisión (Art. 17) y, con ella, acepta sus conclusiones y recomendaciones (Art. 16 ter).
3. **COMPÁS conserva, muestra y comprueba.** Conserva el original y sus revisiones, presenta el documento y el menú de elección, registra elecciones, descartes y validaciones con autoría y fecha, y comprueba lo verificable (estructura, citas que remiten a fuentes del expediente, relaciones que constan en la tabla declarada). No genera ni completa afirmaciones del Perfil, ni presenta como decisión, prioridad o recomendación nada que no haya escrito y elegido una persona.

### Art. 16 bis. Cadena del conocimiento

La cadena metodológica del Perfil es:

`evidencia → lectura integrada → conclusiones → recomendaciones del Perfil → | frontera de decisión | → priorización → Plan de Acción → actuaciones y agendas anuales`

El Perfil llega hasta las recomendaciones. La priorización corresponde al Grupo Motor; las líneas estratégicas, los objetivos y los indicadores, al Plan de Acción; y las actuaciones, con sus responsables, recursos y plazos, a las agendas anuales de implantación del Plan Local de Salud, que son un instrumento separado del Plan de Acción (CONTRACT-LOCAL-HEALTH-PLAN-DOCUMENT §3.1 bis). La frontera entre Perfil y Plan no es un muro: todo elemento posterior debe poder derivarse de las recomendaciones y conclusiones del Perfil, y toda recomendación y conclusión debe poder trazarse hasta la evidencia que la sostiene.

**Solo el Perfil vigente.** La priorización y el Plan de Acción leen únicamente la revisión vigente del Perfil y sus conclusiones y recomendaciones elegidas. No leen borradores, revisiones históricas, propuestas descartadas ni piezas intermedias del expediente. Cambiar de revisión vigente es una acción explícita y no modifica por sí misma la priorización ni el Plan (I-LHPM-23).

**La decisión del Grupo Motor adopta líneas.** La priorización es del Grupo Motor, y su decisión es soberana. Recibe las conclusiones y las recomendaciones elegidas del Perfil vigente como resumen informativo previo al Plan de Acción; no las selecciona una a una. Decide qué líneas del Plan de Acción adopta y registra:

1. la modalidad de la priorización: soberana del Grupo Motor, o ampliada con profesionales y ciudadanía;
2. las líneas adoptadas;
3. la motivación, la influencia de profesionales y ciudadanía (o su ausencia), quién decide y la fecha.

Al adoptar una línea puede citar, de forma opcional, las recomendaciones del Perfil en las que se apoya. Una recomendación puede citarse en varias líneas, y citarla no adopta ninguna línea. Solo las líneas adoptadas pasan al Plan de Acción y a la consulta ciudadana sobre el Plan. Una línea adoptada sin recomendación citada no procede del Perfil, y el Perfil no se modifica para darle respaldo.

Las decisiones registradas antes del 08/12/2026 elegían recomendaciones y prioridades propias del Grupo Motor y las vinculaban a líneas. Se conservan tal como se registraron, pero no tienen líneas adoptadas hasta que el Grupo Motor las revise.

### Art. 16 ter. Conclusiones y recomendaciones aceptadas con el Perfil

Las conclusiones y las recomendaciones del Perfil no se eligen una a una: se aceptan con el Perfil (decisión del responsable, 18/12/2026).

1. **Propuesta y sustento.** Cada conclusión (C1, C2…) y cada recomendación (R1, R2…) llega en el documento y en el paquete estructurado con su texto, su tipo, la evidencia o la relación de la que deriva y su grado de sustento. Su calidad se asegura en la redacción (guía de escritura) y en la validación técnica de la revisión (Art. 17), no en un menú aparte.
2. **Aceptación.** Validar la revisión es aceptar todas sus conclusiones y recomendaciones. COMPÁS no presenta menú de elección ni pide resolver propuestas antes de validar.
3. **Corrección.** Si el equipo técnico no puede asumir una conclusión o recomendación, no la descarta: pide al equipo redactor el ajuste, que produce una revisión nueva (Actualizador de perfiles, CONTRACT-PROFILE-UPDATER), o no valida la revisión.
4. **Lo que hace el Grupo Motor.** El Grupo Motor conoce las conclusiones y recomendaciones y decide qué impacto y qué efecto tienen sobre el Plan de Acción (Art. 16 bis). Aceptarlas no es priorizar.
5. **Decisiones anteriores.** Las elecciones y descartes registrados antes del 18/12/2026 se conservan como historial. Una propuesta descartada entonces sigue fuera de la versión institucional de esa revisión; una revisión nueva las acepta todas.
6. **Ubicación.** Las conclusiones y las recomendaciones ocupan el final del cuerpo del Perfil, en el orden del Art. 16 quater, seguidas de la frontera de decisión (Art. 16 bis). No se intercalan en las unidades ni abren el documento, y el texto es idéntico en todas las representaciones (Art. 17 bis).

### Art. 16 quater. Estructura del Perfil

El Perfil es un argumento: su unidad es la conclusión, y se lee como un texto de diagnóstico, no como un conjunto de fichas. Una cuestión de salud figura en el cuerpo solo si sostiene una conclusión o deja una laguna que condiciona una. La evidencia por fuente, por tema y por cifra no forma parte del cuerpo: consta en el anexo.

**Precondición.** La estructura rige para un Perfil, es decir, cuando se cumple la regla N+1 (Art. 7 bis A). Si solo existe el Informe de Salud, el producto es el Informe de Salud y no tiene esta estructura.

**Cuerpo.** El cuerpo del Perfil consta de estos apartados, en este orden:

1. **Punto de partida.** Municipio, población con fuente y año, fuentes del expediente con año y escala, estudios y activos incorporados, ejes de lectura declarados (Art. 4 ter) y lo que no consta. Es la única declaración de ausencias generales; no se repite por cuestión.
2. **Conclusiones.** El apartado se abre con una **lectura de conjunto**: uno a tres párrafos que relacionan las conclusiones entre sí, dicen hacia dónde apunta el diagnóstico y distinguen lo que los datos muestran de lo que se interpreta. Después, cada conclusión tiene un enunciado de una frase y una lectura breve en prosa, con las evidencias (valor, año, fuente y página o consulta) citadas dentro del texto. El tipo de afirmación (hecho, interpretación o hipótesis) se nota en cómo se dice, no en etiquetas. Cada conclusión indica al final a qué recomendaciones lleva. El tipo, las evidencias principales, el grado de sustento de la relación (o «sin relación declarada»), el límite principal y las recomendaciones constan en una **tabla de trazabilidad** del anexo. Una conclusión que repite una evidencia sin añadirle lectura no se redacta.
3. **Convergencias y divergencias.** Las cuestiones que aparecen en dos o más fuentes, según el Art. 14. Si no hay ninguna cuestión compartida, el apartado se omite y el punto de partida lo declara.
4. **Lo que no sabemos.** Las lagunas que condicionan una conclusión, cada una con el dato que la cerraría.
5. **Recomendaciones del Perfil.** En el formato del Art. 8 quater.
6. **Paso al Plan de Acción.** Texto fijo de la frontera de decisión (Art. 16 bis): qué recibe el Plan (las conclusiones, las recomendaciones y las lagunas del Perfil validado), que la priorización corresponde al Grupo Motor, que el Plan de Acción fija las líneas estratégicas, los objetivos y los indicadores, y que las actuaciones, con sus responsables, recursos y plazos, se concretan en las agendas anuales de implantación, fuera del Plan de Acción. El apartado no atribuye al Plan de Acción actuaciones, responsables, recursos ni plazos. Redacción de referencia: «El Grupo Motor recibe las conclusiones, las recomendaciones y las preguntas abiertas del Perfil validado. A partir de aquí decide qué priorizar; el Plan de Acción fija las líneas estratégicas, los objetivos y los indicadores, y las actuaciones, con sus responsables, recursos y plazos, se concretan después en las agendas anuales de implantación.»
7. **Autoría y validación.** Equipo redactor, responsable técnico, versión, fechas y validación (Art. 17).

**Anexo.** Evidencia por fuente, cifras con procedencia, relaciones declaradas con su grado, unidades de lectura (Art. 4 bis) y tabla de trazabilidad de las conclusiones. Lo prepara el equipo redactor y COMPÁS no lo reescribe al cargarlo. Es parte del mismo documento (Art. 17 bis) y es el único lugar donde figura la evidencia completa.

**Longitud.** El cuerpo no crece con el número de fuentes. El número máximo de conclusiones se fija tras probar la estructura con municipios de distinta riqueza de fuentes (H-LHPM-7).

**Unidades de lectura.** Las unidades (Art. 4 bis) son la forma en que se organiza la evidencia. En el cuerpo figuran a través de las conclusiones, las convergencias y las lagunas, y completas en el anexo.

*Consecuencia si se viola:* el Perfil vuelve a crecer por acumulación de bloques que no se alimentan entre sí, y el lector no puede seguir un argumento.

### Art. 17. Autoría, validación y responsabilidad técnica

El Perfil tiene un responsable técnico con nombre y cargo identificables. Esta identificación es una garantía institucional, no una formalidad.

La validación técnica del Perfil es el acto mediante el cual el equipo técnico certifica que:
- El diagnóstico es metodológicamente correcto.
- Los capítulos de autoría humana expresan el juicio técnico del equipo.
- Las cautelas metodológicas están declaradas con precisión.
- El Perfil puede utilizarse como base del proceso de planificación.

La validación no certifica que el diagnóstico es exhaustivo. Certifica que es honesto sobre su propio alcance.

Una revisión validada es inmutable. Si el diagnóstico cambia —porque llegan nuevos datos o porque se detecta un error— el equipo redactor entrega una revisión nueva, que requiere nueva elección y nueva validación. La revisión anterior no se elimina: queda en el historial como registro del diagnóstico en ese momento.

---

### Art. 17 bis. Modelo canónico único

Existe una sola composición canónica del Perfil de Salud Local. Pantalla, visor, impresión, DOCX y PDF son representaciones del mismo documento. Ninguna representación puede divergir de otra.

Las diferencias de formato solo pueden afectar a soporte, paginación, densidad o adaptación visual. No pueden crear contenidos, estructuras diagnósticas, conclusiones o catálogos de fuentes distintos.

### Art. 17 ter. Una sola salida, con páginas de datos comparables

El Perfil de Salud Local tiene una única salida: el documento canónico del Art. 17 bis. No existe una salida comparativa breve ni otra representación con estatuto propio, sea por audiencia, por formato o por densidad de lectura.

Ese único documento se abre con seis páginas de plantilla común, iguales en todos los municipios y en todos los ciclos, que preceden al cuerpo del Art. 16 quater y siguen el orden del marco de los determinantes sociales (Art. 4 quater):

1. **Portada.** Identidad del municipio, mapa del término municipal, cifras clave y una lectura breve en cuatro bloques: resumen, desigualdades, comunidad y salud.
2. **Contexto y población.** Pirámide de población frente a Andalucía, con su proyección cuando exista; edad, origen, hogares y grado de urbanización.
3. **Ejes de desigualdad.** Los determinantes estructurales: renta y su distribución (renta media y mediana, índice de Gini, P80/P20, población por debajo del 60 % de la mediana), nivel educativo y ocupación, con su desagregación por sexo, edad, origen y sección censal (Art. 17 quater, 4).
4. **Condiciones de vida.** Los determinantes intermedios: empleo y paro registrado, por sexo; ingresos por fuente, pensiones y prestaciones; hogares unipersonales y soledad; vivienda.
5. **Servicios.** Recursos de atención primaria y de servicios sociales del municipio, cuando la fuente los publica.
6. **Salud y bienestar.** Los indicadores del núcleo común (Art. 17 quater), con su valor local, recuento, periodo, comparadores y cambio desde el ciclo anterior.

Una página sin datos publicados para el municipio se mantiene y lo declara. Estas páginas son parte del Perfil, no un producto distinto: se ven igual en pantalla, visor, DOCX, PDF e impresión, y su contenido procede del mismo expediente. El panel de la aplicación muestra estas seis páginas; el lector, el documento entero.

*Compatibilidad.* Los Perfiles anteriores a la versión 2.5.0 rotulan sus páginas «Quién vive aquí», «Panel de salud» y «Desigualdad», y sus indicadores con esos temas o con «Determinantes sociales». Se muestran en las páginas equivalentes (2, 6, 3 y 4) sin reescribirse; la siguiente revisión adopta los rótulos nuevos. Las páginas de datos muestran y comparan: no concluyen, no priorizan y no sustituyen a las conclusiones ni a las recomendaciones del cuerpo.

Una representación nueva con estatuto propio solo puede añadirse por reforma expresa de este contrato.

*Nota de revisión.* La versión 2.5.0 (2026-11-18) sustituye las cuatro páginas por seis, ordenadas según el marco de los determinantes sociales (Art. 4 quater). La versión 1.8.0 derogó la salida comparativa breve tipo OHID/Fingertips (2026-10-23). La versión 2.3.0 (2026-11-02) no la restaura como salida aparte: incorpora al único Perfil las páginas de datos comparables, a partir del estudio de los Local Authority Health Profiles de Public Health England (Barking and Dagenham y Kensington and Chelsea, 2018 y 2019). La numeración de los artículos y de los invariantes no se altera.

### Art. 17 quater. Núcleo de indicadores y comparación

1. **Núcleo común.** El panel de salud usa un núcleo cerrado de unos treinta indicadores, igual en todos los municipios, ordenado en siete dominios: esperanza de vida y causas de muerte; morbilidad y servicios; conductas; infancia y juventud; desigualdad; determinantes sociales; protección de la salud. Cada indicador tiene una ficha con su definición, fuente andaluza, escala mínima, periodicidad, comparadores disponibles y si la fuente publica intervalos o significación. El núcleo se revisa una vez al año. Cada municipio puede añadir indicadores propios, que figuran aparte del núcleo.
2. **Comparadores.** Cada valor local se compara, cuando la fuente lo permita, con el Distrito sanitario, la provincia del municipio —Granada en los municipios actuales— y Andalucía. Un comparador que la fuente no publica se omite y no se estima. El dato de ámbito superior nunca ocupa la columna del municipio (principio de primacía local).
3. **Colores de comparación.** El panel marca «mejor», «similar» o «peor» que el comparador solo cuando la fuente publica intervalos de confianza o una prueba de significación. En otro caso, muestra los valores sin colores ni juicio. COMPÁS no calcula una significación propia sobre datos epidemiológicos oficiales (Art. 13 bis).
4. **Eje de desigualdad interna.** En los municipios con dos o más secciones censales, el eje de desigualdad interna es la renta por sección censal del Atlas de Distribución de Renta de los Hogares del INE. El Perfil declara que es un eje de renta, no un índice de privación múltiple. En los municipios con una sola sección, la página de desigualdad se limita a sexo, edad, origen y comparación con los ámbitos superiores, y lo dice.
5. **Tendencia.** Cuando existe un ciclo anterior medido de la misma manera, el panel muestra el sentido del cambio. Si la definición, la fuente o la escala cambiaron, no se comparan (Art. 12).

#### Desarrollo del eje de renta — 2026-11-06

La renta se incorpora al expediente como fuente territorial y al único Perfil como evidencia de desigualdad. Se mantienen la renta neta media por persona, la renta neta media por hogar y el porcentaje de población con ingresos por unidad de consumo por debajo del 60 % de la mediana cuando la fuente los publique. Cada indicador conserva su definición, unidad, año de referencia, código completo de sección censal (CUSEC), fuente y notas originales. El año del dato se distingue de la fecha de publicación o consulta.

Las tablas y mapas utilizan las secciones y su geometría correspondientes al periodo publicado. Localizar una calle dentro de una sección permite consultar el dato agregado de esa sección; no convierte ese dato en una estimación propia de la calle, vivienda o persona. Una fuente que publique datos por calle requiere identificación y comprobación separadas antes de incorporarse a esa escala.

Una cota publicada por secreto estadístico se identifica como cota, conserva la nota de la fuente y no se representa como un porcentaje exacto ni se utiliza como tal en cálculos. Un dato ausente no se sustituye por cero. Con una única sección puede mostrarse su dato, indicando que no permite analizar diferencias internas de renta. La asociación territorial con salud, prioridades o activos no demuestra una relación causal ni modifica por sí sola las decisiones del Grupo Motor.

La revisión del Perfil incorpora la fuente registrada en su expediente y conserva las revisiones anteriores. Pantalla, exportaciones y paquete estructurado deben referirse a la misma revisión; un archivo original anterior se identifica como antecedente y no acredita la actualización de las otras representaciones. La incorporación no implica validación institucional.

#### Desarrollo del dominio de determinantes sociales — 2026-11-17

Los indicadores de determinantes sociales y de desigualdad del núcleo se obtienen de las fuentes oficiales con el circuito de `CONTRACT-TERRITORIAL-STATISTICS`: Atlas de Distribución de Renta de los Hogares y Censo anual del INE, Banco de Datos Estadísticos de Andalucía y malla de 250 m del IECA. Su catálogo fija, para cada indicador, la ficha que exige el apartado 1 y la tabla o consulta exacta en cada provincia andaluza, de modo que el mismo indicador se toma igual en todos los municipios.

Una descarga es material para la próxima revisión del Perfil: no modifica la revisión vigente ni genera evidencia del expediente. El valor publicado se conserva sin redondear; un porcentaje que la fuente no publica y COMPÁS calcula a partir de dos recuentos publicados se declara como derivado. La comparación con el Perfil vigente señala qué indicadores faltan y cuáles tienen un dato más reciente; qué se incorpora lo decide el equipo redactor.

#### Lista del núcleo — 2026-12-19

El responsable certificó el 19/12/2026 la lista del núcleo, versión 1.0.0, con 34 indicadores. Los 24 de salud son los que los Informes de salud publican por municipio en los Perfiles vigentes de Alfacar, Atarfe, Churriana de la Vega, Fuente Vaqueros, Loja, Padul y Zagra:

- **Morbilidad y servicios:** prevalencia registrada de hipertensión arterial, dislipemia, diabetes, obesidad, asma, trastorno de ansiedad, trastorno del estado de ánimo, artrosis y espondilosis, dependencia del tabaco, hipotiroidismo y EPOC; incidencia de todos los cánceres.
- **Esperanza de vida y causas de muerte:** porcentaje de defunciones por enfermedades circulatorias, por tumores y por enfermedades respiratorias. Las defunciones totales, la esperanza de vida y la mortalidad infantil tienen ficha en `CONTRACT-TERRITORIAL-STATISTICS`; las de SIDEMA son referencia supramunicipal.
- **Protección de la salud:** cribado de cáncer colorrectal (participación), de mama (invitación y participación) y de cuello de útero (invitación y participación); vacunación infantil con pauta completa y triple vírica, primera dosis; infecciones de transmisión sexual y tuberculosis declaradas.

Los 10 de desigualdad y determinantes sociales tienen ficha en el catálogo territorial: renta neta media por persona, población por debajo del 60 % de la mediana, índice de Gini, P80/P20 y población con estudios primarios o inferiores; tasa de desempleo registrado, hogares unipersonales, población de 65 años o más, población de nacionalidad extranjera e índice de envejecimiento.

Los dominios de conductas y de infancia y juventud no tienen hoy indicador del núcleo: ninguna fuente andaluza los publica por municipio. Sus datos llegan como estudios complementarios del Gestor de Encuestas o como contexto autonómico. Las fichas están en `src/application/health-profile/profileCore.ts`. Ninguna fuente del núcleo publica intervalos ni significación (apartado 3).

*Consecuencia si se viola:* los perfiles de distintos municipios y ciclos dejan de poder compararse, o el panel atribuye diferencias que la fuente no sostiene.

---

## Capítulo VII — Flexibilidad y criterios de aceptación

### Art. 18. Flexibilidad metodológica

El Perfil debe poder absorber nueva información, nuevas fuentes y nuevos métodos sin perder su identidad como instrumento de síntesis interpretativa.

La identidad del Perfil no depende de qué instrumentos están disponibles, cuántos estudios se han realizado, ni qué marcos institucionales son relevantes en cada ciclo. Depende de que:
- La lectura emerge de la evidencia del territorio específico.
- La incertidumbre está declarada.
- La autoría humana es identificable.
- La trazabilidad hasta la evidencia de origen es completa.

Un Perfil con Informe de Salud y una única fuente adicional válida según la regla N+1 puede ser metodológicamente correcto. Un Perfil con seis instrumentos pero sin trazabilidad o sin autoría humana explícita no lo es.

La versatilidad del Perfil se gobierna mediante `CONTRACT-SOURCE-CAPABILITY-MATRIX`: una fuente nueva —ERACIS, estrategia autonómica, plan estratégico temático, estudio complementario, priorización ciudadana, documentación territorial, material cualitativo o evidencia longitudinal— debe entrar por la ruta más específica disponible y declarar su escala, estatuto, capacidad de atomización y efecto sobre las salidas del Perfil.

Cuando se incorporen nuevas familias de evidencia, nuevos instrumentos o nuevas fuentes institucionales, este contrato debe revisarse para evaluar si sus artículos siguen siendo adecuados. Los artículos no cambian con la implementación: cambian cuando la experiencia metodológica demuestra que deben revisarse.

### Art. 19. Criterios de aceptación del Perfil

Un Perfil de Salud Local es metodológicamente aceptable cuando puede responderse afirmativamente a todas las preguntas siguientes:

| Criterio | Pregunta de verificación |
|---|---|
| **Singularidad** | ¿Este Perfil no podría pertenecer a otro municipio sin que ningún lector lo notara? |
| **Trazabilidad** | ¿Cada afirmación relevante es rastreable hasta la evidencia o la fuente que la sustenta? |
| **Regla N+1** | ¿El Informe de Salud se interpreta junto a al menos una fuente adicional válida: estudios complementarios, activos y capacidades, o priorización ciudadana? |
| **Incertidumbre visible** | ¿Las cautelas metodológicas están en el cuerpo del documento, junto al dato que condicionan, sin añadirlas a los datos epidemiológicos oficiales (Art. 13 bis)? |
| **Lectura de conjunto** | ¿Las conclusiones se abren con una lectura que las relaciona y se leen como prosa de diagnóstico, con la trazabilidad completa en el anexo? |
| **Contradicciones declaradas** | ¿Las contradicciones entre fuentes están explícitamente reconocidas, sin resolución artificial? |
| **Equilibrio activos-déficits** | ¿Los activos comunitarios tienen la misma visibilidad que los indicadores de necesidad? |
| **No prescripción** | ¿El Perfil no prescribe automáticamente prioridades, actuaciones ni compromisos? |
| **Autoría identificable** | ¿El Perfil declara equipo redactor y responsable técnico, con nombre y cargo? |
| **Estructura breve** | ¿El cuerpo se limita a los apartados del Art. 16 quater y la evidencia por fuente consta en el anexo? |
| **Alcance delimitado** | ¿El Perfil declara qué no ha podido medir o conocer en este ciclo diagnóstico? |
| **Separación de etapas** | ¿El Perfil no anticipa decisiones de planificación que corresponden a etapas posteriores? |
| **Equidad transversal** | ¿El diagnóstico incorpora la perspectiva de quién está en peor situación dentro del territorio? |

Un Perfil que no supera alguno de estos criterios requiere una revisión nueva antes de validarse.

---

## Hipótesis metodológicas abiertas

Las siguientes cuestiones no tienen todavía resolución normativa en este contrato. Mientras estén abiertas, la responsabilidad recae en el juicio del equipo técnico.

**H-LHPM-1 — Versiones del Perfil según destinatario.** *Cerrada (v3.0.0):* el Art. 17 ter fija una sola salida para todos los destinatarios.

**H-LHPM-2 — Umbral mínimo de participación ciudadana para compilación**
¿Qué nivel de participación es metodológicamente suficiente para que el Perfil pueda validarse? ¿Basta con la priorización temática por cuestionario? ¿Es necesario que los grupos más vulnerables hayan tenido acceso representativo? Esta decisión determina si la participación es un requisito de calidad o una condición de validación.

**H-LHPM-3 — Síntesis de activos comunitarios extensos**
Cuando el mapa de activos es extenso, ¿cómo se sintetizan en el documento? ¿Como tipología agregada, listado completo, selección según áreas de intervención emergentes o referencia a documento separado? Esta decisión afecta a la estructura del capítulo de interpretación territorial.

**H-LHPM-4 — Desagregación por sexo: obligatoria o recomendada**
Los instrumentos de COMPÁS producen datos individuales que permiten calcular indicadores por sexo. ¿Es la desagregación por sexo un requisito estructural del Perfil o una recomendación para el equipo redactor?

**H-LHPM-5 — Posición de la ESCA en el cuerpo del Perfil**
¿Debe el Perfil declarar explícitamente qué actuaciones ESCA están activas en el municipio como dato de contexto del diagnóstico? ¿O esa información pertenece exclusivamente al capítulo de articulación institucional del Plan Local de Salud? Esta decisión determina el alcance del capítulo de marco estratégico del Perfil.

**H-LHPM-6 — Verificabilidad del contenido humano.** *Cerrada (v3.0.0):* COMPÁS ya no genera andamiaje; todo el Perfil es de autoría del equipo redactor (Art. 16).

**H-LHPM-7 — Número máximo de conclusiones**
¿Cuál es el número máximo de conclusiones del cuerpo del Perfil (el modelo propone entre tres y seis)? Se decide tras comprobar los Perfiles vigentes de Alfacar, Atarfe, Loja y Zagra contra este contrato. Hasta entonces, el contrato no fija un tope.

---

## Invariantes

**I-LHPM-1 — Separación diagnóstico-planificación**

El Perfil nunca contiene compromisos de actuación, responsables de ejecución, plazos ni presupuesto. Si algún elemento de planificación aparece en el Perfil, viola este invariante independientemente de cómo esté formulado.

*Consecuencia si se viola:* la legitimidad epistémica del diagnóstico queda comprometida; el Plan Local de Salud que se derive del Perfil carece de base diagnóstica independiente.

*Fuente:* METHODOLOGICAL-FOUNDATIONS-LOCAL-HEALTH-PLANNING PM-2, PM-13.

---

**I-LHPM-2 — Trazabilidad completa de las afirmaciones**

Toda afirmación del Perfil que no sea una laguna declarada o una decisión posterior debe ser trazable hasta su evidencia de origen en el expediente o en sus documentos.

*Consecuencia si se viola:* el Perfil no puede auditarse como documento institucional; cualquier tercero puede impugnar sus afirmaciones sin posibilidad de refutación.

*Fuente:* METHODOLOGICAL-FOUNDATIONS-LOCAL-HEALTH-PLANNING PM-19; CONTRACT-EVIDENCE §trazabilidad.

---

**I-LHPM-3 — Autoría humana**

Todo el texto del Perfil lo redacta el equipo redactor, con autoría declarada. COMPÁS no genera ni completa afirmaciones del Perfil.

*Consecuencia si se viola:* el Perfil no tiene autor identificable y sus conclusiones carecen de responsabilidad institucional.

*Fuente:* METHODOLOGICAL-FOUNDATIONS-LOCAL-HEALTH-PLANNING PM-20; Art. 16.

---

**I-LHPM-4 — Ausencia de prescripción automática**

El Perfil no prescribe prioridades, actuaciones ni líneas estratégicas de forma automática. Las candidaturas técnicas de intervención son propuestas metodológicamente informadas, nunca decisiones.

*Consecuencia si se viola:* la etapa de deliberación queda vaciada de contenido; las prioridades del Plan de Acción pueden ser el resultado de un algoritmo en lugar de un juicio informado.

*Fuente:* METHODOLOGICAL-FOUNDATIONS-LOCAL-HEALTH-PLANNING PM-7, PM-20; CONTRACT-INTERPRETATION §1.1.

---

**I-LHPM-5 — Equilibrio activos-déficits**

El Perfil integra activos comunitarios con el mismo rango metodológico que los indicadores de necesidad. Un Perfil que solo diagnostica déficits viola este invariante.

*Consecuencia si se viola:* el Plan de Acción derivado del Perfil tenderá a diseñarse sobre carencias, ignorando las capacidades existentes del territorio que podrían potenciarse para mejorar la salud.

*Fuente:* METHODOLOGICAL-FOUNDATIONS-LOCAL-HEALTH-PLANNING PM-4; BENCHMARK-INSTITUTIONAL-PRODUCTS §P2.

---

**I-LHPM-6 bis — Informe de Salud como fuente primaria no atomizable**

El Informe de Salud no se convierte en evidencia ordinaria del expediente. El Perfil lo cita como fuente diagnóstica primaria, con su apartado, tabla o página, y sus secciones no alimentan ninguna lectura automática.

*Consecuencia si se viola:* el Informe de Salud pierde su estatuto como fuente oficial primaria; sus afirmaciones se mezclan en el pipeline analítico con evidencia de distinto rango, escala y metodología. La trazabilidad y la autoridad institucional del informe quedan comprometidas.

*Fuente:* CONTRACT-EVIDENCE §5.1 (D-HR-01 resuelta); CONTRACT-REPOSITORY §3; Gap Register H-15.

---

**I-LHPM-6 ter — Separación de limitaciones diagnósticas y áreas territoriales**

Las limitaciones diagnósticas —cautelas metodológicas, vacíos de información, ausencia de determinantes, base documental insuficiente— no pueden escalarse a áreas de intervención territorial ni a candidaturas para el proceso de priorización. Solo áreas con base en datos territoriales sustantivos pueden pasar al capítulo de intervención.

*Consecuencia si se viola:* el Perfil propone la priorización de huecos de información como si fueran problemas de salud del territorio; el Grupo Motor delibera sobre limitaciones metodológicas en lugar de sobre prioridades sanitarias.

*Fuente:* Arts. 7 ter y 7 quater.

---

**I-LHPM-6 — Inmutabilidad de la revisión validada**

Una revisión validada del Perfil es inmutable. Todo cambio en el diagnóstico requiere una revisión nueva, con nueva elección y nueva validación. La revisión anterior no se elimina.

*Consecuencia si se viola:* la trazabilidad institucional se pierde; no es posible saber qué diagnóstico sirvió de base para el plan aprobado por la corporación municipal.

*Fuente:* Art. 17; CONTRACT-PROFILE-PRODUCTION-AND-CUSTODY.

---

**I-LHPM-7 — Regla N+1**

El Informe de Salud por sí solo no constituye un Perfil de Salud Local. El Perfil requiere que el Informe se interprete junto a al menos una fuente adicional válida: Estudios Complementarios, activos y capacidades, o priorización ciudadana.

*Consecuencia si se viola:* el Perfil queda reducido a resumen o reetiquetado del Informe de Salud; no existe lectura territorial integrada.

*Fuente:* Art. 7 bis A.

---

**I-LHPM-8 — Modelo canónico único**

Pantalla, visor, impresión, DOCX y PDF son representaciones del mismo documento canónico. Ninguna representación puede producir una lectura diagnóstica diferente.

*Consecuencia si se viola:* COMPÁS genera perfiles paralelos y pierde la condición de fuente institucional trazable.

*Fuente:* Art. 17 bis.

---

**I-LHPM-9 — Frontera entre recomendaciones y decisión**

El Perfil concluye y recomienda; no decide. Sus recomendaciones no llevan responsable, plazo, recurso, indicador, prioridad ni línea estratégica. La priorización es del Grupo Motor; las líneas, los objetivos y los indicadores, del Plan de Acción; y las actuaciones, de las agendas anuales de implantación. Todo ello debe derivarse de las conclusiones y recomendaciones del Perfil, y estas de la evidencia.

*Consecuencia si se viola:* el Perfil selecciona prioridades o fija actuaciones, el Plan o la agenda formulan objetivos o actuaciones sin base diagnóstica trazable, o el Perfil atribuye al Plan de Acción las actuaciones que corresponden a las agendas.

*Fuente:* Art. 16 bis; CONTRACT-LOCAL-HEALTH-PLAN-DOCUMENT §3.1 bis; CONTRACT-AGENDA-ACTUATIONS.

---

**I-LHPM-10 — Una sola salida**

El Perfil de Salud Local se entrega como un único documento canónico, que se abre con las seis páginas de datos comparables del Art. 17 ter. Ninguna otra representación tiene estatuto propio mientras este contrato no la autorice.

*Consecuencia si se viola:* COMPÁS vuelve a producir perfiles paralelos, con riesgo de contradicción entre lo que el diagnóstico interpreta y lo que otra representación sugiere.

*Fuente:* Arts. 17 bis y 17 ter.

**I-LHPM-11 — Unidades derivadas del expediente**

El Perfil no contiene unidades de lectura que ninguna fuente del expediente sostenga, ni omite una unidad sostenida por una fuente. Dos municipios con expedientes distintos no producen el mismo conjunto de unidades por construcción.

*Consecuencia si se viola:* el Perfil vuelve a ser intercambiable entre municipios (Art. 4) y la ausencia de evidencia se presenta como lectura.

*Fuente:* Arts. 4 y 4 bis.

**I-LHPM-12 — Activos validados, recursos y candidatos**

Un recurso que no consta en Localiza Salud no se cuenta en la lectura. Un registro de Localiza sin validación declarada se presenta como recurso, nunca como activo. «Necesidad sin recurso registrado» se refiere al mapa de Localiza y nunca se formula como inexistencia del recurso.

*Consecuencia si se viola:* un mapa sin validar pasa por evidencia, un inventario de recursos se presenta como mapa de activos, o una laguna del mapa se lee como ausencia de capacidad comunitaria.

*Fuente:* Arts. 9 y 9 bis.

---

**I-LHPM-13 — Relaciones con sustento declarado**

Toda relación entre determinante y problema declara fuente, año, escala y grado de sustento (Art. 8 bis). Ninguna se infiere por coincidencia de términos. Solo las de grado 1 y 2 sostienen una recomendación de tipo «Abordar».

*Consecuencia si se viola:* el Perfil presenta como relación lo que es una conjetura, o un valor externo sustituye al dato municipal.

**I-LHPM-14 — Conexión activo-determinante declarada**

La conexión entre un activo y un determinante la declara una persona del equipo técnico, con justificación, autoría y fecha. No altera las temáticas de Localiza Salud y no se infiere del texto del activo (Art. 9 ter).

*Consecuencia si se viola:* el Perfil atribuye a un activo una capacidad que nadie ha afirmado.

**I-LHPM-15 — Recomendación con autoría y derivación**

Toda recomendación del Perfil tiene autoría humana validada, cita las conclusiones o lagunas de las que deriva, es de un tipo del Art. 8 quater y no fija responsable, plazo ni recurso (Art. 8, 16).

*Consecuencia si se viola:* COMPÁS presenta como recomendación del Perfil un texto que nadie ha validado, o el Perfil invade el Plan de Acción o las agendas de implantación.

**I-LHPM-16 — Conclusiones y recomendaciones aceptadas con el Perfil**

Las conclusiones y recomendaciones de la versión institucional son las de la revisión validada, todas, salvo las descartadas antes del 18/12/2026, que se conservan en el registro. COMPÁS no presenta menú de elección ni bloquea la validación por propuestas pendientes; lo que el equipo técnico no asume se corrige en una revisión nueva (Art. 16 ter).

*Consecuencia si se viola:* COMPÁS vuelve a interponer una deliberación técnica entre el Perfil validado y el Grupo Motor, o pierde la traza de las decisiones anteriores.

**I-LHPM-17 — Afirmación tipada y con evidencia**

Toda afirmación del cuerpo del Perfil tiene tipo (Art. 8) y evidencia con localización, salvo la cautela y la laguna que remiten a otra afirmación. Cada paso de la cadena de lectura admite solo los tipos que le corresponden (Art. 8 ter).

*Consecuencia si se viola:* aparecen en el Perfil frases que no se pueden clasificar ni rastrear hasta su fuente.

**I-LHPM-18 — Conclusiones y recomendaciones al final, en el mismo documento**

Las conclusiones y las recomendaciones cierran el cuerpo del Perfil y no se presentan antes del punto de partida. La revisión se hace sobre el propio documento, no sobre una representación aparte (Art. 16 ter, 8).

*Consecuencia si se viola:* el lector encuentra las conclusiones sin la lectura que las sostiene, o la revisión opera sobre un texto que no es el del Perfil.

**I-LHPM-19 — La conclusión como unidad del cuerpo**

El cuerpo del Perfil se compone de los apartados del Art. 16 quater. La evidencia completa consta solo en el anexo y una cuestión de salud figura en el cuerpo solo si sostiene una conclusión o condiciona una laguna.

*Consecuencia si se viola:* el cuerpo vuelve a crecer por acumulación de bloques y la lectura pierde su argumento.

*Fuente:* Art. 16 quater.

**I-LHPM-20 — Recomendación tipada y con techo de certeza**

Toda recomendación del Perfil es de tipo «Conocer», «Contrastar» o «Abordar». «Abordar» exige una conclusión sostenida por una relación de grado 1 o 2, y ninguna recomendación se formula sobre una laguna como si fuera un área de intervención.

*Consecuencia si se viola:* el Perfil recomienda abordar lo que ninguna fuente sostiene, o convierte una carencia de información en objeto de intervención.

*Fuente:* Arts. 7 ter y 8 quater.

**I-LHPM-21 — Datos epidemiológicos oficiales sin cautelas añadidas**

Las cifras epidemiológicas de fuentes oficiales se presentan con su valor, año, ámbito y referencia, sin comentarios del Perfil sobre su cálculo, su denominador o su estabilidad. Solo se declaran el año, la escala no municipal y la ausencia de datos posteriores.

*Consecuencia si se viola:* el Perfil desautoriza su propia base sin poder corregirla.

*Fuente:* Art. 13 bis. Decisión del autor del 2026-11-01.

**I-LHPM-22 — Panel comparable entre municipios y ciclos**

El panel de salud usa el núcleo común de indicadores, declara sus comparadores (Distrito, provincia y Andalucía cuando la fuente los publica) y solo colorea una comparación cuando la fuente publica intervalos o significación. La desigualdad interna se mide con la renta por sección censal del INE cuando el municipio tiene varias secciones.

*Consecuencia si se viola:* el panel deja de ser comparable o afirma diferencias que la fuente no sostiene.

*Fuente:* Arts. 17 ter y 17 quater. Decisiones del autor del 2026-11-02.

**I-LHPM-23 — Solo el Perfil vigente alimenta los pasos posteriores**

La priorización y el Plan de Acción leen solo la revisión vigente del Perfil y sus conclusiones y recomendaciones elegidas; nunca borradores, revisiones históricas, propuestas descartadas ni piezas intermedias. El Grupo Motor puede adoptar líneas sin citar recomendaciones del Perfil (Art. 16 bis); esas líneas se registran con la modalidad de la priorización y su motivación, y no se presentan como procedentes del Perfil.

*Consecuencia si se viola:* el Plan se apoya en un diagnóstico que nadie ha validado o que ya fue sustituido.

*Fuente:* Art. 16 bis. Regla procedente del antiguo CONTRACT-MIT-PSL, incorporada en la v3.0.0. Prioridades propias del Grupo Motor: decisión del responsable del 2026-11-28, sustituida por la adopción directa de líneas el 2026-12-08.

**I-LHPM-24 — Clasificación única de las afirmaciones**

El estatuto de una afirmación se rige solo por los tipos del Art. 8 y los grados del Art. 8 bis.

*Consecuencia si se viola:* una misma afirmación recibe estatutos distintos según el documento que se consulte.

*Fuente:* Art. 8. Decisión del responsable del 2026-11-23.

---

## Relaciones con otros contratos

| Documento | Relación |
|---|---|
| `CONTRACT-PROFILE-PRODUCTION-AND-CUSTODY` | Desarrolla la ruta real del Perfil: encargo, entrega, carga, custodia, cotejo, menú de elección, validación y publicación. |
| `CONTRACT-PROFILE-UPDATER` | Aplica a cualquier expediente un cambio de modelo o de datos sin reescribir revisiones anteriores. |
| `docs/guides/GUIA-ESCRITURA-PERFIL.md` | Cómo se escribe el Perfil. Subordinada a este contrato. |
| `CONTRACT-SOURCE-CAPABILITY-MATRIX` | Estatuto operativo de cada fuente admisible: ruta de entrada, escala, atomización y efecto sobre el Perfil. |
| `CONTRACT-TERRITORIAL-STATISTICS` | Obtención de los indicadores de determinantes sociales y desigualdad (Art. 17 quater). |
| `CONTRACT-LOCAL-HEALTH-PLAN-DOCUMENT`, `CONTRACT-AGENDA-ACTUATIONS` | Productos posteriores al Perfil (Art. 16 bis). |
| `CONTRACT-AUTHORIAL-STYLE` | Estilo transversal de los textos de COMPÁS. |

Pasaron a `docs/historico/contratos-perfil/` el 2026-11-23, como historial y sin vigencia: CONTRACT-PSL-COMPAS (Producto 3), CONTRACT-MIT-PSL, CONTRACT-LOCAL-HEALTH-PROFILE-COMPILER, PROFILE-VISUAL-CONTRACT, PROFILE-SCIENTIFIC-FRAMEWORK, PROFILE-WRITING-CONTRACT (sus §2 a §5 bis; el §0 pasó a la guía de escritura), CONTRACT-EXTERNAL-PSL-FIDELITY-AND-PUBLICATION, ENTREGA-PERFIL-EXTERNO, EXTERNAL-PROFILE y CONTRACT-PROFILE-VALIDATION-QUALITY (estos cuatro, integrados en el contrato de elaboración, entrega y conservación).

---

## Registro de revisiones

| Fecha | Versión | Cambio | Responsable |
|---|---|---|---|
| 2026-07-03 | 1.0 | Creación inicial | COMPÁS Sprint 2 |
| 2026-07-14 | 1.1 | Saneamiento de gobernanza: regla N+1, priorización ciudadana como evidencia, cadena del conocimiento, modelo canónico único y autoría humana acotada | COMPÁS gobernanza |
| 2026-09-24 | 1.2 | Localiza Salud queda fijada como fuente principal/preferente para activos del Perfil, con otras fuentes como apoyo contextual o pendiente de reconciliación | COMPÁS |
| 2026-10-21 | 1.3 | Unidades de lectura derivadas del expediente (Art. 4 bis), estatuto de activos candidatos frente a Localiza y patrones de cruce (Art. 9 bis); invariantes I-LHPM-11 e I-LHPM-12. Decisión del autor | COMPÁS |
| 2026-10-21 | 1.4 | El Perfil concluye y orienta; no decide (Art. 3, 7 quater, 16, 16 bis, I-LHPM-9). Nuevo tipo de afirmación «Orientación técnica» (Art. 8). Relaciones determinante-problema con sustento y grados (Art. 8 bis). Conexión determinante-activo declarada y transición déficit-salutogénesis (Art. 9 ter). Invariantes I-LHPM-13 a 15. Decisión del autor | COMPÁS |
| 2026-10-21 | 1.5 | Conclusiones y orientaciones como menú elegible por el equipo técnico: propuesta, elección o descarte con autoría y fecha, solo las elegidas entran en el cuerpo; sin elección por defecto (Art. 16 ter, I-LHPM-16). Decisión del autor | COMPÁS |
| 2026-10-22 | 1.6 | Propuestas redactadas por el equipo técnico en el cierre interpretativo, con evidencia citada, sin elección por defecto (Art. 16 ter 1 bis). Decisión del autor | COMPÁS |
| 2026-10-22 | 1.7 | La afirmación como unidad y la cadena de lectura en cinco pasos (Art. 8 ter); ejes de lectura declarados (Art. 4 ter); interpretaciones e hipótesis en el menú, ubicación final de conclusiones y orientaciones y modo de revisión sobre el mismo documento (Art. 16 ter, 7 y 8). Invariantes I-LHPM-17 e I-LHPM-18. Decisión del autor | COMPÁS |
| 2026-10-22 | 1.7.1 | Corrección de la tabla del Art. 8 ter: «conclusión» no es un tipo del Art. 8 sino un paso; se fijan los tipos que admite cada paso, tal como los implementa el modelo de afirmación | COMPÁS |
| 2026-10-22 | 1.7.2 | Art. 8 ter 3: las reglas de generación solo producen conclusiones de tipo hecho desde relaciones validadas de grado 1 o 2; interpretaciones, hipótesis y orientaciones siguen siendo de autoría humana (Art. 8), con borrador opcional para la orientación. Resuelve la contradicción entre el Art. 8 y el texto de la v1.7 | COMPÁS |
| 2026-10-23 | 1.8.0 | Se deroga la salida comparativa breve tipo OHID/Fingertips y su vínculo con CONTRACT-NHS-HEALTH-PROFILE (retirado): el Art. 17 ter pasa a «Una sola salida» y el invariante I-LHPM-10 a «Una sola salida». Decisión del autor: se trabaja solo con el Perfil general | COMPÁS |
| 2026-10-23 | 2.0.0 | Nueva estructura del Perfil (Art. 16 quater): la conclusión como unidad, cuerpo de siete apartados y anexo compilado. La «orientación técnica» pasa a llamarse «recomendación del Perfil» y se tipifica en Conocer, Contrastar y Abordar (Art. 8 quater); «Abordar» exige relación de grado 1 o 2. Nuevos invariantes I-LHPM-19 e I-LHPM-20, criterio «Estructura breve» (Art. 19) y cuestión abierta H-LHPM-7 (tope de conclusiones). Las unidades de lectura (Art. 4 bis) pasan al anexo. Decisiones del autor del 2026-10-23 | COMPÁS |
| 2026-10-24 | 2.1.0 | Distinción entre recurso y activo (Art. 9 bis, I-LHPM-12): un registro de Localiza Salud es un recurso; es activo para la salud cuando consta su validación con los criterios de registro y validación de activos para la salud en Andalucía, que incluyen la identificación comunitaria. Los patrones de cruce se nombran con «recurso registrado». Decisión del autor del 2026-10-24, contrastada con Loja (162 recursos, 5 activos identificados comunitariamente) | COMPÁS |
| 2026-11-01 | 2.2.0 | Conclusiones narradas y lectura de conjunto (Art. 16 quater, apartado 2): el apartado se abre con una lectura que relaciona las conclusiones; cada conclusión se escribe en prosa con las cifras citadas dentro del texto, y el tipo, las evidencias, el grado, el límite y las recomendaciones pasan a una tabla de trazabilidad del anexo. Nuevo Art. 13 bis e invariante I-LHPM-21: los datos epidemiológicos oficiales se reproducen como los publica su fuente, sin cautelas añadidas, conservando año, escala y ausencia de datos posteriores. Criterios del Art. 19 «Incertidumbre visible» (ajustado) y «Lectura de conjunto» (nuevo). Decisiones del autor del 2026-11-01, a partir del Perfil de Zagra v0.1 | COMPÁS |
| 2026-11-02 | 2.3.0 | Reforma del Art. 17 ter («Una sola salida, con páginas de datos comparables»): el único Perfil se abre con cuatro páginas de plantilla común (portada, población, panel de salud y desigualdad), sin salida aparte. Nuevo Art. 17 quater: núcleo cerrado de unos treinta indicadores en siete dominios, comparadores (Distrito, provincia y Andalucía cuando la fuente los publica), colores solo con intervalos o significación de la fuente, renta por sección censal del INE como eje de desigualdad interna y tendencia entre ciclos comparables. I-LHPM-10 ajustado y nuevo I-LHPM-22. Decisiones del autor del 2026-11-02, a partir de los Local Authority Health Profiles de Public Health England | COMPÁS |
| 2026-11-17 | 2.3.1 | Coherencia con CONTRACT-LOCAL-HEALTH-PLAN-DOCUMENT §3.1 bis (2026-10-19): el Plan de Acción comprende líneas estratégicas, objetivos e indicadores; las actuaciones, con responsables, recursos y plazos, pertenecen a las agendas anuales de implantación, instrumento separado. Se ajustan Art. 3, 7 quater, 8 quater (reglas 2, 5 y 6), 16 bis, 16 quater (apartado 6, con redacción de referencia), I-LHPM-9 e I-LHPM-15. Motivo: las revisiones externas del 16/11/2026 de Alfacar, Atarfe, Loja y Zagra atribuían al Plan de Acción actuaciones, responsables, recursos y plazos. Decisión del autor | COMPÁS |
| 2026-11-17 | 2.3.1 (aclaración) | Se incorpora la aclaración de aplicación a producción externa redactada el 12-11-2026 (procedente de la PR #120, no fusionada): contenido, cautelas, estructura y modelo canónico rigen también para el Perfil elaborado fuera de COMPÁS; la importación conserva y representa, no produce diagnóstico nuevo | COMPÁS |
| 2026-11-17 | 2.4.0 | Art. 17 quater: desarrollo del dominio de determinantes sociales y del eje de desigualdad mediante `CONTRACT-TERRITORIAL-STATISTICS` (catálogo de 37 indicadores con ficha y tabla por provincia; descarga del INE y del IECA conservada como material para la revisión, sin modificar la vigente). Motivo: los cuatro Perfiles vigentes usan una parte pequeña de la estadística oficial disponible (sin Gini, P80/P20 ni fuentes de ingreso). Encargo del autor del 2026-11-17 | COMPÁS |
| 2026-11-18 | 2.5.0 | Nuevo Art. 4 quater: el Perfil es un informe de salud basado en los determinantes sociales, con el marco de la Comisión sobre Determinantes Sociales de la Salud de la OMS (Solar e Irwin, 2010) adaptado por la Comisión para Reducir las Desigualdades Sociales en Salud en España (2010). Art. 17 ter: seis páginas de datos en el orden del marco (portada; contexto y población; ejes de desigualdad; condiciones de vida; servicios; salud y bienestar), con compatibilidad para los Perfiles anteriores. Decisión del autor del 2026-11-18: «que el perfil de salud local sea verdaderamente un informe de salud basado en los determinantes sociales de la salud» | COMPÁS |
| 2026-11-21 | 2.5.1 | Retirada de Granada-Zaidín de COMPÁS (decisión del responsable, 2026-11-21): deja de ser caso de referencia. La disposición transitoria del Art. 16 quater (incluida la nota sobre `chosenClosing.ts`) y la hipótesis abierta sobre el número de conclusiones se refieren a los expedientes de prueba Zagra, Atarfe y Loja. Sin cambios de doctrina. | COMPÁS |
| 2026-12-08 | 3.3.0 | Art. 16 bis e I-LHPM-23: la decisión del Grupo Motor adopta líneas del Plan de Acción. Las recomendaciones del Perfil son un resumen informativo previo; citarlas como apoyo de una línea es opcional y no adopta la línea. Se registra la modalidad (soberana del Grupo Motor, o ampliada con profesionales y ciudadanía). Desaparecen la selección de recomendaciones y las prioridades propias; las decisiones anteriores quedan pendientes de revisión. Decisión del responsable del 2026-12-08 | COMPÁS |
| 2026-12-11 | 3.4.0 | Art. 16 ter.1 ter: COMPÁS presenta una preselección (decisión de la revisión anterior o elegida), que la persona confirma o cambia antes de registrarla; ninguna propuesta nace registrada como elegida. Art. 16 ter.4 bis: la elección validada se reabre retirando la validación. | Responsable |
| 2026-12-18 | 3.5.0 | Art. 16 ter e I-LHPM-16: se retira el menú elegible. Las conclusiones y recomendaciones se aceptan con el Perfil validado; lo que no se asume se corrige en una revisión nueva; el Grupo Motor las conoce y decide su impacto y efecto sobre el Plan de Acción. Las elecciones anteriores quedan como historial. Decisión del responsable del 2026-12-18 («no se discuten. Se aceptan… Y así simplificamos COMPÁS») | Responsable |
| 2026-12-19 | 3.6.0 | Art. 17 quater: lista del núcleo, versión 1.0.0 (34 indicadores: 24 de salud tomados de los Informes de salud de los siete Perfiles vigentes y 10 de desigualdad y determinantes sociales con ficha territorial). Aviso de datos del núcleo sin conclusión en la validación técnica (`CONTRACT-PROFILE-PRODUCTION-AND-CUSTODY` §8.6). Certificado por el responsable el 2026-12-19 | COMPÁS |
| 2026-11-29 | 3.2.0 | Art. 16 ter.4 y 4 bis, I-LHPM-16: toda elección es reversible. El texto entregado conserva todas las propuestas; el equipo redactor ya no retira las descartadas. En borrador, COMPÁS las rotula; validada la revisión, la versión institucional las omite. En borrador, cada decisión puede cambiarse o dejarse sin resolver, con historial; tras validar, se cambia en una revisión nueva, cuyo menú presenta todas las propuestas con la decisión anterior. Decisión del responsable del 2026-11-29 | COMPÁS |
| 2026-11-28 | 3.1.0 | Art. 16 bis e I-LHPM-23: el Grupo Motor puede adoptar prioridades propias que no proceden del Perfil, por priorización ciudadana o por su propia deliberación, registradas con su origen y su motivación y presentadas siempre como tales. Decisión del responsable del 2026-11-28 (casos de Atarfe y Zagra) | COMPÁS |
| 2026-11-24 | 3.0.1 | Alcance: el Actualizador de perfiles, única excepción regulada a la regla de que COMPÁS no reescribe el Perfil; su resultado es una revisión nueva que valida el equipo técnico. Decisión del responsable del 2026-11-24 («el perfil se genera fuera, pero se actualiza dentro») | COMPÁS |
| 2026-11-23 | 3.0.0 | Reforma de la gobernanza del Perfil: cuatro documentos en lugar de doce (este contrato, el de elaboración, entrega y conservación, el del actualizador y la guía de escritura); los demás pasan a histórico. Alcance: el Perfil de COMPÁS lo redacte quien lo redacte; quien redacta propone, el equipo técnico elige y COMPÁS conserva, muestra y comprueba (Alcance, Art. 16). El menú de conclusiones y recomendaciones lo presenta COMPÁS sobre el Perfil cargado, antes de validarlo (Art. 16 ter). Localiza Salud, fuente exclusiva de la lectura de activos (Art. 9). Clasificación única de las afirmaciones por los tipos del Art. 8 y los grados del Art. 8 bis (Art. 8, I-LHPM-24). Regla nueva: la priorización y el Plan leen solo el Perfil vigente (Art. 16 bis, I-LHPM-23). Se retiran los artículos escritos para el generador (Art. 8 ter, regla 3; disposición transitoria del Art. 16 quater). Seis páginas en I-LHPM-10; H-LHPM-1 y H-LHPM-6 cerradas; ESA 2030 y PESMAA en los marcos (Art. 7); «COMPÁS» sin «NG»; registro ordenado. Decisiones del responsable del 2026-11-23 | COMPÁS |

---

*Contrato rector del Perfil de Salud Local. Todo documento que afecte al Perfil debe ser coherente con este contrato.*
