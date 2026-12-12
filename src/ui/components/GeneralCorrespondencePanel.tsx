import { useState } from "react";
import type { MunicipalChoiceLine } from "../../application/action-plan/municipalChoice";
import { GENERAL_CORRESPONDENCE_VERSION, generalCorrespondenceStatus, generalEntry } from "../../application/action-plan/generalCorrespondence";

const fecha = (iso?: string) => iso ? new Date(`${iso}T12:00:00`).toLocaleDateString("es-ES") : "";

/**
 * Tabla general de correspondencias (§20): una para todos los expedientes,
 * sobre todas las líneas y objetivos del catálogo vigente. Si el catálogo
 * cambia después de validarla, un botón lleva a revisar lo que cambió.
 */
export function GeneralCorrespondencePanel({ lines }: { lines: readonly MunicipalChoiceLine[] }) {
  const status = generalCorrespondenceStatus(lines);
  const [open, setOpen] = useState(status.state === "catalogo-cambiado");
  return <section className="mce-general-correspondence" aria-label="Tabla general de correspondencias">
    <h4>Tabla general de correspondencias · versión {GENERAL_CORRESPONDENCE_VERSION}</h4>
    {status.state === "validada" && <p className="mce-note">Validada por {status.validatedBy} el {fecha(status.validatedAt)}. Vale para todos los expedientes mientras el catálogo del Plan de Acción no cambie. Un expediente sin tabla propia la aplica a las recomendaciones de su Perfil vigente y a sus activos validados.</p>}
    {status.state === "propuesta" && <p className="mce-note">Propuesta de COMPÁS pendiente de validar por el responsable. Mientras no se valide, cada expediente valida su propia tabla.</p>}
    {status.state === "catalogo-cambiado" && <p className="mce-note"><strong>El catálogo del Plan de Acción ha cambiado desde la validación del {fecha(status.validatedAt)}.</strong> La tabla general no se aplica hasta revisarla y validarla de nuevo.
      {status.missing.length ? ` Objetivos sin correspondencia: ${status.missing.join(", ")}.` : ""}
      {status.removed.length ? ` Objetivos que ya no están en el catálogo: ${status.removed.join(", ")}.` : ""}
      {!status.missing.length && !status.removed.length ? " Cambió la redacción de alguna línea u objetivo." : ""}</p>}
    <button type="button" className={status.state === "catalogo-cambiado" ? "mce-button" : "mce-link"} onClick={() => setOpen(!open)}>
      {open ? "Ocultar la tabla general" : status.state === "catalogo-cambiado" ? "Revisar la tabla general" : "Ver la tabla general"}
    </button>
    {open && <table className="mce-table">
      <thead><tr><th>Objetivo específico</th><th>Temas de la recomendación</th><th>Activos de Localiza Salud</th><th>Equidad</th></tr></thead>
      {lines.map(line => <tbody key={line.moduleId}>
        <tr><th colSpan={4}>{line.title}</th></tr>
        {line.generals.flatMap(g => g.specifics).map(sp => {
          const entry = generalEntry(sp.code);
          return <tr key={sp.code}>
            <td><strong>{sp.code}</strong> {sp.label}</td>
            <td>{entry ? entry.temasLegibles : <em>Sin correspondencia declarada</em>}</td>
            <td>{entry?.localiza.length ? entry.localiza.join(", ") : "—"}</td>
            <td>{entry?.equidad ? "Sí" : "No"}</td>
          </tr>;
        })}
      </tbody>)}
    </table>}
  </section>;
}
