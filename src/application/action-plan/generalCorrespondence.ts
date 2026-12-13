/**
 * Tabla general de correspondencias (decisión del responsable, 12/12/2026;
 * CONTRACT-ACTION-PLAN-CATALOG §20).
 *
 * Una sola tabla para todos los expedientes. Recorre todas las líneas y todos
 * los objetivos específicos del catálogo vigente del Plan de Acción y declara,
 * para cada objetivo:
 * - los temas de una recomendación del Perfil que lo justifican;
 * - las temáticas de Localiza Salud cuyos activos le aportan capacidad;
 * - si el objetivo tiene perspectiva de reducción de las desigualdades.
 *
 * Es una tabla declarada y versionada, no un emparejamiento libre por texto.
 * Se valida una vez y vale para cualquier expediente mientras el catálogo no
 * cambie. Cuando cambia (una línea, un objetivo o su redacción), la huella del
 * catálogo deja de coincidir y COMPÁS lo avisa con un botón para revisarla.
 */
import type { MunicipalChoiceLine } from "./municipalChoice";

export const GENERAL_CORRESPONDENCE_VERSION = "1.1.0";

export interface GeneralCorrespondenceEntry {
  /** Código del objetivo específico del catálogo. */
  code: string;
  /** Temas de recomendación que lo justifican (expresión sobre el texto de la recomendación). */
  temas: RegExp;
  /** Descripción legible de esos temas. */
  temasLegibles: string;
  /** Temáticas de Localiza Salud cuyos activos le aportan capacidad. */
  localiza: readonly string[];
  /** Objetivo con perspectiva de reducción de las desigualdades. */
  equidad: boolean;
}

const e = (code: string, temasLegibles: string, temas: RegExp, localiza: readonly string[], equidad = false): GeneralCorrespondenceEntry =>
  ({ code, temas, temasLegibles, localiza, equidad });

