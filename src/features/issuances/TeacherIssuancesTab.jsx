import { useState } from 'react';
import { Info, Sparkles, Wallet } from 'lucide-react';
import { formatCDU, formatDateTime } from '../../utils/format.js';
import CollectiveImpactPanel from './CollectiveImpactPanel.jsx';

export default function TeacherIssuancesTab({
  activeStaff,
  isDirector,
  canIssueImpact,
  students,
  activeInitiatives,
  issuances,
  impactIssuances,
  impactRegulation,
  competencyBadgeCatalog,
  pendingImpactIssuances,
  staffMonthlyImpactUsed,
  onIssueCredit,
  onIssueCollectiveImpact,
  onApproveImpact,
  onRejectImpact,
}) {
  const [issueMode, setIssueMode] = useState('padrao');
  const [notice, setNotice] = useState('');
  const [targetStudentId, setTargetStudentId] = useState(students[0]?.id || '');
  const [eventId, setEventId] = useState('');
  const [action, setAction] = useState('');
  const [amount, setAmount] = useState('');

  const handleIssueSubmit = (event) => {
    event.preventDefault();
    const res = onIssueCredit({
      studentId: targetStudentId || students[0]?.id,
      eventId,
      action,
      amount,
    });
    setNotice(res.message);
    if (res.ok) {
      setEventId('');
      setAction('');
      setAmount('');
    }
  };

  return (
    <div className="teacher-stack">
      <div className="category-pills" role="tablist" aria-label="Categoria de emissão">
        <button
          type="button"
          role="tab"
          aria-selected={issueMode === 'padrao'}
          className={`category-pill ${issueMode === 'padrao' ? 'active' : ''}`}
          onClick={() => {
            setIssueMode('padrao');
            setNotice('');
          }}
        >
          <Wallet size={15} aria-hidden="true" />
          <span>Emissão Padrão</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={issueMode === 'impacto'}
          className={`category-pill ${issueMode === 'impacto' ? 'active' : ''}`}
          onClick={() => {
            setIssueMode('impacto');
            setNotice('');
          }}
        >
          <Sparkles size={15} aria-hidden="true" />
          <span>Impacto Coletivo</span>
        </button>
      </div>

      {issueMode === 'padrao' ? (
        <section className="admin-form" aria-labelledby="issue-form-heading">
          <h2 id="issue-form-heading">Lançar emissão de CDU</h2>
          <p>
            O ID do evento deve ser único para impedir duplicidade. Responsável:{' '}
            <b>{activeStaff.name}</b>.
          </p>

          <form onSubmit={handleIssueSubmit}>
            <label htmlFor="issue-student">
              Estudante destinatário
              <select
                id="issue-student"
                value={targetStudentId}
                onChange={(event) => setTargetStudentId(event.target.value)}
              >
                {students.map((student) => (
                  <option key={student.id} value={student.id}>
                    {student.name} ({student.enrollment} · {student.classroom})
                  </option>
                ))}
              </select>
            </label>

            <label htmlFor="issue-event-id">
              ID único do evento
              <input
                id="issue-event-id"
                required
                value={eventId}
                onChange={(event) => setEventId(event.target.value)}
                placeholder="Ex.: atividade-turma-001"
              />
            </label>

            <label htmlFor="issue-action">
              Ação / motivo
              <input
                id="issue-action"
                required
                value={action}
                onChange={(event) => setAction(event.target.value)}
                placeholder="Ex.: Participação na Feira de Ciências"
              />
            </label>

            <label htmlFor="issue-amount">
              Valor em CDU
              <input
                id="issue-amount"
                required
                type="number"
                min="1"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                placeholder="Ex.: 50"
              />
            </label>

            <button type="submit" className="login-submit">
              Registrar emissão
            </button>
          </form>

          {notice && (
            <p className="admin-notice" role="status">
              {notice}
            </p>
          )}
        </section>
      ) : (
        <CollectiveImpactPanel
          activeStaff={activeStaff}
          isDirector={isDirector}
          canIssueImpact={canIssueImpact}
          students={students}
          activeInitiatives={activeInitiatives}
          impactIssuances={impactIssuances}
          impactRegulation={impactRegulation}
          competencyBadgeCatalog={competencyBadgeCatalog}
          pendingImpactIssuances={pendingImpactIssuances}
          staffMonthlyImpactUsed={staffMonthlyImpactUsed}
          notice={notice}
          onNoticeChange={setNotice}
          onIssueCollectiveImpact={onIssueCollectiveImpact}
          onApproveImpact={onApproveImpact}
          onRejectImpact={onRejectImpact}
        />
      )}

      <section className="admin-table" aria-labelledby="issuances-history-heading">
        <div className="admin-table-head">
          <b id="issuances-history-heading">Histórico geral de emissões ({issuances.length})</b>
        </div>

        {issuances.length > 0 ? (
          issuances.map((entry) => (
            <div className="admin-row" key={entry.id}>
              <Wallet size={18} aria-hidden="true" />
              <span>
                <b>
                  {entry.action} · {entry.studentName}
                </b>
                <small>
                  Evento: {entry.eventId} · Por {entry.responsible} · {formatDateTime(entry.date)}
                </small>
              </span>
              <strong>+{formatCDU(entry.amount)}</strong>
            </div>
          ))
        ) : (
          <div className="empty-state-box">
            <Info size={16} aria-hidden="true" />
            <span>Nenhuma emissão registrada nesta sessão.</span>
          </div>
        )}
      </section>
    </div>
  );
}
