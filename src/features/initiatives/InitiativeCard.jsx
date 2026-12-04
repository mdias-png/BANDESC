import { useState } from 'react';
import {
  CheckCircle2,
  HeartHandshake,
  Lightbulb,
  MessageSquareQuote,
  Star,
  UserPlus,
} from 'lucide-react';
import { formatCDU } from '../../utils/format.js';

const STATUS_LABELS = {
  pendente: 'Aguardando aprovação',
  aprovada: 'Aprovada',
  em_andamento: 'Em andamento',
  concluida: 'Concluída',
};

export function computeAvgRating(feedbacks = []) {
  if (!feedbacks.length) return 0;
  const total = feedbacks.reduce((sum, item) => sum + (Number(item.rating) || 0), 0);
  return total / feedbacks.length;
}

export default function InitiativeCard({
  item,
  currentStudentId,
  onOpenSocialReturn,
  onJoinInitiative,
  onSubmitFeedback,
}) {
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [feedbackComment, setFeedbackComment] = useState('');

  const isLeader = item.leaderId === currentStudentId;
  const isParticipant = (item.participants || []).includes(currentStudentId);
  const alreadyReviewed = (item.feedbacks || []).some((fb) => fb.authorId === currentStudentId);
  const avgRating = computeAvgRating(item.feedbacks);
  const fundingPct = Math.min(
    100,
    Math.round(
      ((Number(item.fundingReleased) || 0) / Math.max(1, Number(item.sponsorshipGoal))) * 100
    )
  );

  const handleToggleFeedback = () => {
    setFeedbackOpen((prev) => !prev);
    setFeedbackRating(5);
    setFeedbackComment('');
  };

  const handleFeedbackSubmit = (event) => {
    event.preventDefault();
    const result = onSubmitFeedback?.({
      initiativeId: item.id,
      rating: feedbackRating,
      comment: feedbackComment,
    });
    if (result?.success) {
      setFeedbackOpen(false);
      setFeedbackComment('');
      setFeedbackRating(5);
    }
  };

  return (
    <article className="panel-card fade-slide-up">
      <div className="statement-head">
        <div className="panel-head-main">
          <span className="panel-icon-badge" aria-hidden="true">
            <Lightbulb size={20} />
          </span>
          <div>
            <h2>{item.title}</h2>
            <p>
              {item.category} · Liderança: {item.leaderName} ({item.classroom})
            </p>
          </div>
        </div>

        <span
          className={`status-badge ${
            item.status === 'pendente' ? 'status-pending' : 'status-approved'
          }`}
        >
          {STATUS_LABELS[item.status] || item.status}
        </span>
      </div>

      <p className="initiative-description">{item.description}</p>

      <div className="class-metrics-grid">
        <div className="class-metric-box">
          <small>Participantes engajados</small>
          <b>{(item.participants || []).length}</b>
          <span>Estudantes integrados ao projeto</span>
        </div>
        <div className="class-metric-box">
          <small>Avaliação qualitativa</small>
          <b>{item.feedbacks?.length ? `${avgRating.toFixed(1)} / 5` : 'Sem avaliações'}</b>
          <span>
            {item.feedbacks?.length || 0}{' '}
            {(item.feedbacks?.length || 0) === 1 ? 'retorno' : 'retornos'}
          </span>
        </div>
        <div className="class-metric-box">
          <small>Fundo de Patrocínio</small>
          <b>
            {formatCDU(item.fundingReleased || 0)} / {formatCDU(item.sponsorshipGoal)}
          </b>
          <span>{fundingPct}% da meta liberada por etapas</span>
        </div>
      </div>

      <div className="initiative-milestones">
        {(item.milestones || []).map((ms) => {
          const reached =
            (item.participants || []).length >= ms.minParticipants &&
            (item.feedbacks || []).length >= ms.minFeedbacks;
          return (
            <div
              key={ms.id}
              className={`initiative-milestone-pill ${
                ms.released ? 'is-released' : reached ? 'is-ready' : ''
              }`}
            >
              <div className="initiative-milestone-top">
                <b>{ms.label}</b>
                <span>+{formatCDU(ms.amount)}</span>
              </div>
              <small>
                Critério: {ms.minParticipants} participantes · {ms.minFeedbacks}{' '}
                {ms.minFeedbacks === 1 ? 'avaliação' : 'avaliações'}
              </small>
              <span className="initiative-milestone-state">
                {ms.released
                  ? 'Aporte liberado'
                  : reached
                    ? 'Meta atingida · pronta para liberação'
                    : 'Em construção'}
              </span>
            </div>
          );
        })}
      </div>

      <div className="initiative-actions-row">
        {isLeader && (
          <button type="button" className="primary-btn" onClick={onOpenSocialReturn}>
            <HeartHandshake size={15} aria-hidden="true" /> Ver Retorno Social
          </button>
        )}

        {!isLeader && item.status !== 'pendente' && !isParticipant && (
          <button
            type="button"
            className="primary-btn"
            onClick={() => onJoinInitiative?.(item.id)}
          >
            <UserPlus size={15} aria-hidden="true" /> Participar da iniciativa (+10 XP)
          </button>
        )}

        {!isLeader && isParticipant && !alreadyReviewed && (
          <button type="button" className="secondary-btn" onClick={handleToggleFeedback}>
            <MessageSquareQuote size={15} aria-hidden="true" /> Enviar feedback anônimo (+10 XP)
          </button>
        )}

        {!isLeader && isParticipant && alreadyReviewed && (
          <span className="status-badge status-approved">
            <CheckCircle2 size={13} aria-hidden="true" /> Feedback registrado
          </span>
        )}
      </div>

      {feedbackOpen && (
        <form className="initiative-feedback-box" onSubmit={handleFeedbackSubmit}>
          <div className="feedback-box-head">
            <b>Seu retorno qualitativo sobre a iniciativa</b>
            <small>
              Seu comentário chega anonimizado ao estudante líder para fortalecer o senso de
              propósito.
            </small>
          </div>

          <div className="rating-selector" role="radiogroup" aria-label="Nota de 1 a 5">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                className={`category-pill ${feedbackRating === value ? 'active' : ''}`}
                onClick={() => setFeedbackRating(value)}
                aria-pressed={feedbackRating === value}
              >
                <Star size={14} aria-hidden="true" />
                <span>{value}</span>
              </button>
            ))}
          </div>

          <label className="feedback-textarea-label">
            Comentário opcional
            <textarea
              rows={3}
              maxLength={280}
              placeholder="Conte como esta atividade ajudou você ou o grupo…"
              value={feedbackComment}
              onChange={(event) => setFeedbackComment(event.target.value)}
            />
          </label>

          <div className="initiative-actions-row">
            <button type="submit" className="primary-btn">
              Enviar retorno anônimo
            </button>
            <button type="button" className="secondary-btn" onClick={() => setFeedbackOpen(false)}>
              Cancelar
            </button>
          </div>
        </form>
      )}
    </article>
  );
}
