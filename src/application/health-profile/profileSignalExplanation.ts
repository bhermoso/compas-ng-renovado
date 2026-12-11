/**
 * Explicación en lenguaje llano del indicador «Perfil» de la vigencia del
 * expediente: por qué está como está, qué puede hacer la vigilancia programada
 * y qué tiene que hacer el equipo para resolverlo. Función pura.
 */
import type { ExternalProfileLibrary } from "../../domain/health-profile/ExternalHealthProfile";
import type { ProfileMaintenanceDiagnosis } from "./profileFreshness";
import { PROFILE_UPDATE_LABEL } from "./profileUpdater";

export interface ProfileSignalExplanation {
  /** Por qué el indicador está en su estado, en pocas frases. */
  why: string[];
  /** Las marcas de la comprobación una a una, para consultarlas plegadas. */
  flagDetails: string[];
  /** Qué puede hacer la vigilancia programada con este Perfil. */
  monitor: string;
  /** Qué hay que hacer para resolverlo, en orden. Vacío si no hay nada que hacer. */
  steps: string[];
}

const MISSING = /^([^:]+): La descarga no trae un valor publicado e inequívoco para ([^ ]+) \(([^)]+)\); se conserva /;
const UNVERIFIABLE = /^([^:]+): No se puede comprobar que .*: falta un valor inequívoco en la descarga\.$/;
const LEANS = /^(R\d+): Se apoya en /;
const FAMILY: Array<[RegExp, string]> = [
  [/^adrh-/, "renta del Atlas de distribución de renta de los hogares (INE)"],
  [/^censo-/, "Censo de población (INE)"],
  [/^ieca-/, "estadísticas del IECA"],
];
const family = (id: string) => FAMILY.find(([re]) => re.test(id))?.[1] ?? "otras fuentes";
const sortCodes = (codes: Iterable<string>) =>
  [...new Set(codes)].sort((a, b) => a.localeCompare(b, "es", { numeric: true }));
const joinEs = (items: string[]) =>
  items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")} y ${items.at(-1)}`;

/** Resume las marcas de la comprobación en pocas frases legibles. */
function summariseFlags(flags: readonly string[], origin: string): string[] {
  const missing = new Map<string, Set<string>>();
  const missingTargets = new Set<string>();
  const unverifiable = new Map<string, number>();
  const leaning = new Set<string>();
  const other: string[] = [];
  for (const f of flags) {
    let m: RegExpMatchArray | null;
    if ((m = f.match(MISSING))) {
      const fam = family(m[2]);
      if (!missing.has(fam)) missing.set(fam, new Set());
      missing.get(fam)!.add(m[2]);
      missingTargets.add(m[1]);
    } else if ((m = f.match(UNVERIFIABLE))) unverifiable.set(m[1], (unverifiable.get(m[1]) ?? 0) + 1);
    else if ((m = f.match(LEANS))) leaning.add(m[1]);
    else other.push(f);
  }
  const out: string[] = [];
  if (missing.size) {
    const total = [...missing.values()].reduce((n, s) => n + s.size, 0);
    const fams = [...missing.entries()].map(([fam, ids]) => `${ids.size} de ${fam}`);
    out.push(`${origin} no trae un valor inequívoco para ${total} indicadores que cita el Perfil (${joinEs(fams)}). El Perfil conserva sus cifras, pero no se pueden contrastar.`);
  }
  if (unverifiable.size) {
    const n = [...unverifiable.values()].reduce((a, b) => a + b, 0);
    const codes = sortCodes([...unverifiable.keys()].filter(c => c !== "LECTURA"));
    const lectura = unverifiable.has("LECTURA");
    const where = [...(codes.length ? [`${codes.length === 1 ? "la conclusión" : "las conclusiones"} ${joinEs(codes)}`] : []), ...(lectura ? ["la lectura de conjunto"] : [])];
    out.push(`Por esa falta de valores, ${n} ${n === 1 ? "afirmación" : "afirmaciones"} de ${joinEs(where)} ${n === 1 ? "no se puede comprobar" : "no se pueden comprobar"}.`);
  } else if (missingTargets.size) {
    const codes = sortCodes([...missingTargets].filter(c => c !== "LECTURA"));
    if (codes.length) out.push(`Afecta a ${codes.length === 1 ? "la conclusión" : "las conclusiones"} ${joinEs(codes)}.`);
  }
  if (leaning.size) out.push(leaning.size === 1 ? `La recomendación ${[...leaning][0]} se apoya en conclusiones marcadas.` : `Las recomendaciones ${joinEs(sortCodes(leaning))} se apoyan en conclusiones marcadas.`);
  for (const f of other) out.push(`Marca de la comprobación: ${f}`);
  return out;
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
      flagDetails: [],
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
  const resolved = [...new Set(diagnosis.stored?.resolvedFlags ?? [])];
  if (resolved.length) {
    const codes = sortCodes(resolved.map(f => f.split(":")[0]).filter(c => /^[CR]\d+$/.test(c)));
    why.push(`La revisión vigente se preparó con una descarga incompleta y lleva registradas ${resolved.length} ${resolved.length === 1 ? "marca" : "marcas"}${codes.length ? ` (${joinEs(codes)})` : ""} que la descarga guardada ya resuelve. Desaparecen al llevar los datos al Perfil con el Actualizador.`);
  }
  const storedFlags = diagnosis.stored?.flags ?? [];
  const onlyToday = diagnosis.flags.filter(f => !storedFlags.includes(f));
  if (storedFlags.length) why.push(...summariseFlags(storedFlags, "La descarga guardada"));
  if (onlyToday.length) {
    why.push(...summariseFlags(onlyToday, "La consulta de hoy al INE y al IECA, que es ligera,"));
    if (!storedFlags.length) why.push("Con la descarga guardada no hay marcas: estas salen solo de la consulta de hoy. Una descarga completa en Diagnóstico territorial dirá si los valores existen.");
  }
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
  return { why, flagDetails: [...diagnosis.flags], monitor, steps };
}
