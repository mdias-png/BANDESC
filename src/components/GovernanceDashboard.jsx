import { useMemo, useState } from 'react';
import { m } from 'framer-motion';
import { BarChart3, Building2, Info, Lock, ShieldCheck, TrendingUp } from 'lucide-react';
import IntercampiSections from '../features/governance/IntercampiSections.jsx';

const MIN_GROUP_SIZE = 5;

export default function GovernanceDashboard({
  campuses = [],
  students = [],
  missionCompletions = [],
  tutoringSessions = [],
  canManageNetwork = false,
  onRegisterGrant,
  onRegisterSupportAction,
}) {
  const [groupView, setGroupView] = useState('curso');

  const sortedCampuses = useMemo(
    () =>
      [...campuses].sort(
        (a, b) => (Number(b.engagementIndex) || 0) - (Number(a.engagementIndex) || 0)
      ),
    [campuses]
  );

  const splitIndex = Math.max(1, Math.ceil(sortedCampuses.length / 2));
  const topCampuses = sortedCampuses.slice(0, splitIndex);
  const supportCampuses = sortedCampuses.slice(splitIndex);

  const networkStats = useMemo(() => {
    const count = sortedCampuses.length || 1;
    const avgEngagement = Math.round(
      sortedCampuses.reduce((sum, c) => sum + (Number(c.engagementIndex) || 0), 0) / count
    );
    const avgInfra = Math.round(
      sortedCampuses.reduce((sum, c) => sum + (Number(c.infrastructureIndex) || 0), 0) / count
    );
    const totalStudentsNetwork = sortedCampuses.reduce(
      (sum, c) => sum + (Number(c.enrolledStudents) || 0),
      0
    );
    const totalGrants = sortedCampuses.reduce((sum, c) => sum + (c.grants || []).length, 0);

    const months = ['Set', 'Out', 'Nov', 'Dez'];
    const monthlyNetworkAvg = months.map((month) => {
      const vals = sortedCampuses
        .map((c) => (c.monthlyTrend || []).find((mEntry) => mEntry.month === month)?.engagement)
        .filter((v) => typeof v === 'number');
      const avg = vals.length ? Math.round(vals.reduce((s, v) => s + v, 0) / vals.length) : 0;
      return { month, avg };
    });

    return {
      avgEngagement,
      avgInfra,
      totalStudentsNetwork,
      totalGrants,
      monthlyNetworkAvg,
    };
  }, [sortedCampuses]);

  const aggregatedGroups = useMemo(() => {
    const map = new Map();

    for (const student of students) {
      const key = groupView === 'curso' ? student.course : student.classroom;
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(student);
    }

    return [...map.entries()]
      .map(([label, members]) => {
        const count = members.length;
        if (count < MIN_GROUP_SIZE) {
          return { label, count, suppressed: true };
        }

        const memberIds = new Set(members.map((entry) => entry.id));
        const avgXp = Math.round(
          members.reduce((sum, entry) => sum + (Number(entry.xp) || 0), 0) / count
        );
        const avgAttendance = Math.round(
          members.reduce((sum, entry) => sum + (Number(entry.riskSignals?.attendanceRate) || 90), 0) /
            count
        );
        const missionsDone = missionCompletions.filter((c) => memberIds.has(c.accountId)).length;
        const classSet = new Set(members.map((entry) => entry.classroom));
        const tutoringCount = tutoringSessions.filter((t) => classSet.has(t.classroom)).length;

        return {
          label,
          count,
          suppressed: false,
          avgXp,
          avgAttendance,
          missionsDone,
          tutoringCount,
        };
      })
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [students, groupView, missionCompletions, tutoringSessions]);

  return (
    <div className="teacher-stack">
      {!canManageNetwork && (
        <div className="empty-state-box">
          <Info size={16} aria-hidden="true" />
          <span>
            Modo consulta (Direção de Ensino): você acompanha os indicadores agregados da rede,
            enquanto o registro de aportes intercampi e ações sistêmicas é exclusivo da Reitoria
            (SIAPE 900005).
          </span>
        </div>
      )}

      <div className="admin-stats">
        <div>
          <small>Engajamento médio da rede</small>
          <b>{networkStats.avgEngagement}%</b>
        </div>
        <div>
          <small>Estudantes na rede ({sortedCampuses.length} campi)</small>
          <b>{networkStats.totalStudentsNetwork.toLocaleString('pt-BR')}</b>
        </div>
        <div>
          <small>Índice médio de infraestrutura</small>
          <b>{networkStats.avgInfra}%</b>
        </div>
        <div>
          <small>Aportes de excelência</small>
          <b>{networkStats.totalGrants}</b>
        </div>
      </div>

      <section className="panel-card" aria-labelledby="network-health-heading">
        <div className="statement-head">
          <div className="panel-head-main">
            <span className="panel-icon-badge" aria-hidden="true">
              <TrendingUp size={20} />
            </span>
            <div>
              <h2 id="network-health-heading">Painel de Inteligência de Dados — Saúde da Rede</h2>
              <p>
                Tendência agregada de engajamento intercampi nos últimos 4 meses (sem dados
                individuais)
              </p>
            </div>
          </div>
          <span className="count">Privacidade LGPD · N ≥ {MIN_GROUP_SIZE}</span>
        </div>

        <div className="network-trend-grid">
          {networkStats.monthlyNetworkAvg.map((point) => (
            <div className="network-trend-bar-card" key={point.month}>
              <div className="network-trend-bar-track" aria-hidden="true">
                <m.div
                  className="network-trend-bar-fill"
                  initial={{ height: 0 }}
                  animate={{ height: `${point.avg}%` }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                />
              </div>
              <strong>{point.avg}%</strong>
              <small>{point.month}</small>
            </div>
          ))}
        </div>
      </section>

      <IntercampiSections
        topCampuses={topCampuses}
        supportCampuses={supportCampuses}
        canManageNetwork={canManageNetwork}
        onRegisterGrant={onRegisterGrant}
        onRegisterSupportAction={onRegisterSupportAction}
      />

      <section className="panel-card" aria-labelledby="grouped-privacy-heading">
        <div className="statement-head">
          <div className="panel-head-main">
            <span className="panel-icon-badge" aria-hidden="true">
              <BarChart3 size={20} />
            </span>
            <div>
              <h2 id="grouped-privacy-heading">
                Indicadores Agregados por Agrupamento (Mínimo N = {MIN_GROUP_SIZE})
              </h2>
              <p>
                Agrupamentos com menos de {MIN_GROUP_SIZE} estudantes são ocultados automaticamente
                para evitar identificação indireta
              </p>
            </div>
          </div>

          <div className="category-pills governance-pills" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={groupView === 'curso'}
              className={`category-pill ${groupView === 'curso' ? 'active' : ''}`}
              onClick={() => setGroupView('curso')}
            >
              <Building2 size={14} aria-hidden="true" />
              <span>Por Curso</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={groupView === 'turma'}
              className={`category-pill ${groupView === 'turma' ? 'active' : ''}`}
              onClick={() => setGroupView('turma')}
            >
              <Lock size={14} aria-hidden="true" />
              <span>Por Turma</span>
            </button>
          </div>
        </div>

        <div className="list-rows">
          {aggregatedGroups.map((group) => (
            <div className="list-row" key={group.label}>
              <span
                className={`tx-icon ${group.suppressed ? 'reserve' : 'credit'}`}
                aria-hidden="true"
              >
                {group.suppressed ? <Lock size={16} /> : <BarChart3 size={16} />}
              </span>
              <div className="tx-desc">
                <b>{group.label}</b>
                {group.suppressed ? (
                  <small>
                    Agrupamento protegido por privacidade ({group.count} estudantes &lt; mínimo{' '}
                    {MIN_GROUP_SIZE}). Consulte a visão consolidada por Curso.
                  </small>
                ) : (
                  <small>
                    {group.count} estudantes · Presença média: {group.avgAttendance}% ·{' '}
                    {group.tutoringCount} tutorias mútuas · {group.missionsDone} missões concluídas
                  </small>
                )}
              </div>

              {group.suppressed ? (
                <span className="status-badge status-pending">
                  Protegido (N &lt; {MIN_GROUP_SIZE})
                </span>
              ) : (
                <strong>Média {group.avgXp} XP</strong>
              )}
            </div>
          ))}
        </div>

        {groupView === 'turma' && (
          <div className="empty-state-box">
            <Info size={16} aria-hidden="true" />
            <span>
              Na massa de demonstração, cada turma possui 2 ou 3 estudantes. Por segurança LGPD, a
              regra N ≥ {MIN_GROUP_SIZE} oculta automaticamente os indicadores por turma e libera
              apenas agrupamentos com 5 ou mais estudantes (como na visão &ldquo;Por Curso&rdquo; e
              na rede Intercampi).
            </span>
          </div>
        )}
      </section>

      <p className="rank-privacy">
        <ShieldCheck size={15} aria-hidden="true" /> Painel gerencial estritamente agregado: nenhum
        nome, matrícula, saldo ou alerta individual de estudante é exibido para Reitoria ou
        Diretores.
      </p>
    </div>
  );
}
