import { describe, expect, it } from "vitest";
import { canDeleteProfileApproval, type GroupMotorProfileApproval } from "../src/application/action-plan/municipalChoice";

const a = (id: string) => ({ id, profileId: "p", profileTitle: "Perfil · revisión 0.11.0", sessionDate: "2026-12-08", recordedBy: "B", recordedAt: "2026-12-08T00:00:00Z" }) as GroupMotorProfileApproval;

describe("Eliminar una aprobación del historial", () => {
  it("solo si no es la vigente y nada la cita", () => {
    const old = a("gma_old"), cur = a("gma_cur");
    expect(canDeleteProfileApproval(old, cur, "[]")).toBe(true);
    expect(canDeleteProfileApproval(cur, cur, "[]")).toBe(false);
    expect(canDeleteProfileApproval(old, cur, JSON.stringify([{ profileApproval: old }]))).toBe(false);
  });
});