export const GENERAL_CORRESPONDENCE: readonly GeneralCorrespondenceEntry[] = [
  // Envejecimiento saludable
  e("ENV-L-OE1.1", "buen trato, maltrato, mujeres mayores", /maltrato|buen trato|abuso.*mayor|mujer(es)? mayor/i, ["Envejecimiento activo", "Personas cuidadoras"], true),
  e("ENV-L-OE2.1", "soledad no deseada, personas mayores que viven solas", /soledad|viven sol|aislamiento/i, ["Envejecimiento activo", "Participación y acción comunitaria", "Cultura y ocio"]),
  e("ENV-L-OE3.1", "autonomía, autocuidado, ejercicio en mayores, fragilidad, caídas", /autonom|autocuidado|ejercicio|actividad f[ií]sica|fragilidad|ca[ií]das|dependencia/i, ["Envejecimiento activo", "Actividad física"]),
  e("ENV-L-OE4.1", "voluntariado, participación de mayores, cuidados", /voluntari|participaci[oó]n de (las )?personas mayores|cuidad/i, ["Envejecimiento activo", "Participación y acción comunitaria", "Personas cuidadoras"]),
  // Prevención y abordaje de las adicciones
  e("ADI-L-OE1.1", "coordinación local de la prevención, tabaco, alcohol, drogas, juego, pantallas", /tabaco|alcohol|drogas|cannabis|adicci|juego|apuestas|pantallas|coordinaci[oó]n/i, ["Escuela de salud/formación"]),
  e("ADI-L-OE2.1", "detección temprana en adolescentes y jóvenes", /detecci[oó]n|cribado|adolescen|j[oó]venes/i, ["Escuela de salud/formación"]),
  e("ADI-L-OE3.1", "familias, centros educativos, pertenencia", /familia|escuela|centros? (educativ|escolar)|institut/i, ["Escuela de salud/formación", "Participación y acción comunitaria"]),
  // Bienestar emocional y salud mental
  e("BEM-OE1.1", "bienestar emocional, calidad de vida, malestar", /bienestar|calidad de vida|malestar|ansiedad|depresi/i, ["Bienestar emocional"]),
  e("BEM-L-OE2.1", "vida comunitaria, encuentro, participación accesible", /comunidad|comunitari|encuentro|participaci[oó]n|relaciones|soledad/i, ["Participación y acción comunitaria", "Cultura y ocio", "Bienestar emocional"], true),
  e("BEM-OE2.2", "redes de apoyo mutuo, convivencia, soledad", /apoyo mutuo|redes|convivencia|soledad|relaciones|vecin/i, ["Participación y acción comunitaria", "Bienestar emocional"], true),
  e("BEM-L-OE2.3", "detección de la soledad a lo largo del ciclo vital", /soledad|aislamiento|detecci[oó]n/i, ["Bienestar emocional", "Envejecimiento activo"]),
  e("BEM-L-OE3.1", "prevención en centros escolares", /escuela|centros? (educativ|escolar)|alumnado|infancia|adolescen/i, ["Escuela de salud/formación", "Bienestar emocional"]),
  e("BEM-L-OE3.2", "formación del profesorado en bienestar emocional", /profesorado|docentes|centros? (educativ|escolar)/i, ["Escuela de salud/formación"]),
  e("BEM-OE3.3", "pantallas, tiempo con familia y amistades", /pantallas|m[oó]vil|aparatos electr[oó]nicos|redes sociales|tic\b/i, ["Bienestar emocional"]),
  e("BEM-L-OE3.4", "mal uso de las TIC, conductas adictivas en infancia y adolescencia", /pantallas|tic\b|redes sociales|apuestas|juego|adicci|adolescen/i, ["Escuela de salud/formación"]),
  e("BEM-L-OE4.1", "mapa de activos para la salud", /activos|mapa/i, ["Participación y acción comunitaria"]),
  e("BEM-L-OE4.2", "recomendación de activos desde atención primaria", /activos|recomendaci[oó]n de activos|prescripci[oó]n social|atenci[oó]n primaria/i, ["Participación y acción comunitaria"]),
  e("BEM-L-OE5.1", "coordinación de atención primaria, salud mental y adicciones", /coordinaci[oó]n|atenci[oó]n primaria|salud mental|continuidad/i, []),
  e("BEM-L-OE6.1", "conducta suicida, estigma, alfabetización", /suicid|estigma/i, ["Prevención del suicidio"]),
  e("BEM-L-OE6.2", "poblaciones vulnerables y riesgo de suicidio", /suicid|vulnerab|riesgo/i, ["Prevención del suicidio", "Personas en riesgo de exclusión"], true),
  e("BEM-L-OE6.3", "coordinación en la prevención del suicidio", /suicid/i, ["Prevención del suicidio"]),
  e("BEM-L-OE7.1", "estigma y discriminación en salud mental y adicciones", /estigma|discriminaci|inclusi[oó]n/i, ["Personas en riesgo de exclusión", "Bienestar emocional"], true),
  e("BEM-L-OE7.2", "apoyo mutuo entre personas usuarias, recuperación", /apoyo mutuo|recuperaci[oó]n|personas usuarias|experiencia propia/i, ["Bienestar emocional", "Participación y acción comunitaria"]),
  // Hábitos saludables
  e("HAB-OE1.1", "alimentos frescos, mercados y comercio local", /alimenta|dieta|fruta|verdura|mercado|comercio/i, ["Alimentación saludable"]),
  e("HAB-OE1.2", "entorno promotor de la alimentación saludable, cardiometabólico, cardiovascular", /alimenta|dieta|obesidad|sobrepeso|cardiometab|cardiovascular|lactancia/i, ["Alimentación saludable", "Enfermedades crónicas"]),
  e("HAB-OE2.1", "actividad física en instalaciones y espacios públicos al aire libre, cardiovascular", /actividad f[ií]sica|ejercicio|sedentari|deporte|paseo|espacios? (p[uú]blicos|verdes)|aire libre|cardiometab|cardiovascular/i, ["Actividad física", "Naturaleza"]),
  e("HAB-OE2.2", "oferta deportiva atractiva para las mujeres", /actividad f[ií]sica|deporte|mujeres|ni[ñn]as|g[eé]nero/i, ["Actividad física"], true),
  e("HAB-OE3.1", "descanso, sueño, bienestar emocional", /sue[ñn]o|descanso|dormir/i, ["Bienestar emocional"]),
  e("HAB-OE3.2", "abordaje psicosocial del sueño en centros sanitarios", /sue[ñn]o|insomnio|psicosocial/i, []),
  // Equidad y reducción de las desigualdades en salud
  e("EQ-OE1.1", "diagnóstico comunitario, grupos en situación de vulnerabilidad", /desigual|equidad|vulnerab|exclusi|zonas|barrios|secci[oó]n censal|diagn[oó]stico/i, ["Personas en riesgo de exclusión", "Participación y acción comunitaria"], true),
  e("EQ-OE2.1", "determinantes sociales en la historia clínica", /determinantes|renta|nivel (educativo|de estudios)|empleo|vivienda|origen/i, ["Personas en riesgo de exclusión"], true),
  e("EQ-OE3.1", "educación para la salud grupal con enfoque de determinantes", /determinantes|grupal|educaci[oó]n para la salud|renta|mujeres|g[eé]nero/i, ["Personas en riesgo de exclusión", "Escuela de salud/formación"], true),
];

