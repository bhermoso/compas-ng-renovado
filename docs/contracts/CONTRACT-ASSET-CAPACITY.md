# CONTRACT-ASSET-CAPACITY — Activos del expediente: candidatos, conexiones y mapeo

> Versión 1.0 — 2026-12-09. Estado: VIGENTE. Certificado por el responsable el 9/12/2026; implementación por partes (§9).
>
> Desarrolla en COMPÁS los Art. 9, 9 bis y 9 ter de
> `CONTRACT-LOCAL-HEALTH-PROFILE-METHODOLOGY` (v3.3.0). No modifica esa doctrina:
> dice qué registra el expediente para que pueda cumplirse.

## 1. Problema

El contrato metodológico pide un Perfil en el que los activos tengan el mismo rango
que los déficits y en el que cada lectura de un problema vaya acompañada de su
lectura de capacidad. Los tres Perfiles auditados el 9 de diciembre de 2026 (Atarfe,
Loja y Zagra) no lo cumplen: los activos ocupan una conclusión, o ninguna, y aparecen
después de la población, la desigualdad y las condiciones de vida.

La causa no está en la redacción. El expediente no guarda lo que esa lectura
necesita. Recoge el listado de Localiza Salud y la validación de cada recurso, pero
no las tres piezas que la doctrina presupone:

1. Los **candidatos** del Art. 9 y 9 bis: recursos que señalan otras fuentes y que
   esperan registro en Localiza Salud. Hoy no tienen dónde quedar. Los 162 recursos
   del catálogo anterior de Loja son el caso más visible.
2. La **conexión declarada** del Art. 9 ter entre un activo y un determinante o tema.
   La auditoría metodológica interna la deja como comprobación manual
   (`profileMethodologyAudit.ts`, punto 14) porque no existe como dato.
3. El **mapeo** de la secuencia Compartir → Priorizar → Planificar → Mapear (doctrina
   del 16/11/2026): no tiene instrumento.

Sin esas piezas, quien redacta el Perfil fuera de COMPÁS no recibe nada con lo que
escribir la lectura de capacidad, y COMPÁS no puede comprobar si la escribió.

## 2. Alcance

- Este contrato regula registros del expediente y su uso por COMPÁS.
- No regula la redacción del Perfil: el Perfil se sigue elaborando fuera y se carga.
- No sustituye a Localiza Salud. Localiza sigue siendo la fuente exclusiva de la
  lectura de activos (Art. 9). COMPÁS no registra ni valida recursos en Localiza:
  conserva lo que una persona declara sobre ellos.

## 3. Registro de candidatos

Un candidato es un recurso que alguna fuente del expediente señala y que no consta
en Localiza Salud, o cuya coincidencia con un registro de Localiza no se ha
declarado.

1. **Origen.** Cada candidato conserva el documento del expediente que lo señala y su
   localizador (página, fila o apartado). Sin documento de origen no hay candidato.
2. **Estados.** Los del Art. 9 bis, con decisión humana en cada paso:
   - *Pendiente de reconciliación*: no entra en la lectura del Perfil.
   - *Coincide con un registro de Localiza*: la coincidencia la declara una persona,
     con el identificador del registro; desde ese momento cuenta el registro de
     Localiza, no el candidato.
   - *Descartado*: con motivo (ya no existe, no es un recurso para la salud,
     duplicado).
3. **Carga.** Los candidatos pueden entrar por lotes desde una tabla (por ejemplo, el
   catálogo anterior de Loja). La carga no declara coincidencias: todos nacen
   pendientes.
4. **Uso.** La lista de pendientes se ofrece en el Diagnóstico y en el encargo
   externo del Perfil como «candidatos pendientes de registro en Localiza Salud».
   No se cuentan como activos.

## 4. Conexión entre activo y determinante o tema

1. **Qué une.** Un recurso de Localiza Salud con un determinante del marco del
   Art. 4 quater o con un tema de la papeleta de priorización.
2. **Quién la declara.** El equipo técnico, por recurso, con la justificación, la
   autoría y la fecha (Art. 9 ter.1). COMPÁS no la deduce del nombre, de la
   descripción ni de las temáticas de Localiza.
3. **Estatuto.** Es una interpretación de capacidad. Su efecto sobre el
   determinante es una hipótesis salvo que se cite evidencia (Art. 9 ter.2).
