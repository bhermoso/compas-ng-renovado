/**
 * Explicación en lenguaje llano del indicador «Perfil» de la vigencia del
 * expediente: por qué está como está, qué puede hacer la vigilancia programada
 * y qué tiene que hacer el equipo para resolverlo. Función pura.
 */
import type { ExternalProfileLibrary } from "../../domain/health-profile/ExternalHealthProfile";
import type { ProfileMaintenanceDiagnosis } from "./profileFreshness";
import { PROFILE_UPDATE_LABEL } from "./profileUpdater";

export interface ProfileSignalExplanation {
  /** Por qué el indicador está en su estado. */
  why: string[];
  /** Qué puede hacer la vigilancia programada con este Perfil. */
  monitor: string;
  /** Qué hay que hacer para resolverlo, en orden. Vacío si no hay nada que hacer. */
  steps: string[];
}

const list = (kinds: readonly string[]) =>
  kinds.map(k => (PROFILE_UPDATE_LABEL as Record<string, string>)[k] ?? k).join(", ").toLowerCase();
const day = (iso?: string) => (iso ? iso.slice(0, 10).split("-").reverse().join("/") : undefined);

export function explainProfileSignal(
  library: ExternalProfileLibrary,
  diagnosis: ProfileMaintenanceDiagnosis,
  savedRetrievedAt?: string,
): ProfileSignalExplanation {
  const active = library.profiles.find(p => p.id === library.activeId && !p.archivedAt);
  if (!active) {
    return {
      why: ["El expediente no tiene Perfil vigente: no hay nada que comparar con los datos oficiales."],
      monitor: "Sin Perfil vigente, la vigilancia programada no prepara revisiones; solo guarda las descargas estadísticas.",
      steps: [],
    };
  }
  const pending = library.profiles.find(p => p.revisionOf === active.id && p.status === "review" && !p.archivedAt);
  const validated = active.status === "validated";

  const why: string[] = [];
  if (diagnosis.recommended.length)
    why.push(`El Perfil no coincide con la descarga estadística guardada en el expediente${day(savedRetrievedAt) ? ` (del ${day(savedRetrievedAt)})` : ""}: ${list(diagnosis.recommended)}.`);
  if (diagnosis.consultation === "changed")
    why.push(`El INE o el IECA publican hoy datos distintos de los de la descarga guardada${day(savedRetrievedAt) ? ` del ${day(savedRetrievedAt)}` : ""}: el Perfil puede haberse quedado atrás.`);
  if (diagnosis.provisionalChanges.length)
    why.push(`Con la consulta de hoy cambiarían estas partes del Perfil: ${list(diagnosis.provisionalChanges)}.`);
  if (!savedRetrievedAt)
    why.push("El expediente no tiene ninguna descarga estadística guardada con la que comparar el Perfil.");
  for (const f of diagnosis.flags) why.push(`Marca de la comprobación: ${f}`);
  if (diagnosis.state !== "review") {
    if (diagnosis.state === "checking") why.push("La consulta al INE y al IECA está en curso.");
    else if (diagnosis.state === "partial") why.push("La comprobación no se ha podido completar: la consulta al INE o al IECA no respondió entera, o alguna parte del Perfil no se puede cotejar.");
    else why.push("El Perfil coincide con la descarga guardada y con la consulta de hoy.");
  }

  const monitor = !validated
    ? `La vigilancia programada guarda cada noche la descarga nueva si llega completa, pero no prepara una revisión del Perfil: el vigente («${active.title}») está en revisión, sin validar, y no se encadena una revisión sobre otra pendiente (CONTRACT-PROFILE-UPDATER §12 bis).`
    : pending
      ? `La vigilancia programada ya preparó una revisión («${pending.title}») que espera validación; no prepara otra hasta que se valide o se archive.`
      : "Si guarda una descarga nueva y completa, la vigilancia programada prepara de madrugada (00:00-07:00) una revisión del Perfil con las cifras actualizadas. La deja «en revisión»: no es vigente hasta que el equipo técnico la valide.";

  const steps: string[] = [];
  if (diagnosis.state === "review") {
    if (!validated) steps.push(`Validar la revisión vigente («${active.title}»): resolver las propuestas en «Elección del equipo técnico» y registrar la validación.`);
    if (pending) steps.push(`Revisar y validar la revisión preparada («${pending.title}») en «Gestión y versiones».`);
    if (diagnosis.consultation === "changed" || !savedRetrievedAt)
      steps.push("Guardar una descarga completa en Diagnóstico territorial › Estadística territorial, o esperar a la pasada nocturna, que la guarda si llega completa.");
    if (!pending) steps.push("Llevar los datos al Perfil con el Actualizador de perfiles, o esperar a que la vigilancia prepare la revisión, y validarla.");
  }
  return { why, monitor, steps };
}
