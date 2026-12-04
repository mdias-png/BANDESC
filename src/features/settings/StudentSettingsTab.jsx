import { useState } from 'react';
import { Award, Eye, RotateCcw, Settings, ShieldCheck, User } from 'lucide-react';
import PhotoAvatar from '../../components/PhotoAvatar.jsx';

export default function StudentSettingsTab({
  currentStudent,
  competencyBadgeCatalog,
  hideBalance,
  onSetHideBalance,
  onTogglePrivacy,
  onSaveNickname,
  onSavePhoto,
  onResetDemo,
}) {
  const [photoDraft, setPhotoDraft] = useState(null);
  const [nicknameDraft, setNicknameDraft] = useState(null);

  const photoInput = photoDraft ?? currentStudent?.fotoUrl ?? '';
  const nicknameInput = nicknameDraft ?? currentStudent?.nickname ?? '';

  const handleNicknameSubmit = (event) => {
    event.preventDefault();
    if (onSaveNickname(nicknameInput)) {
      setNicknameDraft(null);
    }
  };

  const handlePhotoSubmit = (event) => {
    event.preventDefault();
    if (onSavePhoto(photoInput)) {
      setPhotoDraft(null);
    }
  };

  return (
    <section className="settings-page" aria-labelledby="settings-heading">
      <div className="page-hero-head">
        <div className="page-hero-main">
          <span className="page-hero-icon" aria-hidden="true">
            <Settings size={24} />
          </span>
          <div>
            <h1 id="settings-heading">Configurações e Privacidade</h1>
            <p>
              Gerencie sua participação no ranking, apelido público, avatar e preferências da conta.
            </p>
          </div>
        </div>
      </div>

      <div className="wallet-stack">
        <section className="panel-card" aria-labelledby="privacy-ranking-heading">
          <div className="statement-head">
            <div className="panel-head-main">
              <span className="panel-icon-badge" aria-hidden="true">
                <ShieldCheck size={20} />
              </span>
              <div>
                <h2 id="privacy-ranking-heading">Privacidade no Ranking</h2>
                <p>
                  Apenas engajamento (XP) pode ser público por opt-in; saldo e notas são sempre
                  privados
                </p>
              </div>
            </div>
          </div>

          <div className="privacy-controls">
            <label className="toggle-row" htmlFor="pref-ranking-optin">
              <input
                id="pref-ranking-optin"
                type="checkbox"
                checked={Boolean(currentStudent?.rankingOptIn)}
                onChange={(event) => onTogglePrivacy('rankingOptIn', event.target.checked)}
              />
              <span>
                <b>Participar do Ranking de Engajamento (opt-in)</b>
                <small>
                  Começa desativado por padrão. Exibe apenas seu apelido/nome, turma e XP. Saldo
                  continua privado.
                </small>
              </span>
            </label>

            <label className="toggle-row" htmlFor="pref-use-nickname">
              <input
                id="pref-use-nickname"
                type="checkbox"
                checked={currentStudent?.usarApelidoNoRanking !== false}
                onChange={(event) => onTogglePrivacy('usarApelidoNoRanking', event.target.checked)}
              />
              <span>
                <b>Usar apelido e avatar no ranking (em vez do nome completo)</b>
                <small>Protege sua identidade em telas públicas ou compartilhadas.</small>
              </span>
            </label>

            <form className="inline-form photo-form" onSubmit={handleNicknameSubmit}>
              <label htmlFor="pref-nickname-input">
                Apelido exibido no ranking
                <input
                  id="pref-nickname-input"
                  type="text"
                  maxLength={24}
                  placeholder="Ex.: Lia"
                  value={nicknameInput}
                  onChange={(event) => setNicknameDraft(event.target.value)}
                />
              </label>
              <button type="submit" className="primary-btn">
                Salvar apelido
              </button>
            </form>
          </div>
        </section>

        <section className="panel-card" aria-labelledby="competency-badges-heading">
          <div className="statement-head">
            <div className="panel-head-main">
              <span className="panel-icon-badge" aria-hidden="true">
                <Award size={20} />
              </span>
              <div>
                <h2 id="competency-badges-heading">Selos de Competência Transversal</h2>
                <p>
                  Conquistas exclusivas no seu perfil com visibilidade pública voluntária (privadas
                  por padrão)
                </p>
              </div>
            </div>
            <span className="count">
              {(currentStudent?.competencyBadges || []).length}/{competencyBadgeCatalog.length}{' '}
              selos
            </span>
          </div>

          <div className="competency-badges-grid">
            {competencyBadgeCatalog.map((badge) => {
              const earned = (currentStudent?.competencyBadges || []).includes(badge.name);
              return (
                <div
                  key={badge.name}
                  className={`competency-badge-card ${earned ? 'is-earned' : ''}`}
                >
                  <div className="competency-badge-top">
                    <span className="competency-badge-icon" aria-hidden="true">
                      <Award size={18} />
                    </span>
                    <span className={`status-badge ${earned ? 'status-approved' : 'status-pending'}`}>
                      {earned ? 'Conquistado' : 'A conquistar'}
                    </span>
                  </div>
                  <h3>{badge.name}</h3>
                  <p>{badge.description}</p>
                  <small>Critério: {badge.criteria}</small>
                </div>
              );
            })}
          </div>

          <div className="privacy-controls">
            <label className="toggle-row" htmlFor="pref-show-badges">
              <input
                id="pref-show-badges"
                type="checkbox"
                checked={Boolean(currentStudent?.showBadgesPublicly)}
                onChange={(event) => onTogglePrivacy('showBadgesPublicly', event.target.checked)}
              />
              <span>
                <b>Exibir meus selos de competência publicamente</b>
                <small>
                  Começa desligado por padrão. Quando ativo, seus selos conquistados aparecem no seu
                  perfil público do ranking.
                </small>
              </span>
            </label>
          </div>
        </section>

        <section className="panel-card" aria-labelledby="profile-avatar-heading">
          <div className="statement-head">
            <div className="panel-head-main">
              <span className="panel-icon-badge" aria-hidden="true">
                <User size={20} />
              </span>
              <div>
                <h2 id="profile-avatar-heading">Perfil e Avatar</h2>
                <p>
                  {currentStudent.name} · {currentStudent.classroom} · Matrícula{' '}
                  {currentStudent.enrollment}
                </p>
              </div>
            </div>
            <PhotoAvatar student={currentStudent} size="rank-avatar" />
          </div>

          <div className="privacy-controls">
            <label className="toggle-row" htmlFor="pref-allow-photo">
              <input
                id="pref-allow-photo"
                type="checkbox"
                checked={Boolean(currentStudent?.autorizouFoto)}
                onChange={(event) => onTogglePrivacy('autorizouFoto', event.target.checked)}
              />
              <span>
                <b>Autorizar exibição de imagem de perfil</b>
                <small>Quando desativado, apenas seu avatar com iniciais é exibido.</small>
              </span>
            </label>

            <form className="inline-form photo-form" onSubmit={handlePhotoSubmit}>
              <label htmlFor="pref-photo-url">
                URL da imagem de avatar (opcional, apenas https://)
                <input
                  id="pref-photo-url"
                  type="url"
                  placeholder="https://exemplo.com/avatar.png"
                  value={photoInput}
                  onChange={(event) => setPhotoDraft(event.target.value)}
                />
              </label>
              <button type="submit" className="secondary-btn">
                Salvar foto
              </button>
            </form>
          </div>
        </section>

        <section className="panel-card" aria-labelledby="display-prefs-heading">
          <div className="statement-head">
            <div className="panel-head-main">
              <span className="panel-icon-badge" aria-hidden="true">
                <Eye size={20} />
              </span>
              <div>
                <h2 id="display-prefs-heading">Preferências de exibição</h2>
                <p>Ajustes salvos localmente para maior conforto visual</p>
              </div>
            </div>
          </div>

          <div className="privacy-controls">
            <label className="toggle-row" htmlFor="pref-hide-balance">
              <input
                id="pref-hide-balance"
                type="checkbox"
                checked={Boolean(hideBalance)}
                onChange={(event) => onSetHideBalance(event.target.checked)}
              />
              <span>
                <b>Ocultar saldo por padrão nos cards da carteira</b>
                <small>Exibe &ldquo;•••• CDU&rdquo; até você revelar pelo botão de olho.</small>
              </span>
            </label>

            {onResetDemo && (
              <div>
                <button type="button" className="secondary-btn" onClick={onResetDemo}>
                  <RotateCcw size={15} aria-hidden="true" />
                  <span>Resetar dados da demonstração</span>
                </button>
              </div>
            )}
          </div>
        </section>
      </div>
    </section>
  );
}
