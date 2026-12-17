import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { IMPLEMENTATION_CAMPAIGNS, campaignsForTheme } from "../src/domain/implementation-resources/campaigns";
import { ImplementationResources } from "../src/ui/components/ImplementationResources";
import { ZagraProposalTree } from "../src/ui/components/ZagraProposalTree";
import { AgendaBoard } from "../src/ui/components/AgendaBoard";
import { formatZagraSelection, initialZagraSelection, ZAGRA_PROPOSAL_BLOCKS } from "../src/application/process/zagraMeetingPresentation";

describe("Recursos oficiales de implantación", () => {
  const campaign = IMPLEMENTATION_CAMPAIGNS[0];
  it("registra una sola noticia y sus cinco enlaces originales, no cinco actuaciones", () => {
    expect(campaign.publishedOn).toBe("2026-12-16");
    expect(campaign.articleUrl).toContain("/hoy-16-de-diciembre-se-celebra-el-dia-internacional-contra-la-soledad-no-deseada");
    expect(campaign.materials).toHaveLength(5);
    expect(new Set(campaign.materials.map(item => item.url)).size).toBe(5);
    expect(campaign.materials.every(item => item.url?.startsWith("https://www.miguiadesalud.es/sites/default/files/"))).toBe(true);
    expect(campaignsForTheme("Soledad no deseada")).toEqual([campaign]);
    expect(campaignsForTheme("Edadismo")).toEqual([]);
  });
  it("muestra la misma noticia y cada original en las vistas de recursos, propuesta de Zagra y Agenda", () => {
    const selection = initialZagraSelection();
    const views = [
      renderToStaticMarkup(<ImplementationResources theme="Soledad no deseada"/>),
      renderToStaticMarkup(<ZagraProposalTree selection={selection} onChange={()=>{}}/>),
      renderToStaticMarkup(<AgendaBoard municipalityId="zagra" municipalityName="Zagra" actuations={[]} worksheets={[]} onChange={()=>{}}/>),
    ];
    for (const html of views) {
      expect(html).toContain(campaign.articleUrl);
      expect(html).toContain("1 noticia · 5 materiales");
      expect(html).not.toContain("enlace directo pendiente");
      for (const material of campaign.materials) expect(html).toContain(material.url);
    }
    expect(ZAGRA_PROPOSAL_BLOCKS.flatMap(block=>block.objectives)).toHaveLength(8);
    expect(selection.size).toBe(8);
    const markdown = formatZagraSelection(selection);
    for(const material of campaign.materials) {
      expect(markdown).toContain(material.url);
    }
    expect(markdown).toContain("## Recursos para la implantación · Soledad no deseada");
  });
});
