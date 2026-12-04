import { Info, ShieldCheck } from 'lucide-react';
import { formatDateTime } from '../../utils/format.js';

export default function TeacherAuditTab({ visibleAudit, activeRole }) {
  return (
    <section className="admin-table" aria-labelledby="audit-heading">
      <div className="admin-table-head">
        <b id="audit-heading">Registro de auditoria ({visibleAudit.length})</b>
        <span className="count">Filtrado por perfil ({activeRole})</span>
      </div>

      {visibleAudit.length > 0 ? (
        visibleAudit.map((entry) => (
          <div className="admin-row" key={entry.id}>
            <ShieldCheck size={18} aria-hidden="true" />
            <span>
              <b>{entry.action}</b>
              <small>
                {entry.detail} · Responsável: {entry.actorName || entry.actorId} ·{' '}
                {formatDateTime(entry.at)}
              </small>
            </span>
          </div>
        ))
      ) : (
        <div className="empty-state-box">
          <Info size={16} aria-hidden="true" />
          <span>Nenhuma ação registrada na auditoria para o seu escopo ainda.</span>
        </div>
      )}
    </section>
  );
}
