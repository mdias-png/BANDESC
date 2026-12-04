import {
  createId,
  getActiveStudent,
  guardStaffAction,
  makeAuditEntry,
} from '../helpers.js';
import { STAFF_ROLES } from '../../utils/permissions.js';
import { createReserveSchema, issueCreditSchema } from '../../utils/validation.js';

export function createWalletSlice(set, get) {
  return {
    confirmEvent: (eventId) => {
      const state = get();
      const activeStudent = getActiveStudent(state);
      const alreadyConfirmed = state.eventAttendance.some(
        (entry) => entry.eventId === eventId && entry.studentId === activeStudent.id
      );
      if (alreadyConfirmed) {
        return { error: 'Sua presença neste evento já foi confirmada.' };
      }

      const event = state.events.find((entry) => entry.id === eventId);
      if (!event) {
        return { error: 'Evento não encontrado.' };
      }

      const now = new Date().toISOString();
      const xpGain = Number(event.xpBonus) || 10;
      const tx = {
        id: createId(),
        type: 'credit',
        label: `Presença em evento: ${event.title}`,
        amount: event.bonus,
        date: now,
        eventId: `evento-${event.id}-${activeStudent.id}`,
      };

      const nextStudents = state.students.map((student) =>
        student.id === activeStudent.id
          ? {
              ...student,
              available: student.available + event.bonus,
              xp: student.xp + xpGain,
              transactions: [tx, ...(student.transactions || [])],
            }
          : student
      );

      set({
        eventAttendance: [
          {
            id: createId(),
            eventId: event.id,
            studentId: activeStudent.id,
            confirmedAt: now,
          },
          ...state.eventAttendance,
        ],
        students: nextStudents,
        audit: [
          makeAuditEntry(state, {
            action: 'Presença confirmada em evento',
            targetId: event.id,
            detail: `${event.title} (+${event.bonus} CDU, +${xpGain} XP)`,
          }),
          ...state.audit,
        ],
      });

      return { success: true, event, xpGain };
    },

    completeMission: (missionId) => {
      const state = get();
      const activeStudent = getActiveStudent(state);
      const alreadyDone = state.missionCompletions.some(
        (entry) => entry.missionId === missionId && entry.accountId === activeStudent.id
      );
      if (alreadyDone) {
        return { error: 'Esta missão já foi concluída.' };
      }

      const mission = state.missions.find((entry) => entry.id === missionId);
      if (!mission) {
        return { error: 'Missão não encontrada.' };
      }

      const now = new Date().toISOString();
      const xpGain = Number(mission.xpReward) || 20;
      const tx = {
        id: createId(),
        type: 'credit',
        label: `Missão concluída: ${mission.title}`,
        amount: mission.reward,
        date: now,
        eventId: `missao-${mission.id}-${activeStudent.id}`,
      };

      const nextStudents = state.students.map((student) =>
        student.id === activeStudent.id
          ? {
              ...student,
              available: student.available + mission.reward,
              xp: student.xp + xpGain,
              transactions: [tx, ...(student.transactions || [])],
            }
          : student
      );

      set({
        missionCompletions: [
          {
            id: createId(),
            accountId: activeStudent.id,
            missionId: mission.id,
            title: mission.title,
            reward: mission.reward,
            completedAt: now,
          },
          ...state.missionCompletions,
        ],
        students: nextStudents,
        audit: [
          makeAuditEntry(state, {
            action: 'Missão concluída',
            targetId: mission.id,
            detail: `${mission.title} (+${mission.reward} CDU, +${xpGain} XP)`,
          }),
          ...state.audit,
        ],
      });

      return { success: true, mission, xpGain };
    },

    createReserve: ({ goal, amount }) => {
      const state = get();
      const activeStudent = getActiveStudent(state);
      const parsed = createReserveSchema.safeParse({ goal, amount });

      if (!parsed.success) {
        return {
          error: parsed.error.issues[0]?.message || 'Dados inválidos para criar reserva.',
        };
      }

      const { goal: cleanGoal, amount: value } = parsed.data;
      if (activeStudent.available < value) {
        return { error: 'Saldo disponível insuficiente para esta reserva.' };
      }

      const now = new Date().toISOString();
      const reserve = {
        id: createId(),
        accountId: activeStudent.id,
        goal: cleanGoal,
        amount: value,
        status: 'active',
        createdAt: now,
        redeemedAt: null,
      };
      const tx = {
        id: createId(),
        type: 'reserve',
        label: `Reserva criada: ${cleanGoal}`,
        amount: value,
        date: now,
        reserveId: reserve.id,
      };

      const nextStudents = state.students.map((student) =>
        student.id === activeStudent.id
          ? {
              ...student,
              available: student.available - value,
              reserved: student.reserved + value,
              transactions: [tx, ...(student.transactions || [])],
            }
          : student
      );

      set({
        reserves: [reserve, ...state.reserves],
        students: nextStudents,
        audit: [
          makeAuditEntry(state, {
            action: 'Reserva de meta criada',
            targetId: reserve.id,
            detail: `${cleanGoal} (${value} CDU)`,
          }),
          ...state.audit,
        ],
      });

      return { reserve };
    },

    redeemReserve: (reserveId) => {
      const state = get();
      const activeStudent = getActiveStudent(state);
      const reserve = state.reserves.find(
        (entry) =>
          entry.id === reserveId &&
          entry.accountId === activeStudent.id &&
          entry.status === 'active'
      );
      if (!reserve) {
        return { error: 'Reserva ativa não encontrada.' };
      }

      const now = new Date().toISOString();
      const tx = {
        id: createId(),
        type: 'release',
        label: `Resgate de reserva: ${reserve.goal}`,
        amount: reserve.amount,
        date: now,
        reserveId: reserve.id,
      };

      const nextStudents = state.students.map((student) =>
        student.id === activeStudent.id
          ? {
              ...student,
              available: student.available + reserve.amount,
              reserved: Math.max(0, student.reserved - reserve.amount),
              transactions: [tx, ...(student.transactions || [])],
            }
          : student
      );

      set({
        reserves: state.reserves.map((entry) =>
          entry.id === reserveId ? { ...entry, status: 'redeemed', redeemedAt: now } : entry
        ),
        students: nextStudents,
        audit: [
          makeAuditEntry(state, {
            action: 'Reserva resgatada',
            targetId: reserve.id,
            detail: `${reserve.goal} (+${reserve.amount} CDU disponível)`,
          }),
          ...state.audit,
        ],
      });

      return { success: true, reserve };
    },

    issueCredit: ({ studentId, eventId, action, amount }) => {
      const state = get();
      const guard = guardStaffAction(
        state,
        set,
        [STAFF_ROLES.TEACHER, STAFF_ROLES.DIRECTOR],
        'emissão de CDU'
      );
      if (!guard.ok) {
        return { error: guard.error };
      }
      const { staffMember } = guard;

      const parsed = issueCreditSchema.safeParse({ eventId, action, amount });
      if (!parsed.success) {
        return {
          error: parsed.error.issues[0]?.message || 'Dados inválidos para emissão de CDU.',
        };
      }

      const { eventId: cleanEventId, action: cleanAction, amount: value } = parsed.data;
      const targetStudent =
        state.students.find((student) => student.id === (studentId || state.activeStudentId)) ||
        state.students[0];

      const normalizedEventId = cleanEventId.toLowerCase();
      const duplicatedInIssuances = state.issuances.some(
        (entry) => entry.eventId.trim().toLowerCase() === normalizedEventId
      );
      const duplicatedInTransactions = state.students.some((student) =>
        (student.transactions || []).some(
          (tx) => tx.eventId && tx.eventId.trim().toLowerCase() === normalizedEventId
        )
      );

      if (duplicatedInIssuances || duplicatedInTransactions) {
        return { error: 'Este ID de evento já foi lançado. Use um identificador único.' };
      }

      const now = new Date().toISOString();
      const entry = {
        id: createId(),
        accountId: targetStudent.id,
        studentName: targetStudent.name,
        eventId: cleanEventId,
        action: cleanAction,
        amount: value,
        responsible: staffMember.name,
        staffId: staffMember.id,
        date: now,
      };

      const tx = {
        id: createId(),
        type: 'credit',
        label: cleanAction,
        amount: value,
        date: now,
        eventId: cleanEventId,
        responsible: staffMember.name,
      };

      const nextStudents = state.students.map((student) =>
        student.id === targetStudent.id
          ? {
              ...student,
              available: student.available + value,
              transactions: [tx, ...(student.transactions || [])],
            }
          : student
      );

      set({
        issuances: [entry, ...state.issuances],
        students: nextStudents,
        audit: [
          makeAuditEntry(state, {
            action: 'Emissão de CDU',
            targetId: targetStudent.id,
            detail: `${cleanAction} · +${value} CDU para ${targetStudent.name} (evento: ${cleanEventId})`,
            overrideActor: {
              role: 'teacher',
              id: staffMember.id,
              name: staffMember.name,
            },
          }),
          ...state.audit,
        ],
      });

      return { entry };
    },

    transfer: () => ({
      error:
        'Transferências entre estudantes são bloqueadas. CDU só pode ser usada em benefícios educativos.',
    }),
  };
}
