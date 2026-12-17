import { describe, expect, it } from "vitest";
import { pendingZagraConfirmedMilestones, ZAGRA_CONFIRMED_MILESTONES } from "../src/application/process/zagraConfirmedMilestones";
import type { ProcessMilestone } from "../src/domain/process/ProcessMilestone";

describe("Hitos confirmados de Zagra", () => {
  it("conserva las tres decisiones y sus fechas, sin inventar el acta ni extenderlas a otros municipios", () => {
    expect(pendingZagraConfirmedMilestones("zagra", []).map(m => [m.kind, m.date])).toEqual([
      ["priorizacion", "2026-10-28"], ["perfil", "2026-12-17"], ["plan", "2026-12-17"],
    ]);
    expect(pendingZagraConfirmedMilestones("loja", [])).toEqual([]);
    expect(ZAGRA_CONFIRMED_MILESTONES[1].note).toContain("0.11.0");
    expect(ZAGRA_CONFIRMED_MILESTONES[2].note).toContain("No se realizará Zagra elige");
  });
  it("no duplica acuerdos ya incorporados; distingue una mera presentación", () => {
    const recorded: ProcessMilestone[] = [{...ZAGRA_CONFIRMED_MILESTONES[0], createdAt: "2026-12-17T00:00:00Z"},
      {id:"old", kind:"perfil", date:"2026-12-17", title:"Aprobación del Perfil", createdAt:"x"},
      {id:"meeting", kind:"plan", date:"2026-12-17", title:"Presentación del Plan", createdAt:"x"}];
    expect(pendingZagraConfirmedMilestones("zagra", recorded).map(m => m.kind)).toEqual(["plan"]);
  });
});
