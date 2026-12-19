import type { MunicipalityWorkspace } from "../../domain/workspace";
import type { RemoteWorkspaceRevision } from "../../infrastructure/relas/RemoteWorkspace";

export interface WorkspaceConflict {
  municipalityId: string;
  remote: MunicipalityWorkspace;
  revision: RemoteWorkspaceRevision;
  /** Secciones que no se pueden conciliar solas (o que difieren, al abrir). */
  sections: string[];
  /** true: al abrir el expediente, sin versión de partida con la que fusionar. */
  opening: boolean;
}

interface Props {
  conflict: WorkspaceConflict;
  municipalityName: string;
  onChoose: (choice: "remote" | "local") => void;
}

const fmt = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleString("es-ES", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
};

/** Aviso de conflicto con Firebase y las dos salidas posibles, cada una con lo que se pierde. */
export function WorkspaceConflictNotice({ conflict, municipalityName, onChoose }: Props) {
  const list = conflict.sections.join(", ");
  return <section className="workspace-conflict" role="alert" aria-labelledby="workspace-conflict-title">
    <h2 id="workspace-conflict-title">{municipalityName}: la copia de este navegador y la de Firebase no coinciden</h2>
    <p>
      {conflict.opening
        ? <>Este navegador conserva cambios que no llegaron a Firebase, y Firebase tiene una versión guardada después ({fmt(conflict.remote.updatedAt)}), por otro equipo o por la vigilancia programada.</>
        : <>Otro equipo o la vigilancia programada guardaron este expediente ({fmt(conflict.remote.updatedAt)}) y sus cambios chocan con los tuyos.</>}
      {" "}Secciones afectadas: <strong>{list}</strong>. Hasta que elijas, no se guarda nada en Firebase.
    </p>
    <div className="workspace-conflict__actions">
      <div>
        <button type="button" onClick={() => onChoose("remote")}>Cargar la versión de Firebase</button>
        <small>Se pierden los cambios de este navegador en esas secciones.</small>
      </div>
      <div>
        <button className="accion accion--edicion" type="button" onClick={() => onChoose("local")}>Guardar la mía encima</button>
        <small>Se pierden los cambios de Firebase en esas secciones.</small>
      </div>
    </div>
    <p><small>Si no estás seguro, descarga antes una copia en «Conservación y copias», al pie de la página.</small></p>
  </section>;
}
