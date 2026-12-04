import { competencyBadgeCatalog } from '../../data/demo.js';
import {
  addUniqueBadges,
  createId,
  getActiveStudent,
  getEligibleAutoBadges,
  getFundReleasedTotal,
  guardStaffAction,
  makeAuditEntry,
} from '../helpers.js';
import { STAFF_ROLES } from '../../utils/permissions.js';

export function createInitiativeEngagementActions(set, get) {
  return {
    joinInitiative: (initiativeId) => {
      const state = get();
      const activeStudent = getActiveStudent(state);
      const target = (state.initiatives || []).find((item) => item.id === initiativeId);

      if (!target) {
        return { error: 'Iniciativa não encontrada.' };
      }
      if (target.status === 'pendente') {
        return { error: 'Esta iniciativa ainda aguarda aprovação para receber participantes.' };
      }
      if (target.leaderId === activeStudent.id) {
        return { error: 'Você já coordena esta iniciativa como líder.' };
      }
      if ((target.participants || []).includes(activeStudent.id)) {
        return { error: 'Você já participa desta iniciativa.' };
      }

      const updatedTarget = {
        ...target,
        participants: [...(target.participants || []), activeStudent.id],
      };
      const nextInitiatives = state.initiatives.map((item) =>
        item.id === initiativeId ? updatedTarget : item
      );

      const autoBadges = getEligibleAutoBadges(updatedTarget);
      let grantedBadges = [];
      const nextStudents = state.students.map((student) => {
        if (student.id === activeStudent.id) {
          return { ...student, xp: student.xp + 10 };
        }
        if (student.id === target.leaderId && autoBadges.length > 0) {
          const { badges, added } = addUniqueBadges(student.competencyBadges || [], autoBadges);
          grantedBadges = added;
          return added.length > 0 ? { ...student, competencyBadges: badges } : student;
        }
        return student;
      });

      const auditEntries = [
        makeAuditEntry(state, {
          action: 'Participação em iniciativa estudantil',
          targetId: target.id,
          detail: `${activeStudent.name} ingressou em "${target.title}" (+10 XP)`,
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

      return { success: true, xpGain: 10 };
    },

    submitInitiativeFeedback: ({ initiativeId, rating, comment }) => {
      const state = get();
      const activeStudent = getActiveStudent(state);
      const target = (state.initiatives || []).find((item) => item.id === initiativeId);
      const numericRating = Number(rating);
      const cleanComment = String(comment || '').trim();

      if (!target) {
        return { error: 'Iniciativa não encontrada.' };
      }
      if (target.leaderId === activeStudent.id) {
        return { error: 'O retorno social é registrado pelos participantes da iniciativa.' };
      }
      if (!(target.participants || []).includes(activeStudent.id)) {
        return { error: 'Participe da iniciativa antes de registrar seu feedback.' };
      }
      if (!Number.isFinite(numericRating) || numericRating < 1 || numericRating > 5) {
        return { error: 'Selecione uma avaliação entre 1 e 5.' };
      }
      if ((target.feedbacks || []).some((entry) => entry.authorId === activeStudent.id)) {
        return { error: 'Você já registrou seu retorno qualitativo para esta iniciativa.' };
      }

      const feedback = {
        id: createId(),
        authorId: activeStudent.id,
        rating: numericRating,
        comment: cleanComment,
        createdAt: new Date().toISOString(),
      };

      const updatedTarget = {
        ...target,
        feedbacks: [...(target.feedbacks || []), feedback],
      };
      const nextInitiatives = state.initiatives.map((item) =>
        item.id === initiativeId ? updatedTarget : item
      );

      const autoBadges = getEligibleAutoBadges(updatedTarget);
      let grantedBadges = [];
      const nextStudents = state.students.map((student) => {
        if (student.id === activeStudent.id) {
          return { ...student, xp: student.xp + 10 };
        }
        if (student.id === target.leaderId && autoBadges.length > 0) {
          const { badges, added } = addUniqueBadges(student.competencyBadges || [], autoBadges);
          grantedBadges = added;
          return added.length > 0 ? { ...student, competencyBadges: badges } : student;
        }
        return student;
      });

      const auditEntries = [
        makeAuditEntry(state, {
          action: 'Feedback qualitativo registrado',
          targetId: target.id,
          detail: `Retorno anônimo registrado na iniciativa "${target.title}" (nota ${numericRating}/5, +10 XP)`,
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

      return { success: true, feedback, xpGain: 10 };
    },

    releaseInitiativeMilestone: ({ initiativeId, milestoneId }) => {
      const state = get();
      const guard = guardStaffAction(
        state,
        set,
        [STAFF_ROLES.DIRECTOR],
        'liberação de aportes do Fundo de Patrocínio'
      );
      if (!guard.ok) {
        return { error: guard.error };
      }
      const { staffMember } = guard;

      const target = (state.initiatives || []).find((item) => item.id === initiativeId);
      if (!target) {
        return { error: 'Iniciativa não encontrada.' };
      }
      if (target.status === 'pendente') {
        return { error: 'Aprove a iniciativa antes de liberar aportes.' };
      }

      const milestone = (target.milestones || []).find((ms) => ms.id === milestoneId);
      if (!milestone) {
        return { error: 'Marco de patrocínio não encontrado.' };
      }
      if (milestone.released) {
        return { error: 'Este aporte já foi liberado.' };
      }

      const participantsCount = (target.participants || []).length;
      const feedbacksCount = (target.feedbacks || []).length;
      if (
        participantsCount < milestone.minParticipants ||
        feedbacksCount < milestone.minFeedbacks
      ) {
        return {
          error: `Critério de engajamento ainda não atingido (${milestone.minParticipants} participantes e ${milestone.minFeedbacks} avaliações).`,
        };
      }

      const totalReleased = getFundReleasedTotal(state.initiatives);
      const remainingBudget = (state.sponsorshipFund?.totalBudget || 2500) - totalReleased;
      if (milestone.amount > remainingBudget) {
        return { error: 'Saldo insuficiente no Fundo de Patrocínio para este aporte.' };
      }

      const now = new Date().toISOString();
      const nextInitiatives = state.initiatives.map((item) => {
        if (item.id !== initiativeId) return item;
        return {
          ...item,
          fundingReleased: (Number(item.fundingReleased) || 0) + milestone.amount,
          milestones: item.milestones.map((ms) =>
            ms.id === milestoneId
              ? { ...ms, released: true, releasedAt: now, releasedBy: staffMember.name }
              : ms
          ),
        };
      });

      const tx = {
        id: createId(),
        type: 'credit',
        label: `Fundo de Patrocínio: ${target.title} (${milestone.label})`,
        amount: milestone.amount,
        date: now,
        eventId: `fundo-${milestone.id}`,
        responsible: staffMember.name,
      };

      const nextStudents = state.students.map((student) =>
        student.id === target.leaderId
          ? {
              ...student,
              available: student.available + milestone.amount,
              transactions: [tx, ...(student.transactions || [])],
            }
          : student
      );

      set({
        initiatives: nextInitiatives,
        students: nextStudents,
        audit: [
          makeAuditEntry(state, {
            action: 'Aporte do Fundo de Patrocínio liberado',
            targetId: target.id,
            detail: `+${milestone.amount} CDU para ${target.leaderName} · ${target.title} (${milestone.label})`,
            overrideActor: {
              role: 'teacher',
              id: staffMember.id,
              name: staffMember.name,
            },
          }),
          ...state.audit,
        ],
      });

      return { success: true, amount: milestone.amount, leaderName: target.leaderName };
    },

    grantCompetencyBadge: ({ studentId, badgeName, reason = '' }) => {
      const state = get();
      const guard = guardStaffAction(
        state,
        set,
        [STAFF_ROLES.TEACHER, STAFF_ROLES.DIRECTOR],
        'concessão de selo de competência transversal'
      );
      if (!guard.ok) {
        return { error: guard.error };
      }
      const { staffMember } = guard;

      const validBadge = (state.competencyBadgeCatalog || competencyBadgeCatalog).find(
        (item) => item.name === badgeName
      );
      if (!validBadge) {
        return { error: 'Selo de competência inválido.' };
      }

      const targetStudent = state.students.find((student) => student.id === studentId);
      if (!targetStudent) {
        return { error: 'Estudante não encontrado.' };
      }
      if ((targetStudent.competencyBadges || []).includes(badgeName)) {
        return { error: `${targetStudent.name} já possui o selo "${badgeName}".` };
      }

      const nextStudents = state.students.map((student) =>
        student.id === studentId
          ? {
              ...student,
              competencyBadges: [...(student.competencyBadges || []), badgeName],
            }
          : student
      );

      set({
        students: nextStudents,
        audit: [
          makeAuditEntry(state, {
            action: 'Selo de competência transversal concedido',
            targetId: studentId,
            detail: `Selo "${badgeName}" para ${targetStudent.name}${reason ? ` · Motivo: ${reason}` : ''}`,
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
  };
}
