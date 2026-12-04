import {
  Award,
  HeartHandshake,
  Info,
  MessageSquareQuote,
  Settings,
  Star,
  TrendingUp,
} from 'lucide-react';
import { formatCDU, formatDateTime } from '../../utils/format.js';

export default function SocialReturnPanel({
  myLedInitiatives,
  socialReturnSummary,
  currentStudent,
  competencyBadgeCatalog,
  onOpenSettings,
}) {
  const earnedBadges = currentStudent?.competencyBadges || [];

  return (
    <div className="wallet-stack">
      <section className="panel-card" aria-labelledby="social-return-heading">
        <div className="statement-head">
          <div className="panel-head-main">
            <span className="panel-icon-badge" aria-hidden="true">
              <HeartHandshake size={20} />
            </span>
            <div>
              <h2 id="social-return-heading">Extrato de Retorno Social</h2>
              <p>
                Relatório qualitativo construído a partir dos feedbacks anonimizados dos
                participantes das suas iniciativas
              </p>
            </div>
          </div>
          <span className="count">
            {myLedInitiatives.length}{' '}
            {myLedInitiatives.length === 1 ? 'projeto liderado' : 'projetos liderados'}
          </span>
        </div>

        {myLedInitiatives.length > 0 ? (
          <>
            <div className="class-metrics-grid">
              <div className="class-metric-box">
                <small>Estudantes impactados</small>
                <b>{socialReturnSummary.totalParticipants}</b>
                <span>Participações somadas nas suas ações</span>
              </div>
              <div className="class-metric-box">
                <small>Média de retorno social</small>
                <b>
                  {socialReturnSummary.feedbackCount > 0
                    ? `${socialReturnSummary.avgRating.toFixed(1)} / 5`
                    : '—'}
                </b>
                <span>
                  Baseado em {socialReturnSummary.feedbackCount}{' '}
                  {socialReturnSummary.feedbackCount === 1 ? 'avaliação' : 'avaliações'}
                </span>
              </div>
              <div className="class-metric-box">
                <small>Patrocínio recebido</small>
                <b>{formatCDU(socialReturnSummary.totalReleased)}</b>
                <span>De {formatCDU(socialReturnSummary.totalGoal)} previstos em metas</span>
              </div>
            </div>

            <div className="section-heading">
              <div>
                <h2>Trechos de destaque (anonimizados)</h2>
                <p>Depoimentos dos colegas que participaram das suas atividades</p>
              </div>
            </div>

            {socialReturnSummary.highlights.length > 0 ? (
              <div className="social-quotes-grid">
                {socialReturnSummary.highlights.map((fb) => (
                  <blockquote className="social-quote-card" key={fb.id}>
                    <div className="social-quote-head">
                      <span className="mission-badge">{fb.initiativeTitle}</span>
                      <span className="status-badge status-approved">
                        <Star size={12} aria-hidden="true" /> {fb.rating}/5
                      </span>
                    </div>
                    <p>&ldquo;{fb.comment}&rdquo;</p>
                    <footer>
                      <span>Participante anônimo</span>
                      <span>{formatDateTime(fb.createdAt)}</span>
                    </footer>
                  </blockquote>
                ))}
              </div>
            ) : (
              <div className="empty-state-box">
                <Info size={16} aria-hidden="true" />
                <span>
                  Os comentários qualitativos dos participantes aparecerão aqui assim que forem
                  enviados.
                </span>
              </div>
            )}

            <div className="section-heading">
              <div>
                <h2>Evolução ao longo do tempo</h2>
                <p>Linha do tempo de retornos recebidos e aportes liberados</p>
              </div>
            </div>

            {socialReturnSummary.evolution.length > 0 ? (
              <div className="list-rows">
                {socialReturnSummary.evolution.map((entry) => (
                  <div className="list-row" key={entry.id}>
                    <span
                      className={`tx-icon ${entry.kind === 'funding' ? 'credit' : 'release'}`}
                      aria-hidden="true"
                    >
                      {entry.kind === 'funding' ? (
                        <TrendingUp size={16} />
                      ) : (
                        <MessageSquareQuote size={16} />
                      )}
                    </span>
                    <div className="tx-desc">
                      <b>{entry.title}</b>
                      <small>
                        {entry.detail} · {formatDateTime(entry.date)}
                      </small>
                    </div>
                    {entry.runningAvg && (
                      <span className="count">Média acumulada: {entry.runningAvg}</span>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state-box">
                <Info size={16} aria-hidden="true" />
                <span>Ainda não há marcos registrados na linha do tempo.</span>
              </div>
            )}
          </>
        ) : (
          <div className="empty-state-box">
            <Info size={16} aria-hidden="true" />
            <span>
              Você ainda não lidera uma iniciativa. Proponha um projeto na aba &ldquo;Propor
              Iniciativa&rdquo; para acompanhar seu Extrato de Retorno Social aqui.
            </span>
          </div>
        )}
      </section>

      <section className="panel-card" aria-labelledby="badges-summary-heading">
        <div className="statement-head">
          <div className="panel-head-main">
            <span className="panel-icon-badge" aria-hidden="true">
              <Award size={20} />
            </span>
            <div>
              <h2 id="badges-summary-heading">Selos de Competência Transversal</h2>
              <p>
                Visibilidade atual:{' '}
                <b>
                  {currentStudent?.showBadgesPublicly ? 'Pública (opt-in ativo)' : 'Privada (padrão)'}
                </b>
              </p>
            </div>
          </div>
          {onOpenSettings && (
            <button type="button" className="secondary-btn" onClick={onOpenSettings}>
              <Settings size={14} aria-hidden="true" /> Privacidade
            </button>
          )}
        </div>

        <div className="competency-badges-grid">
          {competencyBadgeCatalog.map((badge) => {
            const hasBadge = earnedBadges.includes(badge.name);
            return (
              <div
                key={badge.name}
                className={`competency-badge-card ${hasBadge ? 'is-earned' : ''}`}
              >
                <div className="competency-badge-top">
                  <span className="competency-badge-icon" aria-hidden="true">
                    <Award size={18} />
                  </span>
                  <span className={`status-badge ${hasBadge ? 'status-approved' : 'status-pending'}`}>
                    {hasBadge ? 'Conquistado' : 'Em jornada'}
                  </span>
                </div>
                <h3>{badge.name}</h3>
                <p>{badge.description}</p>
                <small>Critério: {badge.criteria}</small>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
