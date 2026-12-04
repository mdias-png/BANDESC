import { useEffect, useMemo, useState } from 'react';
import { m } from 'framer-motion';
import { Award, Crown, Info, Medal, Settings, ShieldCheck, Star, Trophy } from 'lucide-react';
import RankingProfileModal from '../features/ranking/RankingProfileModal.jsx';
import PhotoAvatar from './PhotoAvatar.jsx';

const FILTER_TABS = ['Geral', 'Cursos', 'Turmas', 'Minha Sala'];

function getPublicDisplayName(student) {
  if (!student) return 'Estudante';
  return student.usarApelidoNoRanking ? student.nickname || student.name : student.name;
}

function getPositionMessage(ownIndex, xpToNext) {
  if (ownIndex === 0) {
    return 'Você está na liderança deste ranking!';
  }
  if (ownIndex <= 2) {
    return xpToNext > 0
      ? `Continue assim! Você está entre os melhores! Faltam ${xpToNext} XP para o ${ownIndex}º lugar.`
      : 'Continue assim! Você está entre os melhores!';
  }
  if (ownIndex < 10) {
    return xpToNext > 0
      ? `Continue participando para subir no ranking! Faltam ${xpToNext} XP para o ${ownIndex}º lugar.`
      : 'Continue participando para subir no ranking!';
  }
  return 'Continue participando de missões e eventos para entrar no Top 10!';
}

