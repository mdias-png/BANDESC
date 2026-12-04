import { useState } from 'react';
import { Award, HeartHandshake, PlusCircle, Wrench } from 'lucide-react';
import { formatDateTime } from '../../utils/format.js';

export default function IntercampiSections({
  topCampuses,
  supportCampuses,
  canManageNetwork,
  onRegisterGrant,
  onRegisterSupportAction,
}) {
  const [grantCampusId, setGrantCampusId] = useState(topCampuses[0]?.id || '');
  const [grantType, setGrantType] = useState('Recurso Financeiro');
  const [grantTitle, setGrantTitle] = useState('');
  const [grantValue, setGrantValue] = useState('');
  const [grantNote, setGrantNote] = useState('');

  const [supportCampusId, setSupportCampusId] = useState(supportCampuses[0]?.id || '');
  const [supportFocus, setSupportFocus] = useState('Infraestrutura e Conectividade');
  const [supportDesc, setSupportDesc] = useState('');

  const handleGrantSubmit = (event) => {
    event.preventDefault();
    const result = onRegisterGrant?.({
      campusId: grantCampusId || topCampuses[0]?.id,
      type: grantType,
      title: grantTitle,
      valueLabel: grantValue,
      note: grantNote,
    });
    if (result?.success) {
      setGrantTitle('');
      setGrantValue('');
      setGrantNote('');
    }
  };

  const handleSupportSubmit = (event) => {
    event.preventDefault();
    const result = onRegisterSupportAction?.({
      campusId: supportCampusId || supportCampuses[0]?.id,
      focusArea: supportFocus,
      description: supportDesc,
    });
    if (result?.success) {
      setSupportDesc('');
    }
  };

  return (
    <>
      <section className="panel-card" aria-labelledby="intercampi-top-heading">
        <div className="statement-head">
          <div className="panel-head-main">
            <span className="panel-icon-badge" aria-hidden="true">
              <Award size={20} />
            </span>
            <div>
              <h2 id="intercampi-top-heading">
                Competição Intercampi · O Topo (Incentivo de Excelência)
              </h2>
              <p>
                Campi líderes em engajamento colaborativo recebem aportes de recursos financeiros e
                materiais
              </p>
            </div>
          </div>
          <span className="status-badge status-approved">Incentivo de Excelência</span>
        </div>

        <div className="campus-cards-grid">
          {topCampuses.map((campus, index) => (
            <article className="campus-card is-top" key={campus.id}>
              <div className="campus-card-head">
                <div>
                  <span className="mission-badge">
                    {index + 1}º destaque · {campus.city}
                  </span>
                  <h3>{campus.name}</h3>
                </div>
                <strong className="campus-score">{campus.engagementIndex}%</strong>
              </div>

              <span className="rank-bar" aria-hidden="true">
                <span style={{ width: `${campus.engagementIndex}%` }} />
              </span>

              <div className="campus-meta-row">
                <small>{campus.enrolledStudents} estudantes</small>
                <small>Infraestrutura: {campus.infrastructureIndex}%</small>
                <small>{campus.activeInitiativesCount} iniciativas ativas</small>
              </div>

              <div className="campus-records-list">
                <b>Aportes registrados ({(campus.grants || []).length})</b>
                {(campus.grants || []).length > 0 ? (
                  campus.grants.map((grant) => (
                    <div className="campus-record-item" key={grant.id}>
                      <div>
                        <strong>
                          {grant.type}: {grant.title}
                        </strong>
                        <small>
                          {grant.valueLabel} · {grant.note} · {formatDateTime(grant.date)}
                        </small>
                      </div>
                    </div>
                  ))
                ) : (
                  <small>Nenhum aporte registrado ainda neste ciclo.</small>
                )}
              </div>
            </article>
          ))}
        </div>

        {canManageNetwork && (
          <form className="initiative-create-form" onSubmit={handleGrantSubmit}>
            <div className="initiative-form-grid">
              <label>
                Campus líder destinatário
                <select
                  value={grantCampusId}
                  onChange={(event) => setGrantCampusId(event.target.value)}
                >
                  {topCampuses.map((campus) => (
                    <option key={campus.id} value={campus.id}>
                      {campus.name} ({campus.engagementIndex}%)
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Tipo de aporte
                <select value={grantType} onChange={(event) => setGrantType(event.target.value)}>
                  <option value="Recurso Financeiro">Recurso Financeiro</option>
                  <option value="Recurso Material">Recurso Material</option>
                </select>
              </label>

              <label>
                Valor ou recurso previsto
                <input
                  type="text"
                  required
                  placeholder="Ex.: R$ 15.000 ou 20 tablets"
                  value={grantValue}
                  onChange={(event) => setGrantValue(event.target.value)}
                />
              </label>
            </div>

            <div className="impact-form-split">
              <label className="feedback-textarea-label">
                Descrição do aporte de excelência
                <input
                  className="governance-text-input"
                  type="text"
                  required
                  placeholder="Ex.: Ampliação do laboratório de inovação estudantil"
                  value={grantTitle}
                  onChange={(event) => setGrantTitle(event.target.value)}
                />
              </label>

              <label className="feedback-textarea-label">
                Observação (opcional)
                <input
                  className="governance-text-input"
                  type="text"
                  placeholder="Ex.: Referente ao ciclo anual de engajamento"
                  value={grantNote}
                  onChange={(event) => setGrantNote(event.target.value)}
                />
              </label>
            </div>

            <div className="initiative-actions-row">
              <button type="submit" className="primary-btn">
                <PlusCircle size={15} aria-hidden="true" /> Registrar aporte de excelência
              </button>
            </div>
          </form>
        )}
      </section>

      <section className="panel-card" aria-labelledby="intercampi-support-heading">
        <div className="statement-head">
          <div className="panel-head-main">
            <span className="panel-icon-badge" aria-hidden="true">
              <HeartHandshake size={20} />
            </span>
            <div>
              <h2 id="intercampi-support-heading">
                Apoio Institucional · Diagnóstico Institucional Prioritário
              </h2>
              <p>
                Campi com menor índice de engajamento entram em acompanhamento prioritário para
                receber suporte de infraestrutura e gestão — sem qualquer punição a estudantes ou
                servidores
              </p>
            </div>
          </div>
          <span className="status-badge status-pending">Prioridade de Apoio</span>
        </div>

        <div className="campus-cards-grid">
          {supportCampuses.map((campus) => (
            <article className="campus-card is-support" key={campus.id}>
              <div className="campus-card-head">
                <div>
                  <span className="mission-badge">Foco de apoio · {campus.city}</span>
                  <h3>{campus.name}</h3>
                </div>
                <strong className="campus-score">{campus.engagementIndex}%</strong>
              </div>

              <span className="rank-bar" aria-hidden="true">
                <span style={{ width: `${campus.engagementIndex}%` }} />
              </span>

              <div className="campus-meta-row">
                <small>{campus.enrolledStudents} estudantes</small>
                <small>Infraestrutura: {campus.infrastructureIndex}%</small>
                <small>{campus.activeInitiativesCount} iniciativas ativas</small>
              </div>

              <div className="campus-records-list">
                <b>Plano de suporte em andamento ({(campus.supportActions || []).length})</b>
                {(campus.supportActions || []).length > 0 ? (
                  campus.supportActions.map((act) => (
                    <div className="campus-record-item" key={act.id}>
                      <div>
                        <strong>{act.focusArea}</strong>
                        <small>
                          {act.description} · Registrado por {act.registeredBy} ·{' '}
                          {formatDateTime(act.date)}
                        </small>
                      </div>
                    </div>
                  ))
                ) : (
                  <small>Nenhuma ação de suporte registrada ainda.</small>
                )}
              </div>
            </article>
          ))}
        </div>

        {canManageNetwork && (
          <form className="initiative-create-form" onSubmit={handleSupportSubmit}>
            <div className="impact-form-split">
              <label className="feedback-textarea-label">
                Campus em acompanhamento prioritário
                <select
                  className="governance-text-input"
                  value={supportCampusId}
                  onChange={(event) => setSupportCampusId(event.target.value)}
                >
                  {supportCampuses.map((campus) => (
                    <option key={campus.id} value={campus.id}>
                      {campus.name} (engajamento {campus.engagementIndex}% · infraestrutura{' '}
                      {campus.infrastructureIndex}%)
                    </option>
                  ))}
                </select>
              </label>

              <label className="feedback-textarea-label">
                Frente de apoio institucional
                <select
                  className="governance-text-input"
                  value={supportFocus}
                  onChange={(event) => setSupportFocus(event.target.value)}
                >
                  <option value="Infraestrutura e Conectividade">
                    Infraestrutura e Conectividade
                  </option>
                  <option value="Suporte de Gestão e Mediação Pedagógica">
                    Suporte de Gestão e Mediação Pedagógica
                  </option>
                  <option value="Equipamentos e Espaços de Convivência">
                    Equipamentos e Espaços de Convivência
                  </option>
                  <option value="Formação e Apoio aos Servidores">
                    Formação e Apoio aos Servidores
                  </option>
                </select>
              </label>
            </div>

            <label className="feedback-textarea-label">
              Ação de apoio de infraestrutura ou gestão
              <textarea
                rows={2}
                required
                maxLength={280}
                placeholder="Descreva o suporte sistêmico planejado para fortalecer o campus sem qualquer medida punitiva…"
                value={supportDesc}
                onChange={(event) => setSupportDesc(event.target.value)}
              />
            </label>

            <div className="initiative-actions-row">
              <button type="submit" className="secondary-btn">
                <Wrench size={15} aria-hidden="true" /> Registrar ação de suporte institucional
              </button>
            </div>
          </form>
        )}
      </section>
    </>
  );
}
