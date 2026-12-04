import { useMemo, useState } from 'react';
import {
  HeartHandshake,
  Info,
  Lightbulb,
  PlusCircle,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import InitiativeCard, { computeAvgRating } from '../features/initiatives/InitiativeCard.jsx';
import ProposeInitiativeForm from '../features/initiatives/ProposeInitiativeForm.jsx';
import SocialReturnPanel from '../features/initiatives/SocialReturnPanel.jsx';
import { formatCDU } from '../utils/format.js';

const SUB_TABS = ['Projetos da Escola', 'Extrato de Retorno Social', 'Propor Iniciativa'];

export default function InitiativesSection({
  initiatives = [],
  currentStudent,
  competencyBadgeCatalog = [],
  onCreateInitiative,
  onJoinInitiative,
  onSubmitFeedback,
  onOpenSettings,
}) {
  const [subTab, setSubTab] = useState('Projetos da Escola');

  const visibleInitiatives = useMemo(
    () =>
      initiatives.filter(
        (item) => item.status !== 'pendente' || item.leaderId === currentStudent?.id
      ),
    [initiatives, currentStudent?.id]
  );

  const myLedInitiatives = useMemo(
    () => initiatives.filter((item) => item.leaderId === currentStudent?.id),
    [initiatives, currentStudent?.id]
  );

  const socialReturnSummary = useMemo(() => {
    const allFeedbacks = [];
    const timeline = [];
    let totalParticipants = 0;
    let totalReleased = 0;
    let totalGoal = 0;

    for (const item of myLedInitiatives) {
      totalParticipants += (item.participants || []).length;
      totalReleased += Number(item.fundingReleased) || 0;
      totalGoal += Number(item.sponsorshipGoal) || 0;

      for (const fb of item.feedbacks || []) {
        allFeedbacks.push({ ...fb, initiativeTitle: item.title });
        timeline.push({
          id: `tl-fb-${fb.id}`,
          kind: 'feedback',
          date: fb.createdAt,
          title: `Avaliação anônima (${fb.rating}/5) em ${item.title}`,
          detail: fb.comment || 'Participante registrou avaliação positiva sem comentário adicional.',
          rating: fb.rating,
        });
      }

      for (const ms of item.milestones || []) {
        if (ms.released && ms.releasedAt) {
          timeline.push({
            id: `tl-ms-${ms.id}`,
            kind: 'funding',
            date: ms.releasedAt,
            title: `Aporte liberado: +${formatCDU(ms.amount)}`,
            detail: `${item.title} · ${ms.label}`,
          });
        }
      }
    }

    const sortedFeedbacks = [...allFeedbacks].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    const sortedTimeline = [...timeline].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    const { items: evolution } = sortedTimeline.reduce(
      (acc, entry) => {
        if (entry.kind === 'feedback') {
          const nextSum = acc.sum + entry.rating;
          const nextCount = acc.count + 1;
          acc.items.push({ ...entry, runningAvg: (nextSum / nextCount).toFixed(1) });
          return { sum: nextSum, count: nextCount, items: acc.items };
        }
        acc.items.push(entry);
        return acc;
      },
      { sum: 0, count: 0, items: [] }
    );

    return {
      totalParticipants,
      totalReleased,
      totalGoal,
      feedbackCount: allFeedbacks.length,
      avgRating: computeAvgRating(allFeedbacks),
      highlights: sortedFeedbacks.filter((fb) => fb.comment && fb.comment.trim().length > 0),
      evolution: evolution.reverse(),
    };
  }, [myLedInitiatives]);

  return (
    <section className="initiatives-page" aria-labelledby="initiatives-heading">
      <div className="page-hero-head">
        <div className="page-hero-main">
          <span className="page-hero-icon" aria-hidden="true">
            <Lightbulb size={24} />
          </span>
          <div>
            <h1 id="initiatives-heading">Iniciativa e Protagonismo Estudantil</h1>
            <p>
              Participe de projetos liderados por colegas, proponha ações de impacto coletivo e
              acompanhe seu Extrato de Retorno Social.
            </p>
          </div>
        </div>

        <span className="hero-count-pill">
          <Sparkles size={15} aria-hidden="true" />
          <span>
            {visibleInitiatives.length}{' '}
            {visibleInitiatives.length === 1 ? 'iniciativa' : 'iniciativas'}
          </span>
        </span>
      </div>

      <div className="category-pills" role="tablist" aria-label="Seções de iniciativas">
        {SUB_TABS.map((choice) => (
          <button
            key={choice}
            type="button"
            role="tab"
            aria-selected={subTab === choice}
            className={`category-pill ${subTab === choice ? 'active' : ''}`}
            onClick={() => setSubTab(choice)}
          >
            {choice === 'Projetos da Escola' && <Users size={15} aria-hidden="true" />}
            {choice === 'Extrato de Retorno Social' && (
              <HeartHandshake size={15} aria-hidden="true" />
            )}
            {choice === 'Propor Iniciativa' && <PlusCircle size={15} aria-hidden="true" />}
            <span>{choice}</span>
          </button>
        ))}
      </div>

      {subTab === 'Projetos da Escola' && (
        <div className="wallet-stack">
          {visibleInitiatives.length > 0 ? (
            visibleInitiatives.map((item) => (
              <InitiativeCard
                key={item.id}
                item={item}
                currentStudentId={currentStudent?.id}
                onOpenSocialReturn={() => setSubTab('Extrato de Retorno Social')}
                onJoinInitiative={onJoinInitiative}
                onSubmitFeedback={onSubmitFeedback}
              />
            ))
          ) : (
            <div className="empty-state-box">
              <Info size={16} aria-hidden="true" />
              <span>Nenhuma iniciativa cadastrada no momento.</span>
            </div>
          )}
        </div>
      )}

      {subTab === 'Extrato de Retorno Social' && (
        <SocialReturnPanel
          myLedInitiatives={myLedInitiatives}
          socialReturnSummary={socialReturnSummary}
          currentStudent={currentStudent}
          competencyBadgeCatalog={competencyBadgeCatalog}
          onOpenSettings={onOpenSettings}
        />
      )}

      {subTab === 'Propor Iniciativa' && (
        <ProposeInitiativeForm
          onCreateInitiative={onCreateInitiative}
          onCreated={() => setSubTab('Projetos da Escola')}
        />
      )}

      <p className="rank-privacy">
        <ShieldCheck size={15} aria-hidden="true" /> Feedbacks são anonimizados para o líder da
        iniciativa e os selos de competência transversal começam privados até você autorizar a
        exibição pública.
      </p>
    </section>
  );
}