export default function RankingPanel({
  students = [],
  selfId,
  embedded = false,
  onOpenSettings = null,
}) {
  const self = useMemo(
    () => students.find((student) => student.id === selfId) || students[0] || null,
    [students, selfId]
  );

  const courses = useMemo(
    () => [...new Set(students.map((student) => student.course))],
    [students]
  );
  const classrooms = useMemo(
    () => [...new Set(students.map((student) => student.classroom))].sort(),
    [students]
  );

  const [filter, setFilter] = useState('Geral');
  const [selectedCourse, setSelectedCourse] = useState(self?.course || courses[0] || '');
  const [selectedClassroom, setSelectedClassroom] = useState(
    self?.classroom || classrooms[0] || ''
  );
  const [selectedStudent, setSelectedStudent] = useState(null);

  useEffect(() => {
    if (!selectedStudent) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setSelectedStudent(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedStudent]);

  const rankedAll = useMemo(() => {
    const activeCourse = selectedCourse || self?.course || courses[0];
    const activeClassroom = selectedClassroom || self?.classroom || classrooms[0];

    return [...students]
      .filter((student) => student.rankingOptIn)
      .filter((student) => {
        if (filter === 'Cursos') return student.course === activeCourse;
        if (filter === 'Turmas') return student.classroom === activeClassroom;
        if (filter === 'Minha Sala') return self ? student.classroom === self.classroom : true;
        return true;
      })
      .sort((a, b) => b.xp - a.xp);
  }, [students, filter, selectedCourse, selectedClassroom, self, courses, classrooms]);

  const topList = rankedAll.slice(0, 10);
  const firstPlace = topList[0] || null;
  const runnersUp = topList.slice(1, 3);
  const others = topList.slice(3);
  const maxXp = Math.max(1, firstPlace?.xp || 1);
  const ownIndex = self ? rankedAll.findIndex((student) => student.id === self.id) : -1;
  const studentAbove = ownIndex > 0 ? rankedAll[ownIndex - 1] : null;
  const xpToNext = studentAbove ? Math.max(0, studentAbove.xp - (self?.xp ?? 0)) : 0;

  return (
    <section
      className={embedded ? 'ranking-panel ranking-embedded' : 'ranking-page'}
      aria-labelledby="ranking-heading"
    >
      {embedded ? (
        <div className="ranking-intro">
          <span className="rank-icon" aria-hidden="true">
            <Trophy size={22} />
          </span>
          <div>
            <h2 id="ranking-heading">Ranking de Engajamento</h2>
            <p>Classificação por XP (Top 10). Saldo, patrimônio e notas são privados.</p>
          </div>
        </div>
      ) : (
        <div className="page-hero-head">
          <div className="page-hero-main">
            <span className="page-hero-icon" aria-hidden="true">
              <Trophy size={24} />
            </span>
            <div>
              <h1 id="ranking-heading">Ranking de Engajamento</h1>
              <p>Classificação por XP (Top 10). Saldo, patrimônio e notas são privados.</p>
            </div>
          </div>
        </div>
      )}

      <div className="ranking-filters-bar">
        <div className="category-pills ranking-pills" role="tablist" aria-label="Filtros do ranking">
          {FILTER_TABS.map((choice) => (
            <button
              key={choice}
              type="button"
              role="tab"
              aria-selected={filter === choice}
              className={`category-pill ${filter === choice ? 'active' : ''}`}
              onClick={() => setFilter(choice)}
            >
              {choice}
            </button>
          ))}
        </div>

        {filter === 'Cursos' && courses.length > 0 && (
          <div className="rank-subfilter">
            <label htmlFor="rank-course-select">Curso:</label>
            <select
              id="rank-course-select"
              value={selectedCourse}
              onChange={(event) => setSelectedCourse(event.target.value)}
            >
              {courses.map((course) => (
                <option key={course} value={course}>
                  {course}
                </option>
              ))}
            </select>
          </div>
        )}

        {filter === 'Turmas' && classrooms.length > 0 && (
          <div className="rank-subfilter">
            <label htmlFor="rank-classroom-select">Turma:</label>
            <select
              id="rank-classroom-select"
              value={selectedClassroom}
              onChange={(event) => setSelectedClassroom(event.target.value)}
            >
              {classrooms.map((classroom) => (
                <option key={classroom} value={classroom}>
                  {classroom}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {topList.length === 0 ? (
        <div className="ranking-empty-card">
          <div className="empty-state-box">
            <Info size={16} aria-hidden="true" />
            <span>Nenhum estudante optou por participar do ranking neste filtro.</span>
          </div>
        </div>
      ) : (
        <div className="ranking-board">
          {firstPlace && (
            <m.button
              type="button"
              className="ranking-champion-card fade-slide-up"
              onClick={() => setSelectedStudent(firstPlace)}
              aria-label={`1º lugar: ${getPublicDisplayName(firstPlace)}, ${firstPlace.xp} XP. Ver perfil`}
            >
              <div className="champion-banner" aria-hidden="true" />
              <div className="champion-body">
                <div className="champion-avatar-wrap">
                  <PhotoAvatar student={firstPlace} size="champion-avatar" publicMode />
                  <span className="champion-crown-badge" aria-hidden="true">
                    <Crown size={15} />
                  </span>
                </div>

                <h3>{getPublicDisplayName(firstPlace)}</h3>
                <p>
                  {firstPlace.course} · {firstPlace.classroom}
                </p>
                <strong className="champion-xp">{firstPlace.xp} XP</strong>

                <span className="champion-place-pill">
                  <Trophy size={13} aria-hidden="true" />
                  <span>1º Lugar</span>
                </span>

                {firstPlace.showBadgesPublicly && (firstPlace.competencyBadges || []).length > 0 && (
                  <div className="achievements-list public-inline-badges">
                    {firstPlace.competencyBadges.map((badge) => (
                      <span className="competency-pill-public" key={badge}>
                        <Award size={12} aria-hidden="true" />
                        <span>{badge}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </m.button>
          )}

          {runnersUp.length > 0 && (
            <div className="runners-grid">
              {runnersUp.map((student, idx) => {
                const place = idx + 2;
                const publicName = getPublicDisplayName(student);
                return (
                  <m.button
                    type="button"
                    key={student.id}
                    className={`runner-card place-${place} ${student.id === self?.id ? 'is-self' : ''}`}
                    onClick={() => setSelectedStudent(student)}
                    aria-label={`${place}º lugar: ${publicName}, ${student.xp} XP. Ver perfil`}
                  >
                    <PhotoAvatar student={student} size="podium-avatar" publicMode />
                    <div className="runner-info">
                      <span className="runner-place">
                        <Medal size={13} aria-hidden="true" />
                        <span>{place}º Lugar</span>
                      </span>
                      <b>{publicName}</b>
                      <small>
                        {student.course} · {student.classroom}
                      </small>
                    </div>
                    <strong>{student.xp} XP</strong>
                  </m.button>
                );
              })}
            </div>
          )}

          {others.length > 0 && (
            <div className="rank-list-card">
              <div className="rank-list">
                {others.map((student, index) => {
                  const barWidth = Math.min(
                    100,
                    Math.max(12, Math.round((student.xp / maxXp) * 100))
                  );
                  const publicName = getPublicDisplayName(student);
                  return (
                    <m.button
                      type="button"
                      className={`rank-row ${student.id === self?.id ? 'is-self' : ''}`}
                      key={student.id}
                      onClick={() => setSelectedStudent(student)}
                    >
                      <span className="rank-number">{index + 4}º</span>
                      <PhotoAvatar student={student} size="rank-avatar" publicMode />
                      <div className="rank-name">
                        <b>{publicName}</b>
                        <small>
                          {student.course} · {student.classroom}
                        </small>
                        <span className="rank-bar" aria-hidden="true">
                          <span style={{ width: `${barWidth}%` }} />
                        </span>
                      </div>
                      <strong>{student.xp} XP</strong>
                    </m.button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {self && (
        <div className="my-rank-banner">
          <div className="my-rank-avatar-group">
            <PhotoAvatar student={self} size="rank-avatar" publicMode />
            <span className="my-rank-star" aria-hidden="true">
              <Star size={11} />
            </span>
          </div>

          <div className="my-rank-copy">
            {!self.rankingOptIn ? (
              <>
                <b>Participação no ranking desativada</b>
                <small>
                  Ative o opt-in em Configurações para aparecer na classificação por XP.
                </small>
              </>
            ) : ownIndex === -1 ? (
              <>
                <b>Fora deste recorte de filtro</b>
                <small>
                  Sua turma atual é {self.classroom}. Selecione &ldquo;Geral&rdquo; ou &ldquo;Minha
                  Sala&rdquo; para ver sua posição.
                </small>
              </>
            ) : (
              <>
                <b>Sua posição: Nº {ownIndex + 1}</b>
                <small>{getPositionMessage(ownIndex, xpToNext)}</small>
              </>
            )}
          </div>

          <div className="my-rank-right">
            {!self.rankingOptIn && onOpenSettings && (
              <button
                type="button"
                className="secondary-btn my-rank-settings-btn"
                onClick={onOpenSettings}
              >
                <Settings size={14} aria-hidden="true" />
                <span>Configurações</span>
              </button>
            )}
            <strong>{self.xp} XP</strong>
          </div>
        </div>
      )}

      <RankingProfileModal
        student={selectedStudent}
        displayName={getPublicDisplayName(selectedStudent)}
        onClose={() => setSelectedStudent(null)}
      />

      <p className="rank-privacy">
        <ShieldCheck size={15} aria-hidden="true" /> Apenas engajamento (XP) é público por opt-in;
        dados financeiros e acadêmicos permanecem privados.
      </p>
    </section>
  );
}