4. **Población y género.** La conexión puede indicar a qué grupo llega el recurso
   según su ficha y si atiende desigualdades de género. Es lo que permite responder
   al indicador 2.1.B de la ESCA (UGC que identifican activos con perspectiva de
   género).
5. **Patrones.** Con las conexiones validadas, COMPÁS presenta, sin umbrales ni
   puntuaciones, los patrones del Art. 9 ter.3: determinante con activo conectado,
   determinante sin activo conectado, activo conectado a un determinante sin
   problema documentado.


### 4 bis. Propuesta de COMPÁS — decisión del responsable de 2026-12-19

Sustituye, en lo que lo contradiga, a «COMPÁS no deduce ninguna conexión». La declaración de conexiones de los activos llega siempre con una propuesta de COMPÁS, en cualquier expediente:

- Se propone solo para **activos**: recursos y actividades identificados de forma participativa en su ficha de Localiza Salud.
- Destinos: temas de la priorización, **conclusiones y recomendaciones del Perfil vigente** y **líneas del Plan de Acción** (además de los determinantes, que se siguen declarando a mano).
- La propuesta parte de las temáticas que declara la ficha y las relaciona, por términos explícitos, con cada destino; cada propuesta lleva su motivo escrito.
- El equipo técnico la acepta (en bloque o una a una: queda validada con su nombre), la retira o declara las suyas. Lo ya declarado, también lo retirado, no se vuelve a proponer: la decisión de la persona prevalece.
- La conexión sigue siendo una hipótesis de capacidad salvo que cite evidencia.

## 5. Encargo externo del Perfil y comprobación

1. El encargo externo (`profileExternalBrief.ts`) incluye las conexiones validadas,
   los patrones y los candidatos pendientes, con su procedencia.
2. La auditoría metodológica del Perfil deja de tratar como manual el punto 14:
   comprueba que cada conclusión sobre un determinante con activo conectado nombra
   ese activo o declara por qué no, y que cada determinante sin activo conectado lo
   dice. No juzga la calidad de la lectura; señala su ausencia.

## 6. Mapeo de activos sobre las líneas priorizadas

1. **Cuándo.** Después del Plan de Acción, sobre sus líneas (doctrina del
   16/11/2026). Un mapeo no adopta líneas ni modifica el Plan.
2. **Qué registra.** Por línea: los recursos de Localiza conectados, los candidatos
   que se revisan y los que la comunidad identifica en el mapeo, con la sesión o el
   instrumento en que se identificaron. Lo identificado entra como candidato (§3).
3. **Actualización anual.** Cada mapeo queda fechado. La comparación entre dos
   mapeos responde a la línea 2.1.2 de la ESCA (actualizar cada año el mapa de
   activos por UGC) sin que COMPÁS fije la periodicidad.
4. **Pendiente de decisión.** El instrumento de identificación comunitaria (paseo,
   taller, cuestionario) y su vínculo con el Gestor de Encuestas.

## 7. Lo que COMPÁS no hace

- No registra, valida ni modifica recursos en Localiza Salud.
- No infiere coincidencias entre candidatos y registros, ni conexiones entre activos
  y determinantes.
- No puntúa activos ni ordena determinantes por su cobertura.
- No escribe la lectura de capacidad del Perfil.

## 8. Invariantes

- **I-AC-1.** Un candidato nace pendiente y no cuenta en la lectura de activos.
- **I-AC-2.** Toda coincidencia y toda conexión tienen autoría humana y fecha.
- **I-AC-3.** Una conexión sin validar no aparece en el encargo externo ni en los
  patrones.
- **I-AC-4.** El mapeo no modifica el Plan de Acción.

## 9. Implementación prevista

Por partes, cada una con su PR y su verificación en expedientes reales:

1. Registro de candidatos, con carga por lotes. Verificación: Loja.
2. Conexiones y patrones. Verificación: Atarfe y Zagra.
3. Encargo externo y auditoría del punto 14.
4. Mapeo sobre líneas priorizadas. Verificación: Atarfe, cuando tenga el Plan
   validado.

## Registro de revisiones

| Fecha | Versión | Cambio | Origen |
|---|---|---|---|
| 2026-12-09 | 1.0 | Certificación del responsable: «certifico el contrato, sigamos» | Responsable |
| 2026-12-09 | 0.1 | Borrador tras la auditoría frente a la ESCA y RELAS | Plan de mejora, fase 3 |
