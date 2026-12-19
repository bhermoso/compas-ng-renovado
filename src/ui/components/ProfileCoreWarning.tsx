import type { ExternalHealthProfile } from "../../domain/health-profile/ExternalHealthProfile";
import {
  PROFILE_CORE, PROFILE_CORE_DOMAIN_LABELS, PROFILE_CORE_VERSION,
  keepCoreIndicatorWithoutConclusion, profileCoreGaps, undoCoreIndicatorNote,
} from "../../application/health-profile/profileCore";
import "./ProfileCoreWarning.css";

interface Props {
  profile: ExternalHealthProfile;
  busy: boolean;
  authorName: string;
  /** Guarda la revisión cambiada; devuelve si se guardó. */
  onChange: (next: ExternalHealthProfile, message: string) => void;
  onError: (message: string) => void;
  /** Abre el Actualizador de perfiles, si el expediente lo ofrece. */
  onOpenUpdater?: () => void;
}

const date = (at: string) => new Date(at).toLocaleDateString("es-ES");

/**
 * Aviso de datos del núcleo sin conclusión (Art. 17 quater; custodia §8.6).
 * No impide validar.
 */
export function ProfileCoreWarning({ profile, busy, authorName, onChange, onError, onOpenUpdater }: Props) {
  const gaps = profileCoreGaps(profile);
  if (!gaps.length) return null;
  const open = gaps.filter(g => !g.kept);
  const kept = gaps.filter(g => g.kept);
  const act = (fn: () => ExternalHealthProfile, message: string) => {
    if (!authorName.trim()) { onError("Identifícate para registrar el cambio."); return; }
    try { onChange(fn(), message); } catch (e) { onError(e instanceof Error ? e.message : String(e)); }
  };
  const now = () => new Date().toISOString();
  return (
    <section className="ep-core-warning" role="note" aria-label="Datos del núcleo sin conclusión">
      <h3>Datos del núcleo sin conclusión</h3>
      <p>
        {open.length
          ? `Esta revisión recoge ${open.length === 1 ? "un indicador" : `${open.length} indicadores`} del núcleo del Perfil sin vincularlo a ninguna conclusión.`
          : "El equipo técnico ha dejado constancia de que conserva sin conclusión todos los datos del núcleo que esta revisión no vincula."}
        {" "}El núcleo son {PROFILE_CORE.length} indicadores comunes a todos los municipios (Art. 17 quater). El aviso no impide validar.
      </p>
      {open.length > 0 && <p>
        Para llevar un dato a una conclusión, se prepara con el equipo redactor una revisión nueva con el Actualizador de perfiles.
        Si el equipo técnico lo conserva sin conclusión, puede dejar constancia aquí; queda registrada con su nombre y la fecha, y se puede retirar.
        {onOpenUpdater && <> <button type="button" className="accion accion--consulta" disabled={busy} onClick={onOpenUpdater}>Abrir el Actualizador</button></>}
      </p>}
      {open.length > 0 && <ul className="ep-core-warning__list">
        {open.map(g => <li key={g.indicator.id}>
          <div>
            <strong>{g.indicator.title}</strong> <span>{PROFILE_CORE_DOMAIN_LABELS[g.indicator.domain]}</span>
            <small>{g.results.map(r => `${r.value} ${r.unit}`.trim() + (r.period ? ` (${r.period})` : "")).join(" · ")}</small>
          </div>
          <button type="button" className="accion accion--decision" disabled={busy}
            onClick={() => act(() => keepCoreIndicatorWithoutConclusion(profile, g.indicator.id, authorName, now()),
              `Constancia registrada: «${g.indicator.title}» se conserva sin conclusión.`)}>
            Conservar sin conclusión
          </button>
        </li>)}
      </ul>}
      {kept.length > 0 && <details className="ep-core-warning__kept">
        <summary>Conservados sin conclusión por el equipo técnico ({kept.length})</summary>
        <ul className="ep-core-warning__list">
          {kept.map(g => <li key={g.indicator.id}>
            <div>
              <strong>{g.indicator.title}</strong>
              <small>Constancia de {g.kept!.by} · {date(g.kept!.at)}</small>
            </div>
            <button type="button" className="accion accion--borrado" disabled={busy}
              onClick={() => act(() => undoCoreIndicatorNote(profile, g.indicator.id, authorName, now()),
                `Constancia retirada: «${g.indicator.title}».`)}>
              Retirar la constancia
            </button>
          </li>)}
        </ul>
      </details>}
      <p className="ep-core-warning__version">Núcleo {PROFILE_CORE_VERSION}.</p>
    </section>
  );
}
