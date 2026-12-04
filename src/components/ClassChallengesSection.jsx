import { useMemo } from 'react';
import { m } from 'framer-motion';
import {
  Award,
  CheckCircle2,
  Compass,
  Info,
  Lock,
  PartyPopper,
  ShieldCheck,
  Sparkles,
  Sun,
  Users,
  Zap,
} from 'lucide-react';
import TutoringPanel from '../features/class-challenges/TutoringPanel.jsx';

const LEVEL_ICONS = {
  1: Zap,
  2: PartyPopper,
  3: Compass,
  4: Sun,
};

export function computeClassroomStats({
  classroom,
  challenge,
  students,
  missionCompletions,
  tutoringSessions,
  ladderLevels,
}) {
  const members = students.filter((student) => student.classroom === classroom);
  const memberCount = members.length;
  const memberIds = new Set(members.map((student) => student.id));

  const totalXp = members.reduce((sum, student) => sum + (Number(student.xp) || 0), 0);
  const avgXp = memberCount > 0 ? totalXp / memberCount : 0;

  const classMissionsCount = missionCompletions.filter((entry) =>
    memberIds.has(entry.accountId)
  ).length;
  const avgMissions = memberCount > 0 ? classMissionsCount / memberCount : 0;

  const classTutorings = tutoringSessions.filter((entry) => entry.classroom === classroom);
  const approvedTutorings = classTutorings.filter(
    (entry) => !entry.status || entry.status === 'approved'
  );
  const tutoringCount = approvedTutorings.length;
  const avgTutoring = memberCount > 0 ? tutoringCount / memberCount : 0;

  const targetScore = Number(challenge?.targetScore) || 760;
  const collectiveScore = avgXp + avgMissions * 25 + avgTutoring * 35;
  const progressPct = Math.min(100, Math.max(0, Math.round((collectiveScore / targetScore) * 100)));

  const sortedLevels = [...ladderLevels].sort((a, b) => a.threshold - b.threshold);
  const unlockedLevels = sortedLevels.filter((lvl) => progressPct >= lvl.threshold);
  const currentLevel = unlockedLevels[unlockedLevels.length - 1] || null;
  const nextLevel = sortedLevels.find((lvl) => progressPct < lvl.threshold) || null;
  const remainingPct = nextLevel ? Math.max(0, nextLevel.threshold - progressPct) : 0;

  return {
    classroom,
    challenge: challenge || {
      id: `chal-${classroom}`,
      classroom,
      title: 'Jornada Colaborativa 2026',
      description:
        'Média coletiva de engajamento em missões, presença em eventos e sessões de tutoria mútua.',
      period: 'Ciclo Anual 2026',
      targetScore,
    },
    memberCount,
    avgXp: Math.round(avgXp),
    classMissionsCount,
    tutoringCount,
    classTutorings,
    progressPct,
    unlockedLevels,
    currentLevel,
    nextLevel,
    remainingPct,
  };
}

