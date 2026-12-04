import {
  LEGACY_STORAGE_KEY,
  makeAuditEntry,
  makeInitialState,
  STORAGE_KEY,
} from '../helpers.js';
import { validatePhotoUrl } from '../../utils/validation.js';

export function createSessionSlice(set) {
  return {
    reset: () => {
      try {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(LEGACY_STORAGE_KEY);
      } catch {
        // Ignora indisponibilidade de localStorage
      }
      set(makeInitialState());
    },

    setSession: (
      activeRole,
      activeStaffId = null,
      activeStudentId = null,
      isAuthenticated = true
    ) =>
      set((state) => {
        const nextStudentId =
          activeStudentId || state.activeStudentId || state.students[0].id;
        return {
          isAuthenticated: Boolean(isAuthenticated),
          activeRole,
          activeStaffId: activeStaffId || state.activeStaffId || state.staff[0].id,
          activeStudentId: nextStudentId,
        };
      }),

    logout: () =>
      set({
        isAuthenticated: false,
        activeRole: 'student',
      }),

    setRole: (activeRole) => set({ activeRole }),

    setPhoto: (studentId, fotoUrl) => {
      const validation = validatePhotoUrl(fotoUrl);
      if (!validation.ok) {
        return { error: validation.error };
      }
      const cleanUrl = validation.value;
      set((state) => {
        const nextStudents = state.students.map((student) =>
          student.id === studentId ? { ...student, fotoUrl: cleanUrl } : student
        );
        return {
          students: nextStudents,
          audit: [
            makeAuditEntry(state, {
              action: cleanUrl ? 'Foto de perfil atualizada' : 'Foto de perfil removida',
              targetId: studentId,
              detail: cleanUrl ? 'Imagem HTTPS definida nas preferências' : 'Exibindo iniciais',
            }),
            ...state.audit,
          ],
        };
      });
      return { success: true, fotoUrl: cleanUrl };
    },

    setPrivacyPreferences: (studentId, updates) =>
      set((state) => {
        const sanitized = { ...updates };
        if (Object.prototype.hasOwnProperty.call(sanitized, 'nickname')) {
          const cleanNickname = String(sanitized.nickname || '').trim();
          if (!cleanNickname) {
            delete sanitized.nickname;
          } else {
            sanitized.nickname = cleanNickname;
          }
        }

        const nextStudents = state.students.map((student) =>
          student.id === studentId ? { ...student, ...sanitized } : student
        );

        return {
          students: nextStudents,
          audit: [
            makeAuditEntry(state, {
              action: 'Preferências de privacidade atualizadas',
              targetId: studentId,
              detail: Object.entries(sanitized)
                .map(([key, value]) =>
                  typeof value === 'boolean'
                    ? `${key}: ${value ? 'ativo' : 'inativo'}`
                    : `${key}: ${value}`
                )
                .join(' · '),
            }),
            ...state.audit,
          ],
        };
      }),
  };
}
