import { useState } from 'react';
import { Check, HeartHandshake, Info, Lock, SlidersHorizontal } from 'lucide-react';
import { formatDateTime } from '../../utils/format.js';

const ALERT_STATUS_LABELS = {
  novo: 'Novo',
  em_acolhimento: 'Em acolhimento',
  acompanhado: 'Acompanhado',
};

export default function CounselingAlertsTab({
  riskAlerts,
  campusNameMap,
  diagnosticConfig,
  newAlertsCount,
  inCareAlertsCount,
  resolvedAlertsCount,
  onSaveAlertUpdate,
  onSaveDiagnosticConfig,
}) {
  const [alertDraftStatus, setAlertDraftStatus] = useState({});
  const [alertDraftNote, setAlertDraftNote] = useState({});
  const [cfgAttendance, setCfgAttendance] = useState(
    String(Math.round((diagnosticConfig?.attendanceWeight ?? 0.4) * 100))
  );
  const [cfgGrade, setCfgGrade] = useState(
    String(Math.round((diagnosticConfig?.gradeDropWeight ?? 0.35) * 100))
  );
  const [cfgMissions, setCfgMissions] = useState(
    String(Math.round((diagnosticConfig?.missedMissionsWeight ?? 0.25) * 100))
  );
  const [cfgThreshold, setCfgThreshold] = useState(
    String(diagnosticConfig?.alertThreshold ?? 55)
  );

  const handleSaveAlert = (alert) => {
    const ok = onSaveAlertUpdate({
      alertId: alert.id,
      status: alertDraftStatus[alert.id] || alert.status,
      note: alertDraftNote[alert.id] || '',
    });
    if (ok) {
      setAlertDraftNote((prev) => ({ ...prev, [alert.id]: '' }));
    }
  };

  const handleConfigSubmit = (event) => {
    event.preventDefault();
    onSaveDiagnosticConfig({
      attendanceWeight: Number(cfgAttendance) / 100,
      gradeDropWeight: Number(cfgGrade) / 100,
      missedMissionsWeight: Number(cfgMissions) / 100,
      alertThreshold: Number(cfgThreshold),
    });
  };

  return (
    <div className="teacher-stack">
      <div className="tip confidential-tip">
        <span aria-hidden="true">
          <Lock size={16} />
        </span>
        <div>
          <b>Ambiente sigiloso · Orientação Educacional e Psicologia</b>
          <p>
            Estes alertas são visíveis exclusivamente para a equipe de acolhimento. Nenhum
            estudante, colega, docente ou gestor externo acessa esta lista. Todo acesso e
            atualização é registrado na auditoria sob sigilo LGPD.
          </p>
        </div>
      </div>

      <div className="admin-stats">
        <div>
          <small>Novos alertas</small>
          <b>{newAlertsCount}</b>
        </div>
        <div>
          <small>Em acolhimento</small>
          <b>{inCareAlertsCount}</b>
        </div>
        <div>
          <small>Acompanhados</small>
          <b>{resolvedAlertsCount}</b>
        </div>
        <div>
          <small>Total monitorado</small>
          <b>{(riskAlerts || []).length}</b>
        </div>
      </div>

      {(riskAlerts || []).length > 0 ? (
        riskAlerts.map((alert) => {
          const currentDraftStatus = alertDraftStatus[alert.id] || alert.status;
          const currentDraftNote = alertDraftNote[alert.id] || '';
          return (
            <section className="panel-card" key={alert.id}>
              <div className="statement-head">
                <div className="panel-head-main">
                  <span className="panel-icon-badge" aria-hidden="true">
                    <HeartHandshake size={20} />
                  </span>
                  <div>
                    <h2>{alert.studentName}</h2>
                    <p>
                      {alert.classroom} · {campusNameMap.get(alert.campusId) || 'Campus da Rede'} ·
                      Índice de atenção: <b>{alert.attentionScore}/100</b>
                    </p>
                  </div>
                </div>

                <span
                  className={`status-badge ${
                    alert.status === 'acompanhado' ? 'status-approved' : 'status-pending'
                  }`}
                >
                  {ALERT_STATUS_LABELS[alert.status] || alert.status}
                </span>
              </div>

              <p className="initiative-description">{alert.contextSummary}</p>

              {(alert.factors || []).length > 0 && (
                <ul className="alert-factors-list">
                  {alert.factors.map((factor) => (
                    <li key={factor}>{factor}</li>
                  ))}
                </ul>
              )}

              <div className="care-suggestion-box">
                <b>Sugestão de acolhimento humanizado</b>
                <p>{alert.careSuggestion}</p>
              </div>

              <div className="alert-followup-form">
                <div className="impact-form-split">
                  <label className="feedback-textarea-label">
                    Status do acompanhamento
                    <select
                      className="governance-text-input"
                      value={currentDraftStatus}
                      onChange={(event) =>
                        setAlertDraftStatus((prev) => ({
                          ...prev,
                          [alert.id]: event.target.value,
                        }))
                      }
                    >
                      <option value="novo">Novo</option>
                      <option value="em_acolhimento">Em acolhimento</option>
                      <option value="acompanhado">Acompanhado</option>
                    </select>
                  </label>

                  <label className="feedback-textarea-label">
                    Registro de observação restrita (opcional)
                    <input
                      className="governance-text-input"
                      type="text"
                      maxLength={240}
                      placeholder="Ex.: Conversa acolhedora realizada; encaminhado apoio de estudos…"
                      value={currentDraftNote}
                      onChange={(event) =>
                        setAlertDraftNote((prev) => ({
                          ...prev,
                          [alert.id]: event.target.value,
                        }))
                      }
                    />
                  </label>
                </div>

                <div className="initiative-actions-row">
                  <button
                    type="button"
                    className="primary-btn"
                    onClick={() => handleSaveAlert(alert)}
                  >
                    <Check size={15} aria-hidden="true" /> Salvar acompanhamento
                  </button>
                </div>
              </div>

              {(alert.notes || []).length > 0 && (
                <div className="list-rows">
                  {alert.notes.map((note) => (
                    <div className="list-row" key={note.id}>
                      <span className="tx-icon release" aria-hidden="true">
                        <Lock size={15} />
                      </span>
                      <div className="tx-desc">
                        <b>{note.text}</b>
                        <small>
                          {note.author} · {formatDateTime(note.createdAt)}
                        </small>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          );
        })
      ) : (
        <div className="empty-state-box">
          <Info size={16} aria-hidden="true" />
          <span>Nenhum alerta de atenção ativo para o limiar atual.</span>
        </div>
      )}

      <section className="panel-card" aria-labelledby="diagnostic-config-heading">
        <div className="statement-head">
          <div className="panel-head-main">
            <span className="panel-icon-badge" aria-hidden="true">
              <SlidersHorizontal size={20} />
            </span>
            <div>
              <h2 id="diagnostic-config-heading">
                Calibração do Algoritmo de Diagnóstico Precoce
              </h2>
              <p>
                Ajuste os pesos de cruzamento e o limiar de atenção para disparar alertas
                preventivos de acolhimento
              </p>
            </div>
          </div>
        </div>

        <form className="initiative-create-form" onSubmit={handleConfigSubmit}>
          <div className="diagnostic-config-grid">
            <label>
              Peso: Frequência (%)
              <input
                type="number"
                min="5"
                max="100"
                value={cfgAttendance}
                onChange={(event) => setCfgAttendance(event.target.value)}
              />
            </label>
            <label>
              Peso: Queda de rendimento (%)
              <input
                type="number"
                min="5"
                max="100"
                value={cfgGrade}
                onChange={(event) => setCfgGrade(event.target.value)}
              />
            </label>
            <label>
              Peso: Missões não concluídas (%)
              <input
                type="number"
                min="5"
                max="100"
                value={cfgMissions}
                onChange={(event) => setCfgMissions(event.target.value)}
              />
            </label>
            <label>
              Limiar de atenção (30–90)
              <input
                type="number"
                min="30"
                max="90"
                value={cfgThreshold}
                onChange={(event) => setCfgThreshold(event.target.value)}
              />
            </label>
          </div>

          <div className="initiative-actions-row">
            <button type="submit" className="secondary-btn">
              <SlidersHorizontal size={15} aria-hidden="true" /> Recalcular alertas com novos
              parâmetros
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
