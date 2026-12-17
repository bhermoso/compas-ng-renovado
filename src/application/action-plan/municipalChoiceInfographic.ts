/**
 * Presentación del Perfil para la encuesta «<Municipio> elige» en REDCap
 * (CONTRACT-ACTION-PLAN-CATALOG §15).
 *
 * REDCap muestra la etiqueta de un campo descriptivo como HTML. Por eso se usa
 * HTML con estilos en línea y solo etiquetas comunes (div, span, p, table, img,
 * ol, li, strong). Las cajas son `inline-block`: en pantallas estrechas pasan a
 * una columna. El texto del Perfil se reproduce literalmente y se escapa.
 */
import { recommendationParts } from "../health-profile/profileStructure";
import { COVER_LOGO_IDS, getPublishableLogos } from "../../domain/branding/logoRegistry";
import type { MunicipalChoiceProfile } from "./municipalChoice";

/** Dirección pública de los logos: la web publicada de COMPÁS. */
export const PUBLIC_BRANDING_URL = "https://bhermoso.github.io/compas-ng-renovado/branding/";

const C = {
  blue: "#0074c8",
  deep: "#1e3a5f",
  ink: "#1e293b",
  muted: "#526070",
  faint: "#64748b",
  line: "#e2e8f0",
  page: "#f8fafc",
  gradient: "linear-gradient(90deg,#0074c8 0%,#00acd9 20%,#94d40b 40%,#ffb61b 60%,#ff6600 80%,#dc143c 100%)",
  font: "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif",
};


