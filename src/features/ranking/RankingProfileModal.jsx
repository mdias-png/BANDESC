import { Award, X } from 'lucide-react';
import PhotoAvatar from '../../components/PhotoAvatar.jsx';

export default function RankingProfileModal({ student, displayName, onClose }) {
  if (!student) return null;

  return (
    <div
      className="profile-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      role="presentation"
    >
      <div
        className="profile-modal modal-pop-in"
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-modal-title"
      >
        <button
          type="button"
          className="profile-close"
          onClick={onClose}
          aria-label="Fechar perfil"
        >
          <X size={18} />
        </button>
        <PhotoAvatar student={student} size="profile-avatar" publicMode />
        <h3 id="profile-modal-title">{displayName}</h3>
        <p>
          {student.course} · {student.classroom}
        </p>
        <b>{student.xp} XP</b>
        <div className="achievements-list">
          {(student.achievements || []).map((achievement) => (
            <span className="achievement" key={achievement}>
              {achievement}
            </span>
          ))}
        </div>

        {student.showBadgesPublicly && (student.competencyBadges || []).length > 0 && (
          <div className="public-badges-block">
            <small>Selos de Competência Transversal</small>
            <div className="achievements-list">
              {student.competencyBadges.map((badge) => (
                <span className="competency-pill-public" key={badge}>
                  <Award size={13} aria-hidden="true" />
                  <span>{badge}</span>
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
