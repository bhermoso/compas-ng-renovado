# Monitor de Perfiles: operación y seguridad

El monitor programado es optativo. No necesita navegador. Usa el mismo motor de diagnóstico que el indicador y guarda únicamente un informe compacto en `relas_scopes/{scope}/profile_monitor/current`. No guarda copias de expedientes, valores estadísticos, originales ni textos en GitHub, ni crea artefactos. No modifica, activa ni valida revisiones. Los registros se leen con autorización municipal; no se permite su escritura desde clientes. La identidad de servicio usa IAM (no reglas de cliente).

## Activación

1. Crear una identidad de servicio exclusiva del monitor en compas-98dd7, con permiso mínimo viable de lectura de expedientes y escritura de informes. Firestore IAM no restringe por ruta documental en una misma base: no atribuir a la cuenta aislamiento por colección que IAM no ofrece. Si se exige aislamiento estricto, ejecutar en un servicio controlado con un intermediario de escritura restringido. No reutilizar la identidad de despliegue de reglas.
2. Configurar el entorno protegido `profile-monitor` en GitHub, restringido a master; secreto `FIREBASE_PROFILE_MONITOR_SERVICE_ACCOUNT`. Revisar el acceso al repositorio público y preferir federación de identidad sin claves en una evolución posterior. No introducir credenciales en archivos ni en logs.
3. Solo después de comprobar permisos y costes, variable de repositorio `COMPAS_PROFILE_MONITOR_ENABLED=true`. Por defecto la tarea no ejecuta el monitor.
4. Lanzar manualmente y comprobar los informes desde una sesión autorizada. Verificar que el manifiesto de cada expediente no cambia. La programación es diaria 04:23 UTC y puede retrasarse por GitHub Actions; no es un SLA.

El monitor enumera ámbitos registrados y no eliminados; comprueba manifiesto, fragmentos e identidad, reutiliza consultas comunes por URL y revalida el manifiesto antes de registrar el resultado. La revisión del manifiesto identifica la fuente de cada informe. El informe no certifica la malla, fuentes sanitarias no estructuradas, semántica ni equivalencia de las salidas completas. La huella de evidencia compara dos lecturas y no prueba que el Perfil ya incorpore o no un cambio; la primera lectura establece una referencia. Si cambia el manifiesto durante la lectura, se omite el registro. El último informe no equivale a una comprobación actual si su revisión ya no coincide. Los fallos de lectura quedan en el resultado agregado del trabajo; los datos del expediente no aparecen en el log.

Antes de escalar a centenares de ámbitos: medir lecturas, duración y tamaños reales; introducir lotes con cursor y reintentos; valorar ejecución en Google Cloud y almacenamiento de histórico acotado. No activar por defecto ni afirmar despliegue hasta comprobar una ejecución real.
