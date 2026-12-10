import type { ReactNode } from "react";
import { InstitutionalLogoBand } from "./InstitutionalLogoBand";
import { COVER_LOGO_IDS } from "../../domain/branding/logoRegistry";
import { PLANNING_CYCLE_PLAN, PLANNING_CYCLE_STEPS, type PlanningCycleTarget } from "./planningCycleSteps";
import "./HomePortada.css";

/**
 * Portada de COMPÁS en una sola pantalla.
 *
 * Todo el contenido de la portada (identidad, logos, finalidad, ciclo de
 * planificación desplegado y nota sobre las decisiones) cabe en el alto de la ventana sin desplazamiento,
 * desde 1280 × 720. Las fases explican el proceso sin duplicar la navegación principal; el estado
 * del expediente se consulta en el resumen desplegable de la cabecera.
 */

type HomeTarget = PlanningCycleTarget;

interface HomePortadaProps {
  onNavigate: (view: HomeTarget) => void;
  municipality: { name: string; province?: string; ineCode?: string };
  onChangeMunicipality: () => void;
}
const COVER_LOGOS = COVER_LOGO_IDS;

export function CompasCover({ title, context, subtitle, side, titleId = "workspace-cover-title", level = 2 }: {
  title?: string;
  context?: string;
  subtitle?: ReactNode;
  side?: ReactNode;
  /** Para una portada dentro de un espacio que ya tiene la suya. */
  titleId?: string;
  level?: 2 | 3;
}) {
  const Title = level === 3 ? "h3" : "h2";
  return (
    <header className="hp-cover">
      <div className="hp-cover__context">
        <p className="hp-cover__chain">Marco estratégico · Estrategia de Promoción de una Vida Saludable en Andalucía</p>
        {context && <p className="hp-cover__chain">{context}</p>}
      </div>
      <div className="hp-cover__brand">
        {title
          ? <Title id={titleId} className="hp-cover__section-title">{title}</Title>
          : <h1 className="home-cover__wordmark hp-cover__wordmark">COMPÁS</h1>}
        <hr className="home-cover__rule hp-cover__rule" />
        {subtitle && <p className={title ? "hp-cover__territory" : "hp-cover__subtitle"}>{subtitle}</p>}
      </div>
      <div className="hp-cover__side">
        <InstitutionalLogoBand variant="cover" ids={COVER_LOGOS} />
        {side}
      </div>
    </header>
  );
}

export function WorkspaceDisclosure({ title, children, open }: { title: string; children: ReactNode; open?: boolean }) {
  return (
    <details className="workspace-disclosure" open={open}>
      <summary><strong>{title}</strong></summary>
      <div className="workspace-disclosure__body">{children}</div>
    </details>
  );
}

export function HomePortada(_props: HomePortadaProps) {
  return (
    <div className="hp" aria-label="Portada de COMPÁS">
      <CompasCover
        subtitle="Herramienta en desarrollo para la planificación local en salud"
        side={<p className="hp-cover__mission">Prototipo para elaborar Planes Locales de Salud municipales con la metodología RELAS y la experiencia de COMPÁS. No está desplegado oficialmente.</p>}
      />

      <details className="hp-cycle workspace-disclosure" open>
        <summary><strong>El ciclo de planificación local en salud</strong></summary>
        <ol className="hp-cycle__phases">
          {PLANNING_CYCLE_STEPS.map((p, i) => (
            <li key={p.n} className={`hp-phase hp-phase--${i + 1}`}>
              <div className="hp-phase__btn">
                <span className="hp-phase__head">
                  <span className="hp-phase__n">{p.n}</span>
                  <span className="hp-phase__verb">{p.verb}</span>
                </span>
                <span className="hp-phase__desc">{p.desc}</span>
              </div>
            </li>
          ))}
        </ol>
        <div className="hp-cycle__plan">
          <div className="hp-cycle__plan-btn">
            <strong>{PLANNING_CYCLE_PLAN.title}</strong>
            <span>{PLANNING_CYCLE_PLAN.desc}</span>
          </div>
        </div>
      </details>

      <p className="hp-note">
        Las decisiones corresponden al equipo técnico, a la ciudadanía y a la autoridad competente;
        COMPÁS organiza la información y apoya el proceso.
      </p>
    </div>
  );
}
