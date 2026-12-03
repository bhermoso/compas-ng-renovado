import { ESCA_STRATEGY, readEscaCoverage } from "../../application/community-health/escaCoverage";
import type { MunicipalityWorkspace } from "../../domain/workspace/MunicipalityWorkspace";
import { WorkspaceDisclosure } from "./HomePortada";

export function EscaSupportPanel({ workspace }: { workspace: MunicipalityWorkspace }) {
  const scope = readEscaCoverage(workspace);
  if (!scope) return null;

  return (
    <WorkspaceDisclosure title="ESCA · Apoyo al estudio de necesidades de la UGC">
      <section aria-label="Apoyo al estudio de necesidades de la UGC">
        <h3>UGC de {scope.name} · {scope.isSingleMunicipality ? "Un municipio" : "Varios municipios"}</h3>
        <p>{scope.municipalities.join(" · ")}</p>
        <p>Ámbito de trabajo según el mapa sanitario, el directorio actual y la adscripción publicada. Para cerrar la ficha oficial, cotejar el Mapa de UGC de Atención Primaria que utilice el Distrito.</p>

        <h4>Disponible en este expediente RELAS</h4>
        <ul>
          <li>{scope.profile
            ? <>Perfil vigente en COMPÁS · {scope.profile.status === "validated" ? "Validado técnicamente" : "En revisión"} · {scope.profile.title}</>
            : "Sin Perfil vigente registrado en COMPÁS."}</li>
          <li>{scope.healthReportTitle
            ? `Informe de Salud del Diagnóstico · ${scope.healthReportTitle}`
            : scope.healthReportReferences.length
              ? `Referencias de Informe de Salud en el Archivo · ${scope.healthReportReferences.map(doc => doc.title).join(" · ")}`
              : "Sin Informe de Salud registrado en el expediente."}</li>
          <li>{scope.snapshotDate ? `Estadística municipal INE e IECA · descarga del ${scope.snapshotDate}` : "Sin descarga territorial oficial guardada."}</li>
          {scope.actionPlanValidated && <li>Hay un Plan de Acción validado en COMPÁS.</li>}
          {scope.documentsByUgc.length
            ? scope.documentsByUgc.map(doc => <li key={doc.id}>Informe de ámbito UGC en el Archivo · {doc.title}</li>)
            : <li>Este expediente no tiene un informe identificado en el Archivo para la UGC de {scope.name}.</li>}
        </ul>

        <h4>Qué debe preparar la UGC</h4>
        <p>Para el criterio RELAS, verifica la adhesión, el año y la versión del Perfil terminado o el documento que acredite la vigencia del Plan Local de Salud.</p>
        {scope.isSingleMunicipality ? (
          <p>Si el municipio está adherido a RELAS y acredita un Perfil elaborado después de 2021 o un Plan Local de Salud vigente, presenta ese documento al equipo y registra la sesión. En los demás casos, elabora el estudio de necesidades de la UGC.</p>
        ) : (
          <p>Reúne la documentación RELAS de cada municipio. Si ninguno cumple el criterio, elabora un estudio para toda la UGC. Para una UGC con algunos municipios que cumplen el criterio, el apartado 3 pide incluir a todos y el anexo del checklist permite remitir a los Perfiles o Planes de esos municipios. Si todos cumplen, el anexo prevé presentar los documentos. Confirma con la coordinación qué entrega corresponde en estos casos.</p>
        )}
        <p>Para el estudio, la UGC confirma centros, población asignada en BDU, plantilla y colaboraciones. El Distrito aporta el apartado 3 de indicadores de salud para la UGC y la comparación con el Distrito. La UGC interpreta los datos, redacta las conclusiones y presenta el documento. La dirección lo firma y lo remite en PDF.</p>

        <details>
          <summary>Fuentes del ámbito y del encargo</summary>
          <ul>
            {scope.sources.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.title}</a></li>)}
            <li><a href={ESCA_STRATEGY} target="_blank" rel="noreferrer">Estrategia de Salud Comunitaria de Andalucía · línea 2.1.1</a></li>
            <li>Guía metodológica del estudio de necesidades · noviembre de 2026 · apartado 3 y anexos 2 y 3.</li>
          </ul>
        </details>
      </section>
    </WorkspaceDisclosure>
  );
}
