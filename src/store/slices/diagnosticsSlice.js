import { DEFAULT_DIAGNOSTIC_CONFIG, evaluateStudentRisk } from '../../utils/diagnostics.js';
import { STAFF_ROLES } from '../../utils/permissions.js';
import { createId, guardStaffAction, makeAuditEntry } from '../helpers.js';

export function createDiagnosticsSlice(set, get) {
  return {
    logSensitiveAccess: (area, detail = '') => {
      const state = get();
      const guard = guardStaffAction(
        state,
        set,
        [STAFF_ROLES.COUNSELOR],
        'acesso a alertas sigilosos'
      );
      if (!guard.ok) {
        return { error: guard.error };
      }
      const { staffMember } = guard;

      set({
        audit: [
          makeAuditEntry(state, {
            action: `Acesso sigiloso registrado (${area})`,
            targetId: area,
            detail:
              detail || 'Consulta autorizada ao módulo de acolhimento precoce sob sigilo LGPD',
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

    updateRiskAlert: ({ alertId, status, note = '' }) => {
      const state = get();
      const guard = guardStaffAction(
        state,
        set,
        [STAFF_ROLES.COUNSELOR],
        'acompanhamento de alertas sigilosos'
      );
      if (!guard.ok) {
        return { error: guard.error };
      }
      const { staffMember } = guard;

      const allowedStatuses = ['novo', 'em_acolhimento', 'acompanhado'];
      if (!allowedStatuses.includes(status)) {
        return { error: 'Status de acompanhamento inválido.' };
      }

      const target = (state.riskAlerts || []).find((entry) => entry.id === alertId);
      if (!target) {
        return { error: 'Alerta de acolhimento não encontrado.' };
      }

      const cleanNote = String(note || '').trim();
      const now = new Date().toISOString();
      const nextNotes = cleanNote
        ? [
            {
              id: createId(),
              author: staffMember.name,
              text: cleanNote,
              createdAt: now,
            },
            ...(target.notes || []),
          ]
        : target.notes || [];

      const nextAlerts = state.riskAlerts.map((entry) =>
        entry.id === alertId
          ? {
              ...entry,
              status,
              updatedAt: now,
              notes: nextNotes,
            }
          : entry
      );

      const statusLabels = {
        novo: 'Novo',
        em_acolhimento: 'Em acolhimento',
        acompanhado: 'Acompanhado',
      };

      set({
        riskAlerts: nextAlerts,
        audit: [
          makeAuditEntry(state, {
            action: 'Acompanhamento de alerta sigiloso atualizado',
            targetId: alertId,
            detail: `Status alterado para "${statusLabels[status]}"${
              cleanNote ? ' com registro de observação restrita' : ''
            } (conteúdo protegido por sigilo LGPD)`,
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

    updateDiagnosticConfig: (updates) => {
      const state = get();
      const guard = guardStaffAction(
        state,
        set,
        [STAFF_ROLES.COUNSELOR],
        'calibração do diagnóstico precoce'
      );
      if (!guard.ok) {
        return { error: guard.error };
      }
      const { staffMember } = guard;

      const nextConfig = {
        ...(state.diagnosticConfig || DEFAULT_DIAGNOSTIC_CONFIG),
        attendanceWeight: Math.max(0.05, Math.min(1, Number(updates.attendanceWeight) || 0.4)),
        gradeDropWeight: Math.max(0.05, Math.min(1, Number(updates.gradeDropWeight) || 0.35)),
        missedMissionsWeight: Math.max(
          0.05,
          Math.min(1, Number(updates.missedMissionsWeight) || 0.25)
        ),
        alertThreshold: Math.max(30, Math.min(90, Number(updates.alertThreshold) || 55)),
      };

      const existingMap = new Map(
        (state.riskAlerts || []).map((alert) => [alert.studentId, alert])
      );
      const now = new Date().toISOString();
      const nextAlerts = [];

      for (const student of state.students) {
        const evaluation = evaluateStudentRisk(
          student,
          state.missionCompletions || [],
          nextConfig
        );
        const existing = existingMap.get(student.id);

        if (evaluation.shouldAlert) {
          nextAlerts.push(
            existing
              ? {
                  ...existing,
                  attentionScore: evaluation.attentionScore,
                  factors: evaluation.factors,
                  contextSummary: evaluation.contextSummary,
                  careSuggestion: evaluation.careSuggestion,
                }
              : {
                  id: `alert-${student.id}`,
                  studentId: student.id,
                  studentName: student.name,
                  classroom: student.classroom,
                  campusId: student.campusId || 'campus-piripiri',
                  attentionScore: evaluation.attentionScore,
                  factors: evaluation.factors,
                  contextSummary: evaluation.contextSummary,
                  careSuggestion: evaluation.careSuggestion,
                  status: 'novo',
                  createdAt: now,
                  updatedAt: now,
                  notes: [],
                }
          );
        } else if (existing && existing.status !== 'novo') {
          nextAlerts.push({
            ...existing,
            attentionScore: evaluation.attentionScore,
          });
        }
      }

      set({
        diagnosticConfig: nextConfig,
        riskAlerts: nextAlerts,
        audit: [
          makeAuditEntry(state, {
            action: 'Parâmetros de diagnóstico precoce calibrados',
            targetId: 'diagnostic-config',
            detail: `Limiar: ${nextConfig.alertThreshold} · Pesos (Frequência ${Math.round(
              nextConfig.attendanceWeight * 100
            )}%, Rendimento ${Math.round(
              nextConfig.gradeDropWeight * 100
            )}%, Missões ${Math.round(nextConfig.missedMissionsWeight * 100)}%)`,
            overrideActor: {
              role: 'teacher',
              id: staffMember.id,
              name: staffMember.name,
            },
          }),
          ...state.audit,
        ],
      });

      return { success: true, alertCount: nextAlerts.length };
    },
  };
}
