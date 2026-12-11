/**
 * Retirada reversible de validaciones (decisión del responsable, 11/12/2026).
 *
 * Validar el Perfil, registrar la decisión del Grupo Motor o validar una versión
 * del Plan de Acción son actos humanos que se pueden retirar y volver a poner.
 * Retirar no borra: el registro retirado se conserva aquí, con quién lo retiró y
 * cuándo, y puede restaurarse tal como estaba. Así se pueden simular aprobaciones
 * y deshacerlas sin perder nada.
 */
import type { DeliberativePrioritySelection } from "../deliberative-prioritisation";
import type { PlanDocument } from "../action-plan-catalog/PlanDocument";

interface WithdrawalBase {
  id: string;
  withdrawnBy: string;
  withdrawnAt: string;
  /** Si se volvió a poner, quién y cuándo. Un registro restaurado no se vuelve a restaurar. */
  restoredBy?: string;
  restoredAt?: string;
}

export type ValidationWithdrawal =
  | (WithdrawalBase & { kind: "priority-selection"; selection: DeliberativePrioritySelection })
  | (WithdrawalBase & { kind: "action-plan"; plan: PlanDocument });

/** Paso del historial de validación de una revisión del Perfil. */
export interface ProfileValidationEvent {
  action: "validated" | "withdrawn";
  by: string;
  at: string;
}
