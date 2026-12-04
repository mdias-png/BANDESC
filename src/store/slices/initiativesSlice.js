import {
  addUniqueBadges,
  createId,
  getActiveStudent,
  getEligibleAutoBadges,
  guardStaffAction,
  makeAuditEntry,
} from '../helpers.js';
import { STAFF_ROLES } from '../../utils/permissions.js';
import { createInitiativeGoalSchema } from '../../utils/validation.js';
import { createImpactActions } from './impactActions.js';
import { createInitiativeEngagementActions } from './initiativeEngagementActions.js';

export function createInitiativesSlice(set, get) {
  return {
    createInitiative: ({ title, category, description, sponsorshipGoal }) => {
      const state = get();
      const activeStudent = getActiveStudent(state);
      const cleanTitle = String(title || '').trim();
      const cleanCategory = String(category || '').trim() || 'Projeto Estudantil';
      const cleanDescription = String(description || '').trim();
      if (cleanTitle.length < 4) {
        return { error: 'Informe um título com pelo menos 4 caracteres para a iniciativa.' };
      }
      if (cleanDescription.length < 12) {
        return {
          error: 'Descreva brevemente o objetivo e o impacto coletivo da iniciativa.',
        };
      }
      const parsedGoal = createInitiativeGoalSchema.safeParse(sponsorshipGoal);
      if (!parsedGoal.success) {
        return {
          error:
            parsedGoal.error.issues[0]?.message ||
            'A meta de patrocínio deve ficar entre 60 e 600 CDU.',
        };
      }
      const goal = parsedGoal.data;

      const now = new Date().toISOString();
      const baseId = createId();
      const part1 = Math.round(goal / 3);
      const part2 = Math.round(goal / 3);
      const part3 = Math.max(10, goal - part1 - part2);

      const newInitiative = {
        id: baseId,
        title: cleanTitle,
        category: cleanCategory,
        description: cleanDescription,
        leaderId: activeStudent.id,
        leaderName: activeStudent.name,
        classroom: activeStudent.classroom,
        status: 'pendente',
        sponsorshipGoal: goal,
        fundingReleased: 0,
        impactAwarded: 0,
        createdAt: now,
        participants: [],
        milestones: [
          {
            id: `${baseId}-ms-1`,
            label: 'Etapa 1 · Mobilização inicial',
            minParticipants: 3,
            minFeedbacks: 1,
            amount: part1,
            released: false,
            releasedAt: null,
            releasedBy: null,
          },
          {
            id: `${baseId}-ms-2`,
            label: 'Etapa 2 · Engajamento contínuo',
            minParticipants: 5,
            minFeedbacks: 3,
            amount: part2,
            released: false,
            releasedAt: null,
            releasedBy: null,
          },
          {
            id: `${baseId}-ms-3`,
            label: 'Etapa 3 · Consolidação do projeto',
            minParticipants: 7,
            minFeedbacks: 5,
            amount: part3,
            released: false,
            releasedAt: null,
            releasedBy: null,
          },
        ],
        feedbacks: [],
      };

      set({
        initiatives: [newInitiative, ...(state.initiatives || [])],
        audit: [
          makeAuditEntry(state, {
            action: 'Iniciativa estudantil proposta',
            targetId: newInitiative.id,
            detail: `${cleanTitle} · Meta de ${goal} CDU (aguardando aprovação da Direção de Ensino)`,
          }),
          ...state.audit,
        ],
      });

      return { success: true, initiative: newInitiative };
    },

    approveInitiative: (initiativeId) => {
      const state = get();
      const guard = guardStaffAction(
        state,
        set,
        [STAFF_ROLES.DIRECTOR],
        'aprovação de iniciativas estudantis'
      );
      if (!guard.ok) {
        return { error: guard.error };
      }
      const { staffMember } = guard;

      const target = (state.initiatives || []).find((item) => item.id === initiativeId);
      if (!target) {
        return { error: 'Iniciativa não encontrada.' };
      }
      if (target.status !== 'pendente') {
        return { error: 'Esta iniciativa já foi aprovada.' };
      }

      const nextInitiatives = state.initiatives.map((item) =>
        item.id === initiativeId ? { ...item, status: 'em_andamento' } : item
      );

      set({
        initiatives: nextInitiatives,
        audit: [
          makeAuditEntry(state, {
            action: 'Iniciativa estudantil aprovada',
            targetId: target.id,
            detail: `${target.title} (líder: ${target.leaderName}) aprovada pela Direção de Ensino`,
            overrideActor: {
              role: 'teacher',
              id: staffMember.id,
              name: staffMember.name,
            },
          }),
          ...state.audit,
        ],
      });

      return { success: true };
    },

    completeInitiative: (initiativeId) => {
      const state = get();
      const guard = guardStaffAction(
        state,
        set,
        [STAFF_ROLES.DIRECTOR],
        'conclusão oficial de iniciativa estudantil'
      );
      if (!guard.ok) {
        return { error: guard.error };
      }
      const target = (state.initiatives || []).find((item) => item.id === initiativeId);

      if (!target) {
        return { error: 'Iniciativa não encontrada.' };
      }
      if (target.status === 'pendente') {
        return { error: 'Aprove a iniciativa antes de marcá-la como concluída.' };
      }
      if (target.status === 'concluida') {
        return { error: 'Esta iniciativa já está concluída.' };
      }

      const updatedTarget = { ...target, status: 'concluida' };
      const nextInitiatives = state.initiatives.map((item) =>
        item.id === initiativeId ? updatedTarget : item
      );

      const autoBadges = getEligibleAutoBadges(updatedTarget);
      let grantedBadges = [];
      const nextStudents = state.students.map((student) => {
        if (student.id !== target.leaderId) return student;
        const { badges, added } = addUniqueBadges(student.competencyBadges || [], autoBadges);
        grantedBadges = added;
        return added.length > 0 ? { ...student, competencyBadges: badges } : student;
      });

      const auditEntries = [
        makeAuditEntry(state, {
          action: 'Iniciativa estudantil concluída',
          targetId: target.id,
          detail: `${target.title} marcada como concluída`,
        }),
      ];

      if (grantedBadges.length > 0) {
        auditEntries.unshift(
          makeAuditEntry(state, {
            action: 'Selo de competência concedido por critério',
            targetId: target.leaderId,
            detail: `${grantedBadges.join(', ')} para ${target.leaderName} (${target.title})`,
          })
        );
      }

      set({
        initiatives: nextInitiatives,
        students: nextStudents,
        audit: [...auditEntries, ...state.audit],
      });

      return { success: true, grantedBadges };
    },

    ...createInitiativeEngagementActions(set, get),
    ...createImpactActions(set, get),
  };
}
