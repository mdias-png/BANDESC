import { impactRegulation } from '../../data/demo.js';
import {
  addUniqueBadges,
  createId,
  guardStaffAction,
  makeAuditEntry,
} from '../helpers.js';
import { STAFF_ROLES } from '../../utils/permissions.js';
import { optionalCduAmountSchema } from '../../utils/validation.js';

export function createImpactActions(set, get) {
  return {
    issueCollectiveImpact: ({
      studentId,
      initiativeId,
      eventId,
      impactDescription,
      participantsCount,
      amount,
      xpAmount = 0,
      grantBadge = '',
    }) => {
      const state = get();
      const guard = guardStaffAction(
        state,
        set,
        [STAFF_ROLES.TEACHER, STAFF_ROLES.DIRECTOR],
        'emissão por Impacto Coletivo'
      );
      if (!guard.ok) {
        return { error: guard.error };
      }
      const { staffMember } = guard;

      const cleanEventId = String(eventId || '').trim();
      const cleanDesc = String(impactDescription || '').trim();
      const participants = Number(participantsCount);
      const parsedCdu = optionalCduAmountSchema.safeParse(amount);
      if (!parsedCdu.success) {
        return {
          error: parsedCdu.error.issues[0]?.message || 'Informe um valor inteiro válido em CDU.',
        };
      }
      const cduValue = parsedCdu.data;
      const xpValue = Number(xpAmount) || 0;

      if (!initiativeId) {
        return { error: 'Selecione uma iniciativa ativa para vincular a emissão.' };
      }
      const initiative = (state.initiatives || []).find((item) => item.id === initiativeId);
      if (!initiative || initiative.status === 'pendente') {
        return { error: 'Selecione uma iniciativa aprovada ou em andamento.' };
      }
      if (!cleanEventId) {
        return { error: 'Informe um ID único para o evento de impacto coletivo.' };
      }
      if (cleanDesc.length < 10) {
        return {
          error:
            'Justificativa obrigatória: descreva o impacto coletivo gerado (mín. 10 caracteres).',
        };
      }
      if (!Number.isFinite(participants) || participants < 1) {
        return { error: 'Informe um número válido de participantes (mínimo 1).' };
      }
      if (!Number.isFinite(xpValue) || xpValue < 0) {
        return { error: 'Informe valores válidos para CDU e XP.' };
      }
      if (cduValue <= 0 && xpValue <= 0) {
        return { error: 'Informe pelo menos um valor positivo de CDU ou XP.' };
      }

      const normalizedEventId = cleanEventId.toLowerCase();
      const duplicated =
        state.issuances.some(
          (entry) => entry.eventId.trim().toLowerCase() === normalizedEventId
        ) ||
        (state.impactIssuances || []).some(
          (entry) => entry.eventId.trim().toLowerCase() === normalizedEventId
        ) ||
        state.students.some((student) =>
          (student.transactions || []).some(
            (tx) => tx.eventId && tx.eventId.trim().toLowerCase() === normalizedEventId
          )
        );

      if (duplicated) {
        return { error: 'Este ID de evento já foi utilizado. Informe um identificador único.' };
      }

      const targetStudent =
        state.students.find((student) => student.id === (studentId || initiative.leaderId)) ||
        state.students[0];

      const rules = state.impactRegulation || impactRegulation;
      const currentMonth = new Date().toISOString().slice(0, 7);
      const staffMonthlyUsed = (state.impactIssuances || [])
        .filter(
          (entry) =>
            entry.staffId === staffMember.id &&
            entry.status !== 'rejected' &&
            String(entry.date || '').slice(0, 7) === currentMonth
        )
        .reduce((sum, entry) => sum + (Number(entry.amount) || 0), 0);

      if (staffMonthlyUsed + cduValue > rules.monthlyStaffLimit) {
        return {
          error: `Limite mensal excedido para ${staffMember.name}. Restam ${Math.max(
            0,
            rules.monthlyStaffLimit - staffMonthlyUsed
          )} CDU disponíveis este mês.`,
        };
      }

      const projectUsed = (state.impactIssuances || [])
        .filter((entry) => entry.initiativeId === initiative.id && entry.status !== 'rejected')
        .reduce((sum, entry) => sum + (Number(entry.amount) || 0), 0);

      if (projectUsed + cduValue > rules.projectCap) {
        return {
          error: `Teto por projeto excedido em "${initiative.title}". Restam ${Math.max(
            0,
            rules.projectCap - projectUsed
          )} CDU disponíveis no teto de ${rules.projectCap} CDU.`,
        };
      }

      const now = new Date().toISOString();
      const needsDirectorApproval =
        cduValue > rules.approvalThreshold && staffMember.role !== STAFF_ROLES.DIRECTOR;

      const impactEntry = {
        id: createId(),
        eventId: cleanEventId,
        initiativeId: initiative.id,
        initiativeTitle: initiative.title,
        studentId: targetStudent.id,
        studentName: targetStudent.name,
        impactDescription: cleanDesc,
        participantsCount: participants,
        amount: cduValue,
        xpAmount: xpValue,
        grantedBadge: grantBadge || null,
        staffId: staffMember.id,
        responsible: staffMember.name,
        status: needsDirectorApproval ? 'pending' : 'approved',
        decidedBy: needsDirectorApproval ? null : staffMember.name,
        date: now,
      };

      if (needsDirectorApproval) {
        set({
          impactIssuances: [impactEntry, ...(state.impactIssuances || [])],
          audit: [
            makeAuditEntry(state, {
              action: 'Emissão por Impacto Coletivo enviada para aprovação',
              targetId: targetStudent.id,
              detail: `${initiative.title} · +${cduValue} CDU${
                xpValue ? `, +${xpValue} XP` : ''
              } para ${targetStudent.name} (acima de ${rules.approvalThreshold} CDU; aguarda Direção de Ensino)`,
              overrideActor: {
                role: 'teacher',
                id: staffMember.id,
                name: staffMember.name,
              },
            }),
            ...state.audit,
          ],
        });

        return { entry: impactEntry, pendingApproval: true };
      }

      const tx =
        cduValue > 0
          ? {
              id: createId(),
              type: 'credit',
              label: `Impacto Coletivo: ${initiative.title}`,
              amount: cduValue,
              date: now,
              eventId: cleanEventId,
              responsible: staffMember.name,
            }
          : null;

      let badgeAdded = false;
      const nextStudents = state.students.map((student) => {
        if (student.id !== targetStudent.id) return student;
        const { badges, added } = addUniqueBadges(
          student.competencyBadges || [],
          grantBadge ? [grantBadge] : []
        );
        badgeAdded = added.length > 0;
        return {
          ...student,
          available: student.available + cduValue,
          xp: student.xp + xpValue,
          competencyBadges: badges,
          transactions: tx ? [tx, ...(student.transactions || [])] : student.transactions || [],
        };
      });

      const nextInitiatives = state.initiatives.map((item) =>
        item.id === initiative.id
          ? { ...item, impactAwarded: (Number(item.impactAwarded) || 0) + cduValue }
          : item
      );

      const issuanceRecord =
        cduValue > 0
          ? {
              id: createId(),
              accountId: targetStudent.id,
              studentName: targetStudent.name,
              eventId: cleanEventId,
              action: `Impacto Coletivo · ${initiative.title}`,
              amount: cduValue,
              responsible: staffMember.name,
              staffId: staffMember.id,
              date: now,
              category: 'Impacto Coletivo',
            }
          : null;

      set({
        impactIssuances: [impactEntry, ...(state.impactIssuances || [])],
        issuances: issuanceRecord ? [issuanceRecord, ...state.issuances] : state.issuances,
        initiatives: nextInitiatives,
        students: nextStudents,
        audit: [
          makeAuditEntry(state, {
            action: 'Emissão por Impacto Coletivo',
            targetId: targetStudent.id,
            detail: `${initiative.title} · +${cduValue} CDU${
              xpValue ? `, +${xpValue} XP` : ''
            }${badgeAdded ? ` · Selo: ${grantBadge}` : ''} para ${targetStudent.name} (${participants} participantes · Motivo: ${cleanDesc})`,
            overrideActor: {
              role: 'teacher',
              id: staffMember.id,
              name: staffMember.name,
            },
          }),
          ...state.audit,
        ],
      });

      return { entry: impactEntry, pendingApproval: false, badgeAdded };
    },

    approveImpactIssuance: (impactId) => {
      const state = get();
      const guard = guardStaffAction(
        state,
        set,
        [STAFF_ROLES.DIRECTOR],
        'aprovação de emissão por Impacto Coletivo'
      );
      if (!guard.ok) {
        return { error: guard.error };
      }
      const { staffMember } = guard;

      const entry = (state.impactIssuances || []).find(
        (item) => item.id === impactId && item.status === 'pending'
      );
      if (!entry) {
        return { error: 'Emissão pendente não encontrada.' };
      }

      const now = new Date().toISOString();
      const tx =
        entry.amount > 0
          ? {
              id: createId(),
              type: 'credit',
              label: `Impacto Coletivo: ${entry.initiativeTitle}`,
              amount: entry.amount,
              date: now,
              eventId: entry.eventId,
              responsible: `${entry.responsible} (aprovado por ${staffMember.name})`,
            }
          : null;

      const nextStudents = state.students.map((student) => {
        if (student.id !== entry.studentId) return student;
        const { badges } = addUniqueBadges(
          student.competencyBadges || [],
          entry.grantedBadge ? [entry.grantedBadge] : []
        );
        return {
          ...student,
          available: student.available + (Number(entry.amount) || 0),
          xp: student.xp + (Number(entry.xpAmount) || 0),
          competencyBadges: badges,
          transactions: tx ? [tx, ...(student.transactions || [])] : student.transactions || [],
        };
      });

      const nextInitiatives = state.initiatives.map((item) =>
        item.id === entry.initiativeId
          ? {
              ...item,
              impactAwarded: (Number(item.impactAwarded) || 0) + (Number(entry.amount) || 0),
            }
          : item
      );

      const issuanceRecord =
        entry.amount > 0
          ? {
              id: createId(),
              accountId: entry.studentId,
              studentName: entry.studentName,
              eventId: entry.eventId,
              action: `Impacto Coletivo · ${entry.initiativeTitle}`,
              amount: entry.amount,
              responsible: `${entry.responsible} · Aprov. ${staffMember.name}`,
              staffId: entry.staffId,
              date: now,
              category: 'Impacto Coletivo',
            }
          : null;

      set({
        impactIssuances: state.impactIssuances.map((item) =>
          item.id === impactId
            ? { ...item, status: 'approved', decidedBy: staffMember.name, decidedAt: now }
            : item
        ),
        issuances: issuanceRecord ? [issuanceRecord, ...state.issuances] : state.issuances,
        initiatives: nextInitiatives,
        students: nextStudents,
        audit: [
          makeAuditEntry(state, {
            action: 'Emissão por Impacto Coletivo aprovada',
            targetId: entry.id,
            detail: `${entry.initiativeTitle} · +${entry.amount} CDU${
              entry.xpAmount ? `, +${entry.xpAmount} XP` : ''
            } para ${entry.studentName} (emitida por ${entry.responsible})`,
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

    rejectImpactIssuance: (impactId) => {
      const state = get();
      const guard = guardStaffAction(
        state,
        set,
        [STAFF_ROLES.DIRECTOR],
        'recusa de emissão por Impacto Coletivo'
      );
      if (!guard.ok) {
        return { error: guard.error };
      }
      const { staffMember } = guard;

      const entry = (state.impactIssuances || []).find(
        (item) => item.id === impactId && item.status === 'pending'
      );
      if (!entry) {
        return { error: 'Emissão pendente não encontrada.' };
      }

      const now = new Date().toISOString();
      set({
        impactIssuances: state.impactIssuances.map((item) =>
          item.id === impactId
            ? { ...item, status: 'rejected', decidedBy: staffMember.name, decidedAt: now }
            : item
        ),
        audit: [
          makeAuditEntry(state, {
            action: 'Emissão por Impacto Coletivo recusada',
            targetId: entry.id,
            detail: `${entry.initiativeTitle} (${entry.amount} CDU para ${entry.studentName}) não autorizada pela Direção de Ensino`,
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