export default function ClassChallengesSection({
  students = [],
  currentStudent,
  classChallenges = [],
  ladderLevels = [],
  missionCompletions = [],
  tutoringSessions = [],
  onRegisterTutoring,
}) {
  const myClassroom = currentStudent?.classroom || students[0]?.classroom || '';

  const activeSummary = useMemo(() => {
    if (!myClassroom) return null;
    const challenge = classChallenges.find((entry) => entry.classroom === myClassroom);
    return computeClassroomStats({
      classroom: myClassroom,
      challenge,
      students,
      missionCompletions,
      tutoringSessions,
      ladderLevels,
    });
  }, [myClassroom, classChallenges, students, missionCompletions, tutoringSessions, ladderLevels]);

  const classmates = useMemo(
    () =>
      students
        .filter((student) => student.classroom === myClassroom && student.id !== currentStudent?.id)
        .sort((a, b) => a.name.localeCompare(b.name)),
    [students, myClassroom, currentStudent?.id]
  );

  const sortedLevels = useMemo(
    () => [...ladderLevels].sort((a, b) => a.level - b.level),
    [ladderLevels]
  );

  if (!activeSummary) {
    return (
      <section className="class-challenges-page" aria-labelledby="turmas-heading">
        <div className="empty-state-box">
          <Info size={16} aria-hidden="true" />
          <span>Nenhuma turma disponível no momento.</span>
        </div>
      </section>
    );
  }

  return (
    <section className="class-challenges-page" aria-labelledby="turmas-heading">
      <div className="page-hero-head">
        <div className="page-hero-main">
          <span className="page-hero-icon" aria-hidden="true">
            <Users size={24} />
          </span>
          <div>
            <h1 id="turmas-heading">Desafios de Turma</h1>
            <p>
              Progresso coletivo pela média da sala — cada conquista individual e cada tutoria
              fortalece todo o grupo.
            </p>
          </div>
        </div>

        <span className="hero-count-pill">
          <Users size={15} aria-hidden="true" />
          <span>
            {activeSummary.classroom} · {activeSummary.memberCount}{' '}
            {activeSummary.memberCount === 1 ? 'estudante' : 'estudantes'}
          </span>
        </span>
      </div>

      <div className="wallet-stack">
        <section className="panel-card" aria-labelledby="class-progress-heading">
          <div className="statement-head">
            <div className="panel-head-main">
              <span className="panel-icon-badge" aria-hidden="true">
                <Award size={20} />
              </span>
              <div>
                <h2 id="class-progress-heading">
                  {activeSummary.classroom} — {activeSummary.challenge.title}
                </h2>
                <p>{activeSummary.challenge.description}</p>
              </div>
            </div>
            <span className="status">
              <i aria-hidden="true" /> Tempo real
            </span>
          </div>

          <div className="class-progress-summary">
            <div className="class-progress-headline">
              <div>
                <span className="eyebrow">{activeSummary.challenge.period.toUpperCase()}</span>
                <div className="class-progress-pct-row">
                  <strong className="class-progress-pct">{activeSummary.progressPct}%</strong>
                  <span className="status-badge status-approved">
                    {activeSummary.currentLevel
                      ? `Nível ${activeSummary.currentLevel.level}: ${activeSummary.currentLevel.title}`
                      : 'Rumo ao Nível 1'}
                  </span>
                </div>
              </div>

              <div className="class-progress-next">
                {activeSummary.nextLevel ? (
                  <>
                    <b>
                      Faltam {activeSummary.remainingPct}% para o Nível{' '}
                      {activeSummary.nextLevel.level}
                    </b>
                    <small>Próxima conquista: {activeSummary.nextLevel.title}</small>
                  </>
                ) : (
                  <>
                    <b>Meta anual máxima alcançada!</b>
                    <small>
                      A turma desbloqueou todos os 4 degraus, incluindo a Viagem para a Praia.
                    </small>
                  </>
                )}
              </div>
            </div>

            <div
              className="class-progress-track-wrap"
              role="progressbar"
              aria-valuenow={activeSummary.progressPct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`Progresso coletivo da turma ${activeSummary.classroom}: ${activeSummary.progressPct}%`}
            >
              <div className="class-progress-track">
                <m.div
                  className="class-progress-fill"
                  initial={{ width: 0 }}
                  animate={{ width: `${activeSummary.progressPct}%` }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                />

                {sortedLevels.map((lvl) => (
                  <span
                    key={lvl.level}
                    className={`class-progress-marker ${
                      activeSummary.progressPct >= lvl.threshold ? 'reached' : ''
                    }`}
                    style={{ left: `${lvl.threshold}%` }}
                    title={`Nível ${lvl.level} (${lvl.threshold}%): ${lvl.title}`}
                  />
                ))}
              </div>

              <div className="class-progress-scale" aria-hidden="true">
                <span>0%</span>
                {sortedLevels.map((lvl) => (
                  <span
                    key={lvl.level}
                    className={`class-scale-mark ${
                      activeSummary.progressPct >= lvl.threshold ? 'reached' : ''
                    }`}
                    style={{ left: `${lvl.threshold}%` }}
                  >
                    {lvl.threshold}%
                  </span>
                ))}
                <span>100%</span>
              </div>
            </div>

            <div className="class-metrics-grid">
              <div className="class-metric-box">
                <small>Média coletiva da turma</small>
                <b>{activeSummary.avgXp} XP</b>
                <span>Calculada pela média da sala</span>
              </div>
              <div className="class-metric-box">
                <small>Sessões de tutoria mútua</small>
                <b>{activeSummary.tutoringCount}</b>
                <span>Apoio entre colegas somado à meta</span>
              </div>
              <div className="class-metric-box">
                <small>Marcos desbloqueados</small>
                <b>
                  {activeSummary.unlockedLevels.length} de {sortedLevels.length}
                </b>
                <span>
                  {activeSummary.unlockedLevels.length === sortedLevels.length
                    ? 'Todos os degraus concluídos'
                    : 'Evolução contínua no ciclo'}
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="panel-card" aria-labelledby="ladder-heading">
          <div className="statement-head">
            <div className="panel-head-main">
              <span className="panel-icon-badge" aria-hidden="true">
                <Sparkles size={20} />
              </span>
              <div>
                <h2 id="ladder-heading">Escada de Conquistas (4 Níveis)</h2>
                <p>
                  Premiação progressiva para celebrar a coesão do grupo até a meta anual máxima
                </p>
              </div>
            </div>
            <span className="count">
              {activeSummary.unlockedLevels.length}/{sortedLevels.length} níveis
            </span>
          </div>

          <ol className="ladder-track">
            {sortedLevels.map((lvl, index) => {
              const Icon = LEVEL_ICONS[lvl.level] || Award;
              const unlocked = activeSummary.progressPct >= lvl.threshold;
              const isNext = activeSummary.nextLevel?.level === lvl.level;
              const missing = Math.max(0, lvl.threshold - activeSummary.progressPct);

              return (
                <li
                  key={lvl.level}
                  className={`ladder-step fade-slide-up ${unlocked ? 'is-unlocked' : ''} ${
                    isNext ? 'is-next' : ''
                  } ${lvl.isAnnualGoal ? 'is-annual-goal' : ''}`}
                >
                  <div className="ladder-node-col" aria-hidden="true">
                    <span className="ladder-node">
                      {unlocked ? (
                        <CheckCircle2 size={18} />
                      ) : isNext ? (
                        <Icon size={18} />
                      ) : (
                        <Lock size={16} />
                      )}
                    </span>
                    {index < sortedLevels.length - 1 && <span className="ladder-connector" />}
                  </div>

                  <div className="ladder-card">
                    <div className="ladder-card-top">
                      <div className="ladder-card-title-group">
                        <span className="mission-badge">
                          {lvl.shortLabel} · {lvl.threshold}%
                        </span>
                        <h3>{lvl.title}</h3>
                      </div>

                      {unlocked ? (
                        <span className="status-badge status-approved">Conquistado</span>
                      ) : isNext ? (
                        <span className="status-badge status-pending">Faltam {missing}%</span>
                      ) : (
                        <span className="ladder-locked-pill">Marco {lvl.threshold}%</span>
                      )}
                    </div>

                    <p className="ladder-card-desc">{lvl.description}</p>

                    <div className="ladder-reward-row">
                      <Icon size={15} aria-hidden="true" />
                      <span>{lvl.reward}</span>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        <TutoringPanel
          myClassroom={myClassroom}
          classmates={classmates}
          classTutorings={activeSummary.classTutorings}
          currentStudentId={currentStudent?.id}
          onRegisterTutoring={onRegisterTutoring}
        />
      </div>

      <p className="rank-privacy">
        <ShieldCheck size={15} aria-hidden="true" /> O progresso coletivo considera apenas a média
        da turma e as sessões de apoio registradas. Desempenho individual, notas e saldo dos colegas
        permanecem privados.
      </p>
    </section>
  );
}
