import { BadgeCheck } from 'lucide-react';
import { formatCDU } from '../../utils/format.js';

export default function TeacherMissionsTab({ missions, missionCompletions }) {
  return (
    <section className="admin-table" aria-labelledby="teacher-missions-heading">
      <div className="admin-table-head">
        <b id="teacher-missions-heading">Catálogo de missões ({missions.length})</b>
        <span className="count">{missionCompletions.length} conclusões simuladas</span>
      </div>

      {missions.map((mission) => {
        const count = missionCompletions.filter((entry) => entry.missionId === mission.id).length;

        return (
          <div className="admin-row" key={mission.id}>
            <BadgeCheck size={18} aria-hidden="true" />
            <span>
              <b>{mission.title}</b>
              <small>
                {mission.category} · Recompensa: {formatCDU(mission.reward)} · +
                {mission.xpReward || 20} XP · {count} {count === 1 ? 'conclusão' : 'conclusões'}
              </small>
            </span>
            <span className="status-badge status-approved">{mission.status}</span>
          </div>
        );
      })}
    </section>
  );
}
