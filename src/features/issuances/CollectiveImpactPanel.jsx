import { useMemo, useState } from 'react';
import { Award, Check, Info, Sparkles, X } from 'lucide-react';
import { formatCDU, formatDateTime } from '../../utils/format.js';

const ORDER_STATUS_LABELS = {
  pending: 'Pendente',
  approved: 'Aprovado',
  rejected: 'Recusado',
};

export default function CollectiveImpactPanel({
  activeStaff,
  isDirector,
  canIssueImpact,
  students,
  activeInitiatives,
  impactIssuances,
  impactRegulation,
  competencyBadgeCatalog,
  pendingImpactIssuances,
  staffMonthlyImpactUsed,
  notice,
  onNoticeChange,
  onIssueCollectiveImpact,
  onApproveImpact,
  onRejectImpact,
}) {
  const [impactInitiativeId, setImpactInitiativeId] = useState(activeInitiatives[0]?.id || '');
  const [impactStudentId, setImpactStudentId] = useState(
    activeInitiatives[0]?.leaderId || students[0]?.id || ''
  );
  const [impactEventId, setImpactEventId] = useState('');
  const [impactDescription, setImpactDescription] = useState('');
  const [impactParticipants, setImpactParticipants] = useState('4');
  const [impactCdu, setImpactCdu] = useState('60');
  const [impactXp, setImpactXp] = useState('25');
  const [impactBadge, setImpactBadge] = useState('');

  const selectedImpactProjectUsed = useMemo(
    () =>
      (impactIssuances || [])
        .filter(
          (entry) => entry.initiativeId === impactInitiativeId && entry.status !== 'rejected'
        )
        .reduce((sum, entry) => sum + (Number(entry.amount) || 0), 0),
    [impactIssuances, impactInitiativeId]
  );

  const handleSelectImpactInitiative = (nextId) => {
    setImpactInitiativeId(nextId);
    const matched = activeInitiatives.find((item) => item.id === nextId);
    if (matched) {
      setImpactStudentId(matched.leaderId);
      setImpactParticipants(String(Math.max(1, (matched.participants || []).length)));
    }
  };

  const handleImpactSubmit = (event) => {
    event.preventDefault();
    const res = onIssueCollectiveImpact({
      studentId: impactStudentId,
      initiativeId: impactInitiativeId,
      eventId: impactEventId,
      impactDescription,
      participantsCount: impactParticipants,
      amount: impactCdu,
      xpAmount: impactXp,
      grantBadge: impactBadge,
    });
    onNoticeChange(res.message);
    if (res.ok) {
      setImpactEventId('');
      setImpactDescription('');
      setImpactBadge('');
    }
  };

  return (
    <>
      <section className="admin-form" aria-labelledby="impact-form-heading">
        <h2 id="impact-form-heading">Emissão por Impacto Coletivo</h2>
        <p>
          Categoria regulada para bonificar estudantes líderes de projetos que beneficiam a
          comunidade escolar.
        </p>

        <div className="class-metrics-grid impact-rules-strip">
          <div className="class-metric-box">
            <small>Seu limite mensal</small>
            <b>
              {formatCDU(staffMonthlyImpactUsed)} /{' '}
              {formatCDU(impactRegulation?.monthlyStaffLimit || 600)}
            </b>
            <span>Teto mensal por servidor</span>
          </div>
          <div className="class-metric-box">
            <small>Teto do projeto selecionado</small>
            <b>
              {formatCDU(selectedImpactProjectUsed)} /{' '}
              {formatCDU(impactRegulation?.projectCap || 300)}
            </b>
            <span>Controle de concentração por iniciativa</span>
          </div>
          <div className="class-metric-box">
            <small>Alçada de aprovação</small>
            <b>Acima de {formatCDU(impactRegulation?.approvalThreshold || 150)}</b>
            <span>
              {isDirector
                ? 'Direção de Ensino aprova diretamente'
                : 'Requer validação da Direção de Ensino'}
            </span>
          </div>
        </div>

        {!canIssueImpact ? (
          <div className="empty-state-box">
            <Info size={16} aria-hidden="true" />
            <span>
              O perfil {activeStaff.role} não possui permissão para emissões por Impacto Coletivo.
              Entre como Professora (900001) ou Direção de Ensino (900002).
            </span>
          </div>
        ) : (
          <form onSubmit={handleImpactSubmit}>
            <label htmlFor="impact-initiative">
              Iniciativa / projeto vinculado
              <select
                id="impact-initiative"
                value={impactInitiativeId}
                onChange={(event) => handleSelectImpactInitiative(event.target.value)}
                required
              >
                {activeInitiatives.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.title} · Líder: {item.leaderName}
                  </option>
                ))}
              </select>
            </label>

            <label htmlFor="impact-student">
              Estudante líder destinatário
              <select
                id="impact-student"
                value={impactStudentId}
                onChange={(event) => setImpactStudentId(event.target.value)}
                required
              >
                {students.map((student) => (
                  <option key={student.id} value={student.id}>
                    {student.name} ({student.enrollment} · {student.classroom})
                  </option>
                ))}
              </select>
            </label>

            <div className="impact-form-split">
              <label htmlFor="impact-event-id">
                ID único do evento
                <input
                  id="impact-event-id"
                  required
                  value={impactEventId}
                  onChange={(event) => setImpactEventId(event.target.value)}
                  placeholder="Ex.: impacto-oficina-002"
                />
              </label>

              <label htmlFor="impact-participants">
                Nº de participantes impactados
                <input
                  id="impact-participants"
                  type="number"
                  min="1"
                  required
                  value={impactParticipants}
                  onChange={(event) => setImpactParticipants(event.target.value)}
                />
              </label>
            </div>

            <label htmlFor="impact-desc">
              Descrição do impacto coletivo (justificativa obrigatória)
              <textarea
                id="impact-desc"
                rows={3}
                required
                maxLength={300}
                value={impactDescription}
                onChange={(event) => setImpactDescription(event.target.value)}
                placeholder="Descreva a atividade conduzida, os ganhos coletivos e a participação da turma…"
              />
            </label>

            <div className="impact-form-split">
              <label htmlFor="impact-cdu">
                Bonificação em CDU
                <input
                  id="impact-cdu"
                  type="number"
                  min="0"
                  max="300"
                  required
                  value={impactCdu}
                  onChange={(event) => setImpactCdu(event.target.value)}
                />
              </label>

              <label htmlFor="impact-xp">
                Bônus em XP (opcional)
                <input
                  id="impact-xp"
                  type="number"
                  min="0"
                  max="150"
                  value={impactXp}
                  onChange={(event) => setImpactXp(event.target.value)}
                />
              </label>
            </div>

            <label htmlFor="impact-badge">
              Conceder Selo de Competência Transversal (opcional)
              <select
                id="impact-badge"
                value={impactBadge}
                onChange={(event) => setImpactBadge(event.target.value)}
              >
                <option value="">Nenhum selo adicional</option>
                {(competencyBadgeCatalog || []).map((badge) => (
                  <option key={badge.name} value={badge.name}>
                    {badge.name}
                  </option>
                ))}
              </select>
            </label>

            <button type="submit" className="login-submit">
              Registrar Emissão por Impacto Coletivo
            </button>
          </form>
        )}

        {notice && (
          <p className="admin-notice" role="status">
            {notice}
          </p>
        )}
      </section>

      {isDirector && pendingImpactIssuances.length > 0 && (
        <section className="admin-table" aria-labelledby="pending-impact-heading">
          <div className="admin-table-head">
            <b id="pending-impact-heading">
              Emissões por Impacto aguardando aprovação ({pendingImpactIssuances.length})
            </b>
            <span className="count">Alçada Direção de Ensino</span>
          </div>

          {pendingImpactIssuances.map((entry) => (
            <div className="admin-row order-row" key={entry.id}>
              <Sparkles size={18} aria-hidden="true" />
              <span>
                <b>
                  {entry.initiativeTitle} · {entry.studentName}
                </b>
                <small>
                  {entry.impactDescription} · {entry.participantsCount} participantes · Solicitado
                  por {entry.responsible}
                </small>
              </span>
              <strong>
                +{formatCDU(entry.amount)}
                {entry.xpAmount ? ` · +${entry.xpAmount} XP` : ''}
              </strong>
              <div className="order-actions">
                <button
                  type="button"
                  className="approve-btn"
                  onClick={() => onApproveImpact(entry.id)}
                >
                  <Check size={15} aria-hidden="true" /> Aprovar
                </button>
                <button
                  type="button"
                  className="reject-btn"
                  onClick={() => onRejectImpact(entry.id)}
                >
                  <X size={15} aria-hidden="true" /> Recusar
                </button>
              </div>
            </div>
          ))}
        </section>
      )}

      <section className="admin-table" aria-labelledby="impact-audit-heading">
        <div className="admin-table-head">
          <b id="impact-audit-heading">
            Auditoria de Emissões por Impacto Coletivo ({(impactIssuances || []).length})
          </b>
          <span className="count">Registros imutáveis</span>
        </div>

        {(impactIssuances || []).length > 0 ? (
          impactIssuances.map((entry) => (
            <div className="admin-row" key={entry.id}>
              <Award size={18} aria-hidden="true" />
              <span>
                <b>
                  {entry.initiativeTitle} · {entry.studentName}
                </b>
                <small>
                  Motivo: {entry.impactDescription} · {entry.participantsCount} participantes · Por{' '}
                  {entry.responsible} · {formatDateTime(entry.date)}
                  {entry.grantedBadge ? ` · Selo: ${entry.grantedBadge}` : ''}
                </small>
              </span>
              <span className={`status-badge status-${entry.status}`}>
                {ORDER_STATUS_LABELS[entry.status] || entry.status}
              </span>
              <strong>
                +{formatCDU(entry.amount)}
                {entry.xpAmount ? ` · +${entry.xpAmount} XP` : ''}
              </strong>
            </div>
          ))
        ) : (
          <div className="empty-state-box">
            <Info size={16} aria-hidden="true" />
            <span>Nenhuma emissão por Impacto Coletivo registrada.</span>
          </div>
        )}
      </section>
    </>
  );
}