function esc(text: string): string {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

const eyebrow = (text: string) =>
  `<div style="margin:28px 0 12px;font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:${C.muted}">${esc(text)}</div>`;

/** Rejilla que pasa a una columna en pantallas estrechas. */
const grid = (items: string[]) => `<div style="display:flex;flex-wrap:wrap;gap:14px 24px">${items.join("")}</div>`;
const box = (minWidth: number, inner: string, extra = "") =>
  `<div style="flex:1 1 ${minWidth}px;min-width:0;box-sizing:border-box;${extra}">${inner}</div>`;

function idList(items: readonly { id: string; text: string; tag?: string }[]): string {
  return items.map(item =>
    `<div style="padding:10px 0;border-top:1px solid ${C.line};line-height:1.5">` +
    `<span style="display:inline-block;min-width:38px;font-family:ui-monospace,Menlo,monospace;font-size:12px;color:${C.blue}">${esc(item.id)}</span>` +
    (item.tag ? `<span style="display:inline-block;margin-right:8px;padding:0 8px;border-radius:999px;background:${C.page};color:${C.blue};font-size:12px;font-weight:700">${esc(item.tag)}</span>` : "") +
    `<span style="color:${C.ink}">${esc(item.text)}</span></div>`).join("");
}

/**
 * HTML de la presentación. `logoBaseUrl` permite verla dentro de COMPÁS con
 * los logos locales; en el diccionario se usa la dirección pública.
 */
export function municipalChoiceInfographicHtml(municipalityName: string, profile: MunicipalChoiceProfile | undefined, logoBaseUrl = PUBLIC_BRANDING_URL): string {
  const publishable = new Map(getPublishableLogos().map(logo => [logo.id, logo]));
  const logos = COVER_LOGO_IDS.flatMap(id => publishable.get(id) ?? []);
  const parts: string[] = [];
  parts.push(`<div style="height:4px;background:${C.gradient};margin:0 0 22px"></div>`);
  parts.push(`<div style="font-size:12px;letter-spacing:.04em;color:${C.muted}">Plan de Acción · consulta ciudadana</div>`);
  parts.push(`<div style="margin:6px 0 4px;font-size:34px;line-height:1.1;font-weight:700;letter-spacing:-.02em;color:${C.deep}">${esc(municipalityName)} elige</div>`);
  parts.push(`<div style="width:180px;height:3px;background:${C.gradient};margin:10px 0 12px"></div>`);
  parts.push(`<div style="font-size:15px;line-height:1.5;color:${C.muted};max-width:62ch">Estos son los principales resultados del Perfil de Salud Local. Con ellos te preguntamos qué líneas y objetivos debe trabajar el Plan de Acción.</div>`);
  if (logos.length) {
    parts.push(`<div aria-label="Logotipos institucionales y de programas" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:12px 18px;margin:18px 0 4px">${logos.map(logo =>
      `<img src="${esc(logoBaseUrl + logo.file)}" alt="${esc(logo.label)}" style="height:${logo.coverHeight}px;width:auto;max-width:100%;flex:0 0 auto;object-fit:contain;vertical-align:middle">`).join("")}</div>`);
  }
  if (!profile) {
    parts.push(`<p style="margin:20px 0 0;color:${C.muted}">El Perfil de Salud Local no está disponible.</p>`);
  } else {
    parts.push(`<div style="margin-top:14px;font-size:13px;color:${C.faint}">${esc(profile.title)}${profile.period ? ` · ${esc(profile.period)}` : ""}</div>`);
    if (profile.figures.length) {
      parts.push(eyebrow("Cifras clave"));
      parts.push(grid(profile.figures.map(figure => box(180,
        `<div style="font-size:30px;font-weight:700;line-height:1.1;color:${C.blue};letter-spacing:-.02em">${esc(figure.value)}${figure.unit ? `<span style="font-size:15px;font-weight:600"> ${esc(figure.unit)}</span>` : ""}</div>` +
        `<div style="margin-top:6px;font-size:14px;font-weight:600;line-height:1.4;color:${C.ink}">${esc(figure.sentence)}</div>` +
        (figure.citation ? `<div style="margin-top:4px;font-size:12px;color:${C.faint}">${esc(figure.citation)}</div>` : ""),
        `border-top:3px solid ${C.blue};padding-top:12px`))));
    }
    if (profile.overallReading.length) {
      parts.push(eyebrow("Lectura de conjunto"));
      parts.push(`<div style="background:#fff;border:1px solid ${C.line};border-left:3px solid ${C.blue};padding:16px 20px">${profile.overallReading.map(p =>
        `<p style="margin:0 0 8px;font-size:15px;line-height:1.65;color:${C.ink}">${esc(p)}</p>`).join("")}</div>`);
    }
    if (profile.conclusions.length) {
      parts.push(eyebrow("Conclusiones"));
      parts.push(idList(profile.conclusions));
    }
    if (profile.recommendations.length) {
      parts.push(eyebrow("Recomendaciones"));
      // Misma disposición que las conclusiones; el tipo, como etiqueta.
      parts.push(idList(profile.recommendations.map(r => ({ id: r.id, text: recommendationParts(r).title ?? r.text, ...(r.type ? { tag: r.type } : {}) }))));
    }
    parts.push(`<div style="margin-top:18px;font-size:12px;color:${C.faint}">Texto literal del Perfil de Salud Local${profile.validated ? " validado por el equipo técnico" : ""}; de cada recomendación se muestra su título.</div>`);
  }
  return `<div style="font-family:${C.font};color:${C.ink};background:${C.page};padding:24px;max-width:960px;text-align:left">${parts.join("")}</div>`;
}

/*
 * Piezas del cuestionario en REDCap. Las etiquetas y los campos descriptivos
 * admiten HTML con estilos en línea; las opciones se dejan en texto plano para
 * que las exportaciones con etiquetas sigan siendo legibles.
 */

/** Pregunta destacada, con una línea de ayuda opcional. */
export function surveyQuestionHtml(question: string, help?: string): string {
  return `<div style="font-family:${C.font};font-size:17px;font-weight:600;line-height:1.4;color:${C.ink}">${esc(question)}</div>` +
    (help ? `<div style="font-family:${C.font};margin-top:4px;font-size:14px;font-weight:400;line-height:1.5;color:${C.muted}">${esc(help)}</div>` : "");
}

/** Tarjeta de línea: posición, nombre, objetivo estratégico y su fuente. */
export function surveyLineCardHtml(position: number, total: number, title: string, strategicObjective: string, source?: string): string {
  return `<div style="font-family:${C.font};background:#fff;border:1px solid ${C.line};border-left:4px solid ${C.blue};padding:14px 18px;margin:6px 0">` +
    `<div style="font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:${C.muted}">Línea ${position}${total > 1 ? ` de ${total}` : ""} del Plan de Acción</div>` +
    `<div style="margin:4px 0 8px;font-size:21px;font-weight:700;line-height:1.25;color:${C.deep}">${esc(title)}</div>` +
    (strategicObjective ? `<div style="font-size:15px;line-height:1.55;color:${C.ink}"><strong>Objetivo estratégico.</strong> ${esc(strategicObjective)}</div>` : "") +
    (source ? `<div style="margin-top:6px;font-size:12px;color:${C.faint}">${esc(source)}</div>` : "") +
    `</div>`;
}

/** Cómo responder: va antes de la primera pregunta. */
export function surveyIntroHtml(municipalityName: string, asksLines: boolean, total = 1): string {
  const steps = [
    asksLines ? "Marca las líneas del Plan de Acción que te parezcan importantes." : total > 1 ? "Te presentamos las líneas que el Grupo Motor ha priorizado." : "Te presentamos la línea que el Grupo Motor ha priorizado.",
    "Dentro de cada línea, marca los objetivos que propones. Puedes marcar varios.",
    "Al final puedes dejar una observación. No escribas nombres ni datos personales.",
  ];
  return `<div style="font-family:${C.font};background:${C.page};border-top:3px solid ${C.blue};padding:16px 20px">` +
    `<div style="font-size:18px;font-weight:700;color:${C.deep}">Cómo responder</div>` +
    `<ol style="margin:8px 0 0;padding-left:20px;font-size:15px;line-height:1.6;color:${C.ink}">${steps.map(s => `<li>${esc(s)}</li>`).join("")}</ol>` +
    `<div style="margin-top:10px;font-size:13px;color:${C.muted}">La encuesta es anónima. Lo que respondas se suma a las demás respuestas y se presenta al Grupo Motor de ${esc(municipalityName)}.</div>` +
    `</div>`;
}

/** Cierre antes de enviar. */
export function surveyClosingHtml(municipalityName: string): string {
  return `<div style="font-family:${C.font};text-align:center;padding:18px 12px">` +
    `<div style="width:120px;height:3px;background:${C.gradient};margin:0 auto 12px"></div>` +
    `<div style="font-size:18px;font-weight:700;color:${C.deep}">Gracias por participar en ${esc(municipalityName)} elige</div>` +
    `<div style="margin-top:6px;font-size:14px;color:${C.muted}">Pulsa «Enviar» para registrar tu respuesta.</div>` +
    `</div>`;
}
