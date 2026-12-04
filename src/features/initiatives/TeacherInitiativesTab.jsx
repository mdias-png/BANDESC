import { Check, CheckCircle2, Info } from 'lucide-react';
import { formatCDU } from '../../utils/format.js';

const INITIATIVE_STATUS_LABELS = {
  pendente: 'Pendente',
  aprovada: 'Aprovada',
  em_andamento: 'Em andamento',
  concluida: 'Concluída',
};

export default function TeacherInitiativesTab({
  isDirector,
  initiatives,
  activeInitiativesCount,
  pendingInitiativesCount,
  fundRemaining,
  fundReleasedTotal,
  onApproveInitiative,
  onCompleteInitiative,
  onReleaseMilestone,
}) {
  return (
    <div className="teacher-stack">
      <div className="admin-stats">
        <div>
          <small>Saldo do Fundo</small>
          <b>{formatCDU(fundRemaining)}</b>
        </div>
        <div>
          <small>Aportes liberados</small>
          <b>{formatCDU(fundReleasedTotal)}</b>
        </div>
        <div>
          <small>Iniciativas ativas</small>
          <b>{activeInitiativesCount}</b>
        </div>
        <div>
          <small>Aguardando aprovação</small>
          <b>{pendingInitiativesCount}</b>
        </div>
      </div>

      {!isDirector && (
        <div className="empty-state-box">
          <Info size={16} aria-hidden="true" />
          <span>
            Visualização consultiva: a aprovação de projetos e a liberação de aportes do Fundo de
            Patrocínio são exclusivas da Direção de Ensino (SIAPE 900002).
          </span>
        </div>
      )}

      {(initiatives || []).map((item) => {
        const participantsCount = (item.participants || []).length;
        const feedbacksCount = (item.feedbacks || []).length;
        const avgRating = feedbacksCount
          ? (
              item.feedbacks.reduce((s, f) => s + (Number(f.rating) || 0), 0) / feedbacksCount
            ).toFixed(1)
          : '—';

        return (
          <section className="admin-table" key={item.id}>
            <div className="admin-table-head">
              <div>
                <b>{item.title}</b>
                <small className="initiative-admin-sub">
                  {item.category} · Líder: {item.leaderName} ({item.classroom}) ·{' '}
                  {participantsCount} participantes · Avaliação média: {avgRating}
                </small>
              </div>

              <div className="order-actions">
                <span
                  className={`status-badge ${
                    item.status === 'pendente' ? 'status-pending' : 'status-approved'
                  }`}
                >
                  {INITIATIVE_STATUS_LABELS[item.status] || item.status}
                </span>

                {isDirector && item.status === 'pendente' && (
                  <button
                    type="button"
                    className="approve-btn"
                    onClick={() => onApproveInitiative(item.id)}
                  >
                    <Check size={15} aria-hidden="true" /> Aprovar iniciativa
                  </button>
                )}

                {isDirector && item.status === 'em_andamento' && (
                  <button
                    type="button"
                    className="secondary-btn"
                    onClick={() => onCompleteInitiative(item.id)}
                  >
                    <CheckCircle2 size={14} aria-hidden="true" /> Concluir projeto
                  </button>
                )}
              </div>
            </div>

            <p className="initiative-description">{item.description}</p>

            <div className="initiative-milestones">
              {(item.milestones || []).map((ms) => {
                const criteriaMet =
                  participantsCount >= ms.minParticipants && feedbacksCount >= ms.minFeedbacks;
                return (
                  <div
                    key={ms.id}
                    className={`initiative-milestone-pill ${
                      ms.released ? 'is-released' : criteriaMet ? 'is-ready' : ''
                    }`}
                  >
                    <div className="initiative-milestone-top">
                      <b>{ms.label}</b>
                      <span>+{formatCDU(ms.amount)}</span>
                    </div>
                    <small>
                      Critério: {ms.minParticipants} participantes · {ms.minFeedbacks} avaliações
                    </small>

                    {ms.released ? (
                      <span className="initiative-milestone-state">
                        Liberado por {ms.releasedBy || 'Direção de Ensino'}
                      </span>
                    ) : isDirector && item.status !== 'pendente' && criteriaMet ? (
                      <button
                        type="button"
                        className="approve-btn milestone-release-btn"
                        onClick={() => onReleaseMilestone(item.id, ms.id)}
                      >
                        <Check size={14} aria-hidden="true" /> Liberar aporte (+
                        {formatCDU(ms.amount)})
                      </button>
                    ) : (
                      <span className="initiative-milestone-state">
                        {item.status === 'pendente'
                          ? 'Aguarda aprovação da iniciativa'
                          : criteriaMet
                            ? 'Critério atingido · aguarda Direção de Ensino'
                            : 'Engajamento em progresso'}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
