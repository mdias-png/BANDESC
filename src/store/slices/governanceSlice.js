import {
  createId,
  getActiveStudent,
  guardStaffAction,
  makeAuditEntry,
} from '../helpers.js';
import { STAFF_ROLES } from '../../utils/permissions.js';

export function createGovernanceSlice(set, get) {
  return {
    registerTutoringSession: ({ supportedStudentId, topic }) => {
      const state = get();
      const activeStudent = getActiveStudent(state);
      const cleanTopic = String(topic || '').trim();

      if (!supportedStudentId) {
        return { error: 'Selecione um colega da sua turma para registrar a tutoria.' };
      }
      if (supportedStudentId === activeStudent.id) {
        return { error: 'Escolha outro integrante da turma para a sessão de tutoria mútua.' };
      }
      if (cleanTopic.length < 3) {
        return { error: 'Descreva brevemente o tema ou atividade da tutoria (mín. 3 caracteres).' };
      }

      const supportedStudent = state.students.find(
        (student) => student.id === supportedStudentId
      );
      if (!supportedStudent) {
        return { error: 'Estudante apoiado não encontrado.' };
      }
      if (supportedStudent.classroom !== activeStudent.classroom) {
        return {
          error: 'A sessão de tutoria coletiva deve ser registrada com colegas da mesma turma.',
        };
      }

      const nowMs = Date.now();
      const existingSessions = state.tutoringSessions || [];
      const recentDuplicate = existingSessions.some(
        (entry) =>
          entry.tutorId === activeStudent.id &&
          entry.supportedStudentId === supportedStudent.id &&
          entry.topic.toLowerCase() === cleanTopic.toLowerCase() &&
          nowMs - new Date(entry.createdAt).getTime() < 60_000
      );
      if (recentDuplicate) {
        return {
          error:
            'Esta sessão de tutoria acabou de ser registrada. Aguarde um instante antes de lançar outra igual.',
        };
      }

      const todayKey = new Date(nowMs).toISOString().slice(0, 10);
      const todayCount = existingSessions.filter(
        (entry) =>
          entry.tutorId === activeStudent.id &&
          String(entry.createdAt || '').slice(0, 10) === todayKey
      ).length;
      if (todayCount >= 5) {
        return {
          error:
            'Limite diário de 5 registros de tutoria atingido para manter o equilíbrio coletivo.',
        };
      }

      const now = new Date(nowMs).toISOString();
      const tutorXpGain = 15;

      const session = {
        id: createId(),
        tutorId: activeStudent.id,
        tutorName: activeStudent.name,
        supportedStudentId: supportedStudent.id,
        supportedStudentName: supportedStudent.name,
        classroom: activeStudent.classroom,
        topic: cleanTopic,
        xpBonus: tutorXpGain,
        status: 'pending',
        validatedBy: null,
        createdAt: now,
      };

      set({
        tutoringSessions: [session, ...existingSessions],
        audit: [
          makeAuditEntry(state, {
            action: 'Sessão de tutoria mútua enviada para validação',
            targetId: session.id,
            detail: `${activeStudent.classroom} · Tema: ${cleanTopic} (aguardando validação docente)`,
          }),
          ...state.audit,
        ],
      });

      return { success: true, session, pendingValidation: true };
    },

    approveTutoringSession: (sessionId) => {
      const state = get();
      const guard = guardStaffAction(
        state,
        set,
        [STAFF_ROLES.TEACHER, STAFF_ROLES.DIRECTOR],
        'validação de tutoria mútua'
      );
      if (!guard.ok) {
        return { error: guard.error };
      }
      const { staffMember } = guard;

      const session = (state.tutoringSessions || []).find(
        (entry) => entry.id === sessionId && entry.status === 'pending'
      );
      if (!session) {
        return { error: 'Sessão de tutoria pendente não encontrada.' };
      }

      const tutorXpGain = Number(session.xpBonus) || 15;
      const peerXpGain = 10;
      const now = new Date().toISOString();

      const nextStudents = state.students.map((student) => {
        if (student.id === session.tutorId) {
          return { ...student, xp: student.xp + tutorXpGain };
        }
        if (student.id === session.supportedStudentId) {
          return { ...student, xp: student.xp + peerXpGain };
        }
        return student;
      });

      set({
        tutoringSessions: state.tutoringSessions.map((entry) =>
          entry.id === sessionId
            ? { ...entry, status: 'approved', validatedBy: staffMember.name, validatedAt: now }
            : entry
        ),
        students: nextStudents,
        audit: [
          makeAuditEntry(state, {
            action: 'Sessão de tutoria mútua validada',
            targetId: session.id,
            detail: `${session.classroom} · Tema: ${session.topic} (+${tutorXpGain} XP tutor, +${peerXpGain} XP colega)`,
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

    rejectTutoringSession: (sessionId) => {
      const state = get();
      const guard = guardStaffAction(
        state,
        set,
        [STAFF_ROLES.TEACHER, STAFF_ROLES.DIRECTOR],
        'revisão de tutoria mútua'
      );
      if (!guard.ok) {
        return { error: guard.error };
      }
      const { staffMember } = guard;

      const session = (state.tutoringSessions || []).find(
        (entry) => entry.id === sessionId && entry.status === 'pending'
      );
      if (!session) {
        return { error: 'Sessão de tutoria pendente não encontrada.' };
      }

      const now = new Date().toISOString();
      set({
        tutoringSessions: state.tutoringSessions.map((entry) =>
          entry.id === sessionId
            ? { ...entry, status: 'rejected', validatedBy: staffMember.name, validatedAt: now }
            : entry
        ),
        audit: [
          makeAuditEntry(state, {
            action: 'Sessão de tutoria mútua não validada',
            targetId: session.id,
            detail: `${session.classroom} · Tema: ${session.topic} (revisada por ${staffMember.name})`,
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

    registerCampusGrant: ({ campusId, type, title, valueLabel, note = '' }) => {
      const state = get();
      const guard = guardStaffAction(
        state,
        set,
        [STAFF_ROLES.RECTOR],
        'registro de aporte de excelência intercampi'
      );
      if (!guard.ok) {
        return { error: guard.error };
      }
      const { staffMember } = guard;

      const cleanTitle = String(title || '').trim();
      const cleanValue = String(valueLabel || '').trim();
      const cleanNote = String(note || '').trim();
      const target = (state.campuses || []).find((campus) => campus.id === campusId);

      if (!target) {
        return { error: 'Campus não encontrado.' };
      }
      if (cleanTitle.length < 4 || !cleanValue) {
        return { error: 'Informe a descrição e o valor/recurso do aporte de excelência.' };
      }

      const now = new Date().toISOString();
      const grant = {
        id: createId(),
        type: type || 'Recurso Financeiro',
        title: cleanTitle,
        valueLabel: cleanValue,
        note: cleanNote || 'Aporte vinculado ao Incentivo de Excelência na rede intercampi.',
        grantedBy: staffMember.name,
        date: now,
      };

      set({
        campuses: state.campuses.map((campus) =>
          campus.id === campusId
            ? { ...campus, grants: [grant, ...(campus.grants || [])] }
            : campus
        ),
        audit: [
          makeAuditEntry(state, {
            action: 'Aporte de Incentivo de Excelência registrado',
            targetId: campusId,
            detail: `${target.name} · ${grant.type}: ${cleanTitle} (${cleanValue})`,
            overrideActor: {
              role: 'teacher',
              id: staffMember.id,
              name: staffMember.name,
            },
          }),
          ...state.audit,
        ],
      });

      return { success: true, grant };
    },

    registerCampusSupportAction: ({ campusId, focusArea, description }) => {
      const state = get();
      const guard = guardStaffAction(
        state,
        set,
        [STAFF_ROLES.RECTOR],
        'registro de ação de Diagnóstico Institucional Prioritário'
      );
      if (!guard.ok) {
        return { error: guard.error };
      }
      const { staffMember } = guard;

      const cleanFocus = String(focusArea || '').trim();
      const cleanDesc = String(description || '').trim();
      const target = (state.campuses || []).find((campus) => campus.id === campusId);

      if (!target) {
        return { error: 'Campus não encontrado.' };
      }
      if (cleanFocus.length < 3 || cleanDesc.length < 10) {
        return {
          error: 'Informe a frente de apoio e uma descrição clara da ação de suporte.',
        };
      }

      const now = new Date().toISOString();
      const actionEntry = {
        id: createId(),
        focusArea: cleanFocus,
        description: cleanDesc,
        registeredBy: staffMember.name,
        date: now,
      };

      set({
        campuses: state.campuses.map((campus) =>
          campus.id === campusId
            ? {
                ...campus,
                supportActions: [actionEntry, ...(campus.supportActions || [])],
              }
            : campus
        ),
        audit: [
          makeAuditEntry(state, {
            action: 'Ação de Diagnóstico Institucional Prioritário registrada',
            targetId: campusId,
            detail: `${target.name} · Apoio em ${cleanFocus}: ${cleanDesc}`,
            overrideActor: {
              role: 'teacher',
              id: staffMember.id,
              name: staffMember.name,
            },
          }),
          ...state.audit,
        ],
      });

      return { success: true, actionEntry };
    },
  };
}
