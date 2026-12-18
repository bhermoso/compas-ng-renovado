import { createContext } from "react";

/**
 * Objetos a los que lleva una mención (CONTRACT-INTERNAL-LINKS §2).
 * Un único registro: las pantallas no construyen destinos por su cuenta.
 */
export type ObjectTarget =
  | { kind: "health-report" }
  | { kind: "document"; id: string }
  | { kind: "profile" }
  | { kind: "profile-piece"; id: string } // C3, R1…
  | { kind: "action-plan" }
  | { kind: "priority-decision" }
  | { kind: "local-health-plan" }
  | { kind: "process" }
  | { kind: "agenda" }
  | { kind: "evaluation" };

export const ObjectLinkContext = createContext<((target: ObjectTarget) => void) | null>(null);

/** Identificadores de conclusiones y recomendaciones del Perfil dentro de un texto: C1, R12… */
export const PROFILE_PIECE = /\b([CR]\d{1,2})\b/g;
