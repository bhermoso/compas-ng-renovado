import { campaignsForTheme, IMPLEMENTATION_CAMPAIGNS, type ImplementationCampaign } from "../../domain/implementation-resources/campaigns";
import "./ImplementationResources.css";

const formatDate = (date: string) => date.split("-").reverse().join("/");

function Campaign({ campaign }: { campaign: ImplementationCampaign }) {
  return <article className="implementation-resources__campaign">
    <p className="implementation-resources__source">{formatDate(campaign.publishedOn)} · {campaign.publisher}</p>
    <h4>{campaign.title}</h4>
    <a className="implementation-resources__link" href={campaign.articleUrl ?? campaign.portalUrl} target="_blank" rel="noopener noreferrer">
      {campaign.articleUrl ? "Consultar noticia original" : "Consultar novedades en Mi Guía de Salud"}
    </a>
    <p className="implementation-resources__location">{campaign.portal}</p>
    <ul className="implementation-resources__materials">
      {campaign.materials.map(material => <li key={material.id}>
        <div><strong>{material.title}</strong><small>{material.audience}</small></div>
        {material.url ? <a href={material.url} target="_blank" rel="noopener noreferrer">Abrir original · PNG</a> : <span className="implementation-resources__pending">{material.fileName} · enlace directo pendiente</span>}
      </li>)}
    </ul>
    {campaign.relatedPrograms?.length ? <p className="implementation-resources__location">Programa relacionado: {campaign.relatedPrograms.map(program => <a key={program.url} href={program.url} target="_blank" rel="noopener noreferrer">{program.title}</a>)}</p> : null}
    <p className="panel-note">{campaign.evidenceNote}</p>
  </article>;
}

/** Misma ficha temática en el Plan y en Implantación. No escribe en el expediente. */
export function ImplementationResources({ theme, open = false }: { theme?: string; open?: boolean }) {
  const campaigns = theme ? campaignsForTheme(theme) : IMPLEMENTATION_CAMPAIGNS;
  if (!campaigns.length) return null;
  const count = campaigns.reduce((n, c) => n + c.materials.length, 0);
  return <details className="implementation-resources" open={open || undefined}>
    <summary><strong>Recursos para la implantación{theme ? ` · ${theme}` : ""}</strong><span>{campaigns.length} {campaigns.length === 1 ? "noticia" : "noticias"} · {count} materiales</span></summary>
    <div className="implementation-resources__body">
      <p className="panel-note">Materiales de apoyo para diseñar actuaciones. No modifican objetivos, indicadores ni acuerdos y no crean actuaciones automáticamente.</p>
      {campaigns.map(campaign => <Campaign key={campaign.id} campaign={campaign}/>)}
    </div>
  </details>;
}
