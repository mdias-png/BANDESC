import { makeAuditEntry } from '../helpers.js';

export function createAuditSlice(set) {
  return {
    recordAudit: (action, targetId = null, detail = '') =>
      set((state) => ({
        audit: [makeAuditEntry(state, { action, targetId, detail }), ...state.audit],
      })),
  };
}
