import { Check, Handshake, Info, Trophy, X } from 'lucide-react';
import { formatDateTime } from '../../utils/format.js';

export default function TeacherClassesTab({
  pendingTutoringSessions,
  allClassroomSummaries,
  onApproveTutoring,
  onRejectTutoring,
}) {
  return (
    <div className="teacher-stack">
      <section className="admin-table" aria-labelledby="pending-tutoring-heading">
        <div className="admin-table-head">
          <b id="pending-tutoring-heading">
            Validação de Tutoria Mútua ({pendingTutoringSessions.length} pendentes)
          </b>
          <span className="count">Evita auto-declaração sem conferência</span>
        </div>

        {pendingTutoringSessions.length > 0 ? (
          pendingTutoringSessions.map((session) => (
            <div className="admin-row order-row" key={session.id}>
              <Handshake size={18} aria-hidden="true" />
              <span>
                <b>
                  {session.classroom} · {session.topic}
                </b>
                <small>
                  Tutor: {session.tutorName} · Colega apoiado: {session.supportedStudentName} ·{' '}
                  {formatDateTime(session.createdAt)}
                </small>
              </span>
              <span className="status-badge status-pending">Pendente</span>
              <div className="order-actions">
                <button
                  type="button"
                  className="approve-btn"
                  onClick={() => onApproveTutoring(session.id)}
                >
                  <Check size={15} aria-hidden="true" /> Validar (+15 XP)
                </button>
                <button
                  type="button"
                  className="reject-btn"
                  onClick={() => onRejectTutoring(session.id)}
                >
                  <X size={15} aria-hidden="true" /> Recusar
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="empty-state-box">
            <Info size={16} aria-hidden="true" />
            <span>Nenhuma sessão de tutoria aguardando validação no momento.</span>
          </div>
        )}
      </section>

      <section className="panel-card" aria-labelledby="teacher-classes-heading">
        <div className="statement-head">
          <div className="panel-head-main">
            <span className="panel-icon-badge" aria-hidden="true">
              <Trophy size={20} />
            </span>
            <div>
              <h2 id="teacher-classes-heading">
                Desafios de Turma &amp; Escada de Conquistas (Tempo Real)
              </h2>
              <p>
                Progresso coletivo pela média de cada sala (60% → 70% → 80% → 90% até a Viagem para a
                Praia)
              </p>
            </div>
          </div>
          <span className="count">{allClassroomSummaries.length} turmas</span>
        </div>

        <div className="class-overview-list">
          {allClassroomSummaries.map((item) => (
            <div className="class-overview-row" key={item.classroom}>
              <div className="class-overview-info">
                <div className="class-overview-title-row">
                  <b>{item.classroom}</b>
                  <span className="mission-badge">
                    {item.currentLevel
                      ? `Nível ${item.currentLevel.level}: ${item.currentLevel.title}`
                      : 'Rumo ao Nível 1'}
                  </span>
                </div>
                <small>
                  {item.memberCount} estudantes · Média {item.avgXp} XP · {item.tutoringCount}{' '}
                  {item.tutoringCount === 1 ? 'tutoria validada' : 'tutorias validadas'}
                  {item.nextLevel
                    ? ` · Faltam ${item.remainingPct}% para ${item.nextLevel.title}`
                    : ' · Meta anual máxima alcançada!'}
                </small>
                <span className="rank-bar" aria-hidden="true">
                  <span style={{ width: `${item.progressPct}%` }} />
                </span>
              </div>
              <strong>{item.progressPct}%</strong>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
