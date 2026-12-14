import {
  campuses,
  catalog,
  classChallenges,
  competencyBadgeCatalog,
  events,
  impactRegulation,
  initialImpactIssuances,
  initiatives,
  ladderLevels,
  missions,
  sponsorshipFund,
  staff,
  students,
  tutoringSessions,
} from '../data/demo.js';
import { buildInitialRiskAlerts, DEFAULT_DIAGNOSTIC_CONFIG } from '../utils/diagnostics.js';
import { assertStaffRole } from '../utils/permissions.js';

export const STORAGE_KEY = 'banesc-laboratorio-v21';
export const LEGACY_STORAGE_KEY = 'banesc-laboratorio-v21-legacy';

export const clone = (value) => structuredClone(value);

export const createId = () =>
  globalThis.crypto?.randomUUID?.() ??
  `local-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

export function getActiveStudent(state) {
  return (
    state.students.find((student) => student.id === state.activeStudentId) ||
    state.students[0]
  );
}

export function getActiveStaff(state) {
  return state.staff.find((member) => member.id === state.activeStaffId) || state.staff[0];
}

export function getAverageRating(feedbacks = []) {
  if (!feedbacks.length) return 0;
  const total = feedbacks.reduce((sum, item) => sum + (Number(item.rating) || 0), 0);
  return total / feedbacks.length;
}

export function getEligibleAutoBadges(initiative) {
  const earned = [];
  const participantsCount = (initiative.participants || []).length;
  const feedbacks = initiative.feedbacks || [];
  const avgRating = getAverageRating(feedbacks);

  if (
    initiative.status !== 'pendente' &&
    participantsCount >= 3 &&
    feedbacks.length >= 1 &&
    avgRating >= 4
  ) {
    earned.push('Liderança Acadêmica');
  }
  if (initiative.status === 'concluida' && feedbacks.length >= 1 && avgRating >= 4) {
    earned.push('Agente de Transformação');
  }
  return earned;
}

export function addUniqueBadges(existing = [], toAdd = []) {
  const next = [...existing];
  const added = [];
  for (const badge of toAdd) {
    if (badge && !next.includes(badge)) {
      next.push(badge);
      added.push(badge);
    }
  }
  return { badges: next, added };
}

export function getFundReleasedTotal(initiativeList = []) {
  return initiativeList.reduce((sum, item) => sum + (Number(item.fundingReleased) || 0), 0);
}

export function makeAuditEntry(state, { action, targetId = null, detail = '', overrideActor = null }) {
  const staffMember = getActiveStaff(state);
  const studentMember = getActiveStudent(state);
  const actorRole = overrideActor?.role || state.activeRole;
  const actorId =
    overrideActor?.id || (actorRole === 'teacher' ? staffMember.id : studentMember.id);
  const actorName =
    overrideActor?.name || (actorRole === 'teacher' ? staffMember.name : studentMember.name);

  return {
    id: createId(),
    actorRole,
    actorId,
    actorName,
    action,
    targetId,
    detail,
    at: new Date().toISOString(),
  };
}

export function guardStaffAction(state, set, allowedRoles, actionLabel) {
  if (state.activeRole !== 'teacher') {
    const error = `Acesso negado: apenas servidores autorizados podem executar ${actionLabel}.`;
    set({
      audit: [
        makeAuditEntry(state, {
          action: 'Tentativa bloqueada por RBAC',
          targetId: actionLabel,
          detail: `${error} (perfil ativo: estudante)`,
        }),
        ...state.audit,
      ],
    });
    return { ok: false, error };
  }

  const staffMember = getActiveStaff(state);
  const check = assertStaffRole(staffMember, allowedRoles, actionLabel);
  if (!check.ok) {
    set({
      audit: [
        makeAuditEntry(state, {
          action: 'Tentativa bloqueada por RBAC',
          targetId: actionLabel,
          detail: `${check.error} (ator: ${staffMember?.name || 'desconhecido'})`,
          overrideActor: {
            role: 'teacher',
            id: staffMember?.id || 'unknown',
            name: staffMember?.name || 'Servidor',
          },
        }),
        ...state.audit,
      ],
    });
    return { ok: false, error: check.error };
  }

  return { ok: true, staffMember };
}

export function makeInitialState() {
  const initialStudents = clone(students);
  return {
    students: initialStudents,
    staff: clone(staff),
    catalog: clone(catalog),
    missions: clone(missions),
    events: clone(events),
    ladderLevels: clone(ladderLevels),
    classChallenges: clone(classChallenges),
    tutoringSessions: clone(tutoringSessions),
    competencyBadgeCatalog: clone(competencyBadgeCatalog),
    impactRegulation: clone(impactRegulation),
    sponsorshipFund: clone(sponsorshipFund),
    initiatives: clone(initiatives),
    impactIssuances: clone(initialImpactIssuances),
    campuses: clone(campuses),
    diagnosticConfig: clone(DEFAULT_DIAGNOSTIC_CONFIG),
    riskAlerts: buildInitialRiskAlerts(initialStudents, [], DEFAULT_DIAGNOSTIC_CONFIG),
    issuances: [],
    orders: [],
    reserves: [],
    missionCompletions: [],
    eventAttendance: [],
    audit: [],
    isAuthenticated: false,
    activeRole: 'student',
    activeStudentId: initialStudents[0].id,
    activeStaffId: staff[0].id,
  };
}

export function createMigratingStorage() {
  return {
    getItem: (name) => {
      try {
        const current = localStorage.getItem(name);
        if (current) return current;
        const legacy = localStorage.getItem(LEGACY_STORAGE_KEY);
        if (!legacy) return null;
        const parsed = JSON.parse(legacy);
        if (parsed && parsed.state && Object.prototype.hasOwnProperty.call(parsed.state, 'account')) {
          delete parsed.state.account;
        }
        const migrated = JSON.stringify(parsed);
        localStorage.setItem(name, migrated);
        localStorage.removeItem(LEGACY_STORAGE_KEY);
        return migrated;
      } catch {
        return null;
      }
    },
    setItem: (name, value) => {
      try {
        localStorage.setItem(name, value);
      } catch {
        // Ignora indisponibilidade de localStorage
      }
    },
    removeItem: (name) => {
      try {
        localStorage.removeItem(name);
      } catch {
        // Ignora indisponibilidade de localStorage
      }
    },
  };
}
