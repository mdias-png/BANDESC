import { useState } from 'react';
import { Handshake, Info } from 'lucide-react';
import { formatDateTime } from '../../utils/format.js';

export default function TutoringPanel({
  myClassroom,
  classmates,
  classTutorings,
  currentStudentId,
  onRegisterTutoring,
}) {
  const [supportedStudentId, setSupportedStudentId] = useState('');
  const [topic, setTopic] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    const result = onRegisterTutoring?.({ supportedStudentId, topic });
    if (result?.success) {
      setSupportedStudentId('');
      setTopic('');
    }
  };

  return (
    <section className="panel-card" aria-labelledby="tutoring-heading">
      <div className="statement-head">
        <div className="panel-head-main">
          <span className="panel-icon-badge" aria-hidden="true">
            <Handshake size={20} />
          </span>
          <div>
            <h2 id="tutoring-heading">Tutoria Mútua da Turma</h2>
            <p>
              Registre quando apoiar um colega nos estudos. Após validação docente, a sessão soma
              +15 XP e fortalece o progresso coletivo de {myClassroom}
            </p>
          </div>
        </div>
        <span className="count">Validação docente · +15 XP</span>
      </div>

      <form className="inline-form tutoring-form" onSubmit={handleSubmit}>
        <label>
          Colega da sua turma ({myClassroom})
          <select
            value={supportedStudentId}
            onChange={(event) => setSupportedStudentId(event.target.value)}
            required
          >
            <option value="">Selecione um colega…</option>
            {classmates.map((mate) => (
              <option key={mate.id} value={mate.id}>
                {mate.name}
              </option>
            ))}
          </select>
        </label>

        <label>
          Tema ou atividade apoiada
          <input
            type="text"
            maxLength={80}
            required
            placeholder="Ex.: Revisão de Matemática ou prática de redação"
            value={topic}
            onChange={(event) => setTopic(event.target.value)}
          />
        </label>

        <button type="submit" className="primary-btn">
          <Handshake size={16} aria-hidden="true" /> Enviar tutoria
        </button>
      </form>

      {classTutorings.length > 0 ? (
        <div className="list-rows">
          {classTutorings
            .filter((session) => session.status !== 'rejected')
            .slice(0, 6)
            .map((session) => {
              const isOwn = session.tutorId === currentStudentId;
              const isPending = session.status === 'pending';
              return (
                <div className="list-row" key={session.id}>
                  <span
                    className={`tx-icon ${isPending ? 'reserve' : 'credit'}`}
                    aria-hidden="true"
                  >
                    <Handshake size={16} />
                  </span>
                  <div className="tx-desc">
                    <b>{session.topic}</b>
                    <small>
                      {isOwn
                        ? 'Sua contribuição de tutoria mútua'
                        : 'Sessão de tutoria coletiva da turma'}{' '}
                      · {formatDateTime(session.createdAt)}
                    </small>
                  </div>
                  <span
                    className={`status-badge ${isPending ? 'status-pending' : 'status-approved'}`}
                  >
                    {isPending
                      ? 'Aguardando validação'
                      : `Validada · +${session.xpBonus || 15} XP`}
                  </span>
                </div>
              );
            })}
        </div>
      ) : (
        <div className="empty-state-box">
          <Info size={16} aria-hidden="true" />
          <span>
            Ainda não há sessões de tutoria registradas nesta turma. Que tal iniciar a primeira
            troca de estudos?
          </span>
        </div>
      )}
    </section>
  );
}