export type GeneralCorrespondenceValidation = { person: string; date: string; catalogFingerprint: string } | null;
/** Validada por el responsable el 12/12/2026, sobre el catálogo vigente ese día. */
export const GENERAL_CORRESPONDENCE_VALIDATION: GeneralCorrespondenceValidation = { person: "Blas Ramón Hermoso Rico", date: "2026-12-12", catalogFingerprint: "6630b720" };

/** Huella del catálogo: líneas, versiones, objetivos y su redacción. */
export function catalogFingerprint(lines: readonly MunicipalChoiceLine[]): string {
  const text = lines.map(l => `${l.moduleId}|${l.title}|${l.generals.map(g => `${g.code}:${g.specifics.map(s => `${s.code}=${s.label}`).join(";")}`).join("/")}`).join("\n");
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h * 33) ^ text.charCodeAt(i)) >>> 0;
  return h.toString(16).padStart(8, "0");
}

export interface GeneralCorrespondenceStatus {
  state: "propuesta" | "validada" | "catalogo-cambiado";
  validatedBy?: string;
  validatedAt?: string;
  /** Objetivos del catálogo que la tabla no recoge. */
  missing: string[];
  /** Objetivos de la tabla que ya no están en el catálogo. */
  removed: string[];
}

export function generalCorrespondenceStatus(lines: readonly MunicipalChoiceLine[], validation: GeneralCorrespondenceValidation = GENERAL_CORRESPONDENCE_VALIDATION): GeneralCorrespondenceStatus {
  const codes = new Set(lines.flatMap(l => l.generals.flatMap(g => g.specifics.map(s => s.code))));
  const declared = new Set(GENERAL_CORRESPONDENCE.map(x => x.code));
  const missing = [...codes].filter(c => !declared.has(c));
  const removed = [...declared].filter(c => !codes.has(c));
  const v = validation;
  if (!v) return { state: "propuesta", missing, removed };
  const changed = v.catalogFingerprint !== catalogFingerprint(lines) || missing.length > 0 || removed.length > 0;
  return { state: changed ? "catalogo-cambiado" : "validada", validatedBy: v.person, validatedAt: v.date, missing, removed };
}

export const generalEntry = (code: string) => GENERAL_CORRESPONDENCE.find(x => x.code === code);
