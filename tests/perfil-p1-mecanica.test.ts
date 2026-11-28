import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { profilePeriodLabel } from "../src/application/health-profile/profilePeriodLabel";

describe("Perfil · mecánica (P1, 28/11/2026)", () => {
  it("la cabecera no repite la revisión y la fecha que ya están en el título", () => {
    const title = "Perfil de Salud Local de Atarfe · revisión 0.10.0 · 24/11/2026";
    expect(profilePeriodLabel(title, "Revisión 0.10.0 · 24/11/2026; población 2025, condiciones de vida 2024"))
      .toBe("población 2025, condiciones de vida 2024");
    // Si no coincide con el título, se conserva literal.
    expect(profilePeriodLabel(title, "Revisión 0.9.0 · 20/11/2026; población 2025")).toBe("Revisión 0.9.0 · 20/11/2026; población 2025");
    expect(profilePeriodLabel(title, "2024–2025")).toBe("2024–2025");
    expect(profilePeriodLabel(title, undefined)).toBe("");
  });

  it("una sola acción para crear una revisión y sin botones que lleven al mismo sitio", () => {
    const source = readFileSync("src/ui/components/ExternalProfileDashboard.tsx", "utf8");
    expect(source).not.toContain("Editar una nueva revisión");
    expect(source).toContain("{tab!=='versions'&&<button type=\"button\" disabled={busy} onClick={()=>setTab('versions')}>Gestionar archivos y versiones</button>}");
  });

  it("el panel de datos no repite la descarga del PDF original", () => {
    const source = readFileSync("src/ui/components/ExternalProfileDashboard.tsx", "utf8");
    expect(source).not.toMatch(/<ProfileResultsDashboard[^>]*pdfUrl=/);
  });
});
