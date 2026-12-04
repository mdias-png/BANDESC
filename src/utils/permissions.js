// Controle de acesso baseado em papéis (RBAC) para ações administrativas da store.

export const STAFF_ROLES = {
  TEACHER: 'Professora',
  DIRECTOR: 'Direção de Ensino',
  CANTEEN: 'Cantina',
  COUNSELOR: 'Orientação Educacional / Psicologia',
  RECTOR: 'Reitoria',
};

/**
 * Valida se o servidor possui um dos papéis permitidos para a ação.
 * @param {{ id?: string, name?: string, role?: string } | null | undefined} staff
 * @param {string[]} allowedRoles
 * @param {string} [actionLabel]
 * @returns {{ ok: true } | { ok: false, error: string }}
 */
export function assertStaffRole(staff, allowedRoles = [], actionLabel = 'esta ação') {
  if (!staff || !staff.role) {
    return {
      ok: false,
      error: `Acesso negado: perfil institucional inválido para ${actionLabel}.`,
    };
  }

  if (!Array.isArray(allowedRoles) || !allowedRoles.includes(staff.role)) {
    const allowedText = allowedRoles.join(' ou ');
    return {
      ok: false,
      error: `Permissão insuficiente: o perfil "${staff.role}" não pode executar ${actionLabel}. Permitido apenas para: ${allowedText}.`,
    };
  }

  return { ok: true };
}
