import PolicyPlanningPanel from './PolicyPlanningPanel.jsx';
import { ChevronRight } from 'lucide-react';
import { formatCDU } from '../../utils/format.js';

export default function TeacherPanelTab({
  isCounselor,
  isRector,
  newAlertsCount,
  inCareAlertsCount,
  resolvedAlertsCount,
  alertThreshold,
  campusesCount,
  avgNetworkEngagement,
  auditCount,
  studentsCount,
  pendingOrdersCount,
  missionsCount,
  totalIssued,
  visiblePages,
  onNavigateTab,
}) {
  return (
    <>
      {isCounselor ? (
        <div className="admin-stats">
          <div>
            <small>Alertas novos</small>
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
            <small>Limiar de atenção</small>
            <b>{alertThreshold}/100</b>
          </div>
        </div>
      ) : isRector ? (
        <div className="admin-stats">
          <div>
            <small>Campi na rede</small>
            <b>{campusesCount}</b>
          </div>
          <div>
            <small>Engajamento médio</small>
            <b>{avgNetworkEngagement}%</b>
          </div>
          <div>
            <small>Privacidade ativa</small>
            <b>N ≥ 5</b>
          </div>
          <div>
            <small>Registros de auditoria</small>
            <b>{auditCount}</b>
          </div>
        </div>
      ) : (
        <div className="admin-stats">
          <div>
            <small>Estudantes</small>
            <b>{studentsCount}</b>
          </div>
          <div>
            <small>Pedidos pendentes</small>
            <b>{pendingOrdersCount}</b>
          </div>
          <div>
            <small>Missões</small>
            <b>{missionsCount}</b>
          </div>
          <div>
            <small>CDU emitidos</small>
            <b>{formatCDU(totalIssued)}</b>
          </div>
        </div>
      )}

      {!isCounselor && !isRector && <PolicyPlanningPanel />}
      <div className="admin-shortcuts">
        {visiblePages
          .filter((page) => page.name !== 'Painel')
          .slice(0, 4)
          .map(({ name: sectionName }) => (
            <button type="button" key={sectionName} onClick={() => onNavigateTab(sectionName)}>
              <span>{sectionName}</span>
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          ))}
      </div>
    </>
  );
}
