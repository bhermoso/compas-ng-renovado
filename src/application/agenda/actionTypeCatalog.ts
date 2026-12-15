import type { ActuationTemplate } from "../../domain/agenda/ActuationTemplate";
import { AGENDA_SETTINGS, AGENDA_SETTING_LABEL, type AgendaSetting } from "../../domain/agenda/AgendaActuation";
import { ACTION_TYPE_AREAS, ACTION_TYPE_AREA_LIST } from "../../domain/agenda/actionTypeAreas";
import { epvsaTemplates } from "./actuationTemplates";
import { strategicTemplates } from "./strategicActionTemplates";

/**
 * Catálogo de acciones-tipo por entorno y, dentro de cada entorno, por área temática (15/12/2026).
 * Reúne las acciones de la EPVSA, las de los demás instrumentos y los recursos sanitarios que se
 * ofrecen al municipio. El marco de cada acción sigue en su ficha y en su fuente.
 */
export interface CatalogArea { id: string; label: string; templates: ActuationTemplate[] }
export interface CatalogEnvironment { setting: AgendaSetting; label: string; count: number; areas: CatalogArea[] }

/** Los recursos sanitarios de orientación comunitaria (GRAFA, GRUSE) se refieren al bienestar emocional. */
const RESOURCE_AREA = "bienestar-emocional";
const norm = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function areaOf(template: ActuationTemplate): string {
  if (template.origin === "recurso-sanitario") return RESOURCE_AREA;
  return ACTION_TYPE_AREAS[template.id] ?? "otros";
}

export function catalogByEnvironment(extra: readonly ActuationTemplate[] = [], query = ""): CatalogEnvironment[] {
  const q = norm(query.trim());
  const all = [...epvsaTemplates(), ...strategicTemplates(), ...extra]
    .filter((t) => !q || norm([t.name, t.code, t.program, t.description, t.sourceLabel].filter(Boolean).join(" ")).includes(q));
  return AGENDA_SETTINGS.map((setting) => {
    const inSetting = all.filter((t) => t.suggestedSetting === setting);
    return {
      setting,
      label: AGENDA_SETTING_LABEL[setting],
      count: inSetting.length,
      areas: ACTION_TYPE_AREA_LIST
        .map((a) => ({ id: a.id, label: a.label, templates: inSetting.filter((t) => areaOf(t) === a.id) }))
        .filter((a) => a.templates.length > 0),
    };
  });
}
