import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import {
  campuses,
  classChallenges,
  competencyBadgeCatalog,
  impactRegulation,
  initialImpactIssuances,
  initiatives,
  ladderLevels,
  sponsorshipFund,
  staff,
  students,
  tutoringSessions,
} from '../data/demo.js';
import { buildInitialRiskAlerts, DEFAULT_DIAGNOSTIC_CONFIG } from '../utils/diagnostics.js';
import {
  clone,
  createMigratingStorage,
  makeInitialState,
  STORAGE_KEY,
} from './helpers.js';
import { createAuditSlice } from './slices/auditSlice.js';
import { createCatalogSlice } from './slices/catalogSlice.js';
import { createDiagnosticsSlice } from './slices/diagnosticsSlice.js';
import { createGovernanceSlice } from './slices/governanceSlice.js';
import { createInitiativesSlice } from './slices/initiativesSlice.js';
import { createSessionSlice } from './slices/sessionSlice.js';
import { createWalletSlice } from './slices/walletSlice.js';

export { STORAGE_KEY };

function migratePersistedState(persistedState, version) {
  if (!persistedState || version < 2) {
    return makeInitialState();
  }

  let next = persistedState;

  if (version < 3) {
    next = {
      ...next,
      ladderLevels: next.ladderLevels || clone(ladderLevels),
      classChallenges: next.classChallenges || clone(classChallenges),
      tutoringSessions: next.tutoringSessions || clone(tutoringSessions),
    };
  }

  if (version < 4) {
    const seedMap = new Map(students.map((item) => [item.id, item]));
    next = {
      ...next,
      students: (next.students || clone(students)).map((student) => {
        const seed = seedMap.get(student.id);
        return {
          ...student,
          showBadgesPublicly:
            typeof student.showBadgesPublicly === 'boolean' ? student.showBadgesPublicly : false,
          competencyBadges: Array.isArray(student.competencyBadges)
            ? student.competencyBadges
            : clone(seed?.competencyBadges || []),
        };
      }),
      competencyBadgeCatalog: next.competencyBadgeCatalog || clone(competencyBadgeCatalog),
      impactRegulation: next.impactRegulation || clone(impactRegulation),
      sponsorshipFund: next.sponsorshipFund || clone(sponsorshipFund),
      initiatives: next.initiatives || clone(initiatives),
      impactIssuances: next.impactIssuances || clone(initialImpactIssuances),
    };
  }

  if (version < 5) {
    const seedMap = new Map(students.map((item) => [item.id, item]));
    const existingStaffIds = new Set((next.staff || []).map((member) => member.id));
    const mergedStaff = [
      ...(next.staff || clone(staff)),
      ...clone(staff).filter((member) => !existingStaffIds.has(member.id)),
    ];
    const updatedStudents = (next.students || clone(students)).map((student) => {
      const seed = seedMap.get(student.id);
      return {
        ...student,
        campusId: student.campusId || seed?.campusId || 'campus-piripiri',
        riskSignals:
          student.riskSignals ||
          clone(
            seed?.riskSignals || {
              attendanceRate: 92,
              gradeTrend: 0.1,
              missedMissions: 0,
            }
          ),
      };
    });
    const nextConfig = next.diagnosticConfig || clone(DEFAULT_DIAGNOSTIC_CONFIG);
    next = {
      ...next,
      staff: mergedStaff,
      students: updatedStudents,
      campuses: next.campuses || clone(campuses),
      diagnosticConfig: nextConfig,
      riskAlerts:
        next.riskAlerts ||
        buildInitialRiskAlerts(updatedStudents, next.missionCompletions || [], nextConfig),
    };
  }

  if (version < 6) {
    next = {
      ...next,
      tutoringSessions: (next.tutoringSessions || clone(tutoringSessions)).map((entry) => ({
        ...entry,
        status: entry.status || 'approved',
      })),
    };
  }

  if (version < 7) {
    next = {
      ...next,
      isAuthenticated: Boolean(next.isAuthenticated),
    };
  }

  if (version < 8 || Object.prototype.hasOwnProperty.call(next, 'account')) {
    const rest = { ...next };
    delete rest.account;
    next = rest;
  }

  return next;
}

// Store local para demonstração combinando slices por domínio.
export const useDemoStore = create(
  persist(
    (set, get) => ({
      ...makeInitialState(),
      ...createSessionSlice(set, get),
      ...createAuditSlice(set, get),
      ...createWalletSlice(set, get),
      ...createCatalogSlice(set, get),
      ...createInitiativesSlice(set, get),
      ...createGovernanceSlice(set, get),
      ...createDiagnosticsSlice(set, get),
    }),
    {
      name: STORAGE_KEY,
      version: 8,
      storage: createJSONStorage(() => createMigratingStorage()),
      migrate: migratePersistedState,
    }
  )
);

export function useActiveStudent() {
  return useDemoStore(
    (state) =>
      state.students.find((student) => student.id === state.activeStudentId) || state.students[0]
  );
}
