import { describe, expect, it } from "vitest";
import { parseProfileStructure } from "../src/application/health-profile/profileStructure";
import { profileStructureIssues } from "../src/application/health-profile/profileMonitor";

const pages = ["Contexto y población", "Ejes de desigualdad", "Condiciones de vida", "Servicios"].map(t => `${t}\n\nDatos de la estadística territorial de ensayo.`).join("\n\n");
const body = (titles: string[]) => titles.map((t, i) => `${i + 1}. ${t}\n\nTexto del apartado ${i + 1}, con contenido.`).join("\n\n");
const issues = (text: string) => profileStructureIssues(parseProfileStructure(text));

describe("Estructura del Perfil por rótulos (15/12/2026)", () => {
  it("admite el cuerpo sin «Convergencias y divergencias» (Fuente Vaqueros)", () => {
    expect(issues(`${pages}\n\n${body(["Punto de partida", "Conclusiones", "Lo que no sabemos", "Recomendaciones del Perfil", "Paso al Plan de Acción", "Autoría y validación"])}`)).toEqual([]);
  });
  it("no exige en el texto la portada ni «Salud y bienestar», que se componen con los resultados (Padul)", () => {
    expect(issues(`${pages}\n\n${body(["Punto de partida", "Conclusiones", "Convergencias y divergencias", "Lo que no sabemos", "Recomendaciones del Perfil", "Paso al Plan de Acción", "Autoría y validación"])}`)).toEqual([]);
  });
  it("nombra lo que falta (Prueba)", () => {
    const out = issues(`${pages}\n\n${body(["Punto de partida", "Conclusiones", "Recomendaciones", "Limitaciones", "Autoría"])}`);
    expect(out).toEqual(["Faltan los apartados «Lo que no sabemos», «Paso al Plan de Acción» del cuerpo."]);
    expect(issues(body(["Punto de partida"]))[0]).toContain("«Servicios»");
  });
});
