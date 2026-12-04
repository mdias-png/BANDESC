import { useState } from 'react';
import { PlusCircle } from 'lucide-react';
import { formatCDU } from '../../utils/format.js';

const INITIATIVE_CATEGORIES = [
  'Linguagens e Escrita',
  'Tecnologia e Exatas',
  'Sustentabilidade e Cultura',
  'Cidadania e Acolhimento',
  'Esporte e Bem-estar',
];

export default function ProposeInitiativeForm({ onCreateInitiative, onCreated }) {
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState(INITIATIVE_CATEGORIES[0]);
  const [newDescription, setNewDescription] = useState('');
  const [newGoal, setNewGoal] = useState('300');

  const previewGoal = Math.min(600, Math.max(60, Number(newGoal) || 300));
  const previewStep1 = Math.round(previewGoal / 3);
  const previewStep2 = Math.round(previewGoal / 3);
  const previewStep3 = Math.max(10, previewGoal - previewStep1 - previewStep2);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!onCreateInitiative) return;
    const result = onCreateInitiative({
      title: newTitle,
      category: newCategory,
      description: newDescription,
      sponsorshipGoal: newGoal,
    });
    if (result?.success) {
      setNewTitle('');
      setNewDescription('');
      setNewGoal('300');
      onCreated?.();
    }
  };

  return (
    <section className="panel-card" aria-labelledby="create-initiative-heading">
      <div className="statement-head">
        <div className="panel-head-main">
          <span className="panel-icon-badge" aria-hidden="true">
            <PlusCircle size={20} />
          </span>
          <div>
            <h2 id="create-initiative-heading">Cadastrar iniciativa para patrocínio</h2>
            <p>
              A Direção de Ensino analisa a proposta e libera o aporte em CDU por etapas, conforme o
              engajamento da escola cresce
            </p>
          </div>
        </div>
      </div>

      <form className="initiative-create-form" onSubmit={handleSubmit}>
        <div className="initiative-form-grid">
          <label>
            Nome da iniciativa
            <input
              type="text"
              required
              maxLength={70}
              placeholder="Ex.: Roda de Estudos em Biologia"
              value={newTitle}
              onChange={(event) => setNewTitle(event.target.value)}
            />
          </label>

          <label>
            Área temática
            <select value={newCategory} onChange={(event) => setNewCategory(event.target.value)}>
              {INITIATIVE_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>

          <label>
            Meta total de patrocínio (60 a 600 CDU)
            <input
              type="number"
              min="60"
              max="600"
              step="10"
              required
              value={newGoal}
              onChange={(event) => setNewGoal(event.target.value)}
            />
          </label>
        </div>

        <label className="feedback-textarea-label">
          Descrição do impacto coletivo esperado
          <textarea
            rows={3}
            required
            maxLength={320}
            placeholder="Explique como a atividade vai apoiar outros estudantes e qual será a dinâmica dos encontros…"
            value={newDescription}
            onChange={(event) => setNewDescription(event.target.value)}
          />
        </label>

        <div className="initiative-milestones">
          <div className="initiative-milestone-pill">
            <div className="initiative-milestone-top">
              <b>Etapa 1 · Mobilização inicial</b>
              <span>+{formatCDU(previewStep1)}</span>
            </div>
            <small>3 participantes · 1 avaliação</small>
          </div>
          <div className="initiative-milestone-pill">
            <div className="initiative-milestone-top">
              <b>Etapa 2 · Engajamento contínuo</b>
              <span>+{formatCDU(previewStep2)}</span>
            </div>
            <small>5 participantes · 3 avaliações</small>
          </div>
          <div className="initiative-milestone-pill">
            <div className="initiative-milestone-top">
              <b>Etapa 3 · Consolidação do projeto</b>
              <span>+{formatCDU(previewStep3)}</span>
            </div>
            <small>7 participantes · 5 avaliações</small>
          </div>
        </div>

        <div className="initiative-actions-row">
          <button type="submit" className="primary-btn">
            <PlusCircle size={16} aria-hidden="true" /> Enviar proposta à Direção de Ensino
          </button>
        </div>
      </form>
    </section>
  );
}
