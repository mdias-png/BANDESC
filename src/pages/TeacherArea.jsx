import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { Eye } from 'lucide-react';
import FloatingSidebar from '../components/FloatingSidebar.jsx';
import TeacherAuditTab from '../features/audit/TeacherAuditTab.jsx';
import TeacherClassesTab from '../features/class-challenges/TeacherClassesTab.jsx';
import CounselingAlertsTab from '../features/counseling/CounselingAlertsTab.jsx';
import TeacherInitiativesTab from '../features/initiatives/TeacherInitiativesTab.jsx';
import TeacherIssuancesTab from '../features/issuances/TeacherIssuancesTab.jsx';
import TeacherTopbar from '../features/layout/TeacherTopbar.jsx';
import TeacherMissionsTab from '../features/missions/TeacherMissionsTab.jsx';
import TeacherOrdersTab from '../features/orders/TeacherOrdersTab.jsx';
import TeacherStudentsTab from '../features/students/TeacherStudentsTab.jsx';
import TeacherPanelTab from '../features/teacher-panel/TeacherPanelTab.jsx';
import { usePersistentState } from '../hooks/usePersistentState.js';
import { useTeacherHandlers } from '../hooks/useTeacherHandlers.js';
import {
  TEACHER_SLUG_TO_TAB,
  TEACHER_TAB_TO_SLUG,
  useTeacherSelectors,
} from '../hooks/useTeacherSelectors.js';
import { useDemoStore } from '../store/useDemoStore.js';
import { getInitials } from '../utils/format.js';

const GovernanceDashboard = lazy(() => import('../components/GovernanceDashboard.jsx'));

export default function TeacherArea({ onLogout, onNotify, onResetDemo }) {
  const { section } = useParams();
  const navigate = useNavigate();
  const resolvedTab = TEACHER_SLUG_TO_TAB[section] || null;
  const tab = resolvedTab || 'Painel';

  const [sidebarCollapsed, setSidebarCollapsed] = usePersistentState(
    'banesc-sidebar-collapsed',
    false
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const data = useTeacherSelectors();
  const handlers = useTeacherHandlers(onNotify);
  const logSensitiveAccess = useDemoStore((state) => state.logSensitiveAccess);

  const { activeStaff, isDirector, isCounselor, isRector, canAccessGovernance, canIssueImpact } =
    data;

  const isTabAllowed =
    Boolean(resolvedTab) && data.visiblePages.some((page) => page.name === resolvedTab);
  const lastLoggedTabRef = useRef(null);

  useEffect(() => {
    if (isCounselor && resolvedTab === 'Acolhimento' && lastLoggedTabRef.current !== 'Acolhimento') {
      logSensitiveAccess(
        'Acolhimento / Alertas',
        'Abertura do painel sigiloso de diagnóstico precoce pela equipe de Orientação/Psicologia'
      );
    }
    lastLoggedTabRef.current = resolvedTab;
  }, [isCounselor, resolvedTab, logSensitiveAccess]);

  const navigateTab = (nextTab) => {
    if (!data.visiblePages.some((page) => page.name === nextTab)) {
      onNotify?.('Seu perfil não possui permissão para acessar esta seção.', 'error');
      return;
    }
    setMobileMenuOpen(false);
    navigate(`/servidor/${TEACHER_TAB_TO_SLUG[nextTab] || 'painel'}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!isTabAllowed) {
    return <Navigate to="/servidor/painel" replace />;
  }

  const staffInitials = getInitials(activeStaff.name);

  return (
    <div className={`teacher-shell ${sidebarCollapsed ? 'sidebar-is-collapsed' : ''}`}>
      <div className="shell-body">
        <FloatingSidebar
          className="teacher-nav-floating"
          brandSubtitle="Área do servidor"
          navItems={data.visiblePages.map(({ name, icon }) => ({
            label: name,
            icon,
            badge:
              name === 'Pedidos'
                ? data.pendingOrdersCount
                : name === 'Turmas' && canIssueImpact
                  ? data.pendingTutoringSessions.length
                  : name === 'Iniciativas' && isDirector
                    ? data.pendingInitiativesCount
                    : name === 'Emissões' && isDirector
                      ? data.pendingImpactIssuances.length
                      : name === 'Acolhimento' && isCounselor
                        ? data.newAlertsCount
                        : 0,
          }))}
          activeTab={tab}
          onSelectTab={navigateTab}
          onBrandClick={() => navigateTab('Painel')}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          user={{ title: activeStaff.name, subtitle: activeStaff.role }}
          userInitials={staffInitials}
          onLogout={onLogout}
          logoutLabel="Sair da área"
          secondaryAction={{
            label: 'Visão estudante',
            tooltip: 'Visualizar como estudante',
            icon: <Eye size={15} aria-hidden="true" />,
            onClick: () =>
              onNotify?.(
                'A visualização do estudante é somente leitura a partir do painel administrativo. Saia para entrar como estudante.',
                'info'
              ),
          }}
          ariaLabel="Menu administrativo"
        />

        <main className="main-area">
          <TeacherTopbar
            tab={tab}
            activeStaff={activeStaff}
            staffInitials={staffInitials}
            mobileMenuOpen={mobileMenuOpen}
            onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
            onNavigateTab={navigateTab}
            onResetDemo={onResetDemo}
            onLogout={onLogout}
          />

          <div className="content">
            <div className="teacher-title">
              <span className="eyebrow">ADMINISTRAÇÃO ESCOLAR</span>
              <h1>{tab}</h1>
              <p>
                Ações de demonstração são fictícias, auditadas e registradas localmente em nome de{' '}
                <b>{activeStaff.name}</b>.
              </p>
            </div>

            <div key={tab} className="tab-panel-enter">
              {tab === 'Painel' && (
                <TeacherPanelTab
                  isCounselor={isCounselor}
                  isRector={isRector}
                  newAlertsCount={data.newAlertsCount}
                  inCareAlertsCount={data.inCareAlertsCount}
                  resolvedAlertsCount={data.resolvedAlertsCount}
                  alertThreshold={data.diagnosticConfig?.alertThreshold ?? 55}
                  campusesCount={(data.campuses || []).length}
                  avgNetworkEngagement={data.avgNetworkEngagement}
                  auditCount={data.audit.length}
                  studentsCount={data.students.length}
                  pendingOrdersCount={data.pendingOrdersCount}
                  missionsCount={data.missions.length}
                  totalIssued={data.totalIssued}
                  visiblePages={data.visiblePages}
                  onNavigateTab={navigateTab}
                />
              )}

              {tab === 'Governança' && canAccessGovernance && (
                <Suspense
                  fallback={
                    <div className="section-loading-fallback" role="status" aria-live="polite">
                      Carregando painel de governança…
                    </div>
                  }
                >
                  <GovernanceDashboard
                    campuses={data.campuses}
                    students={data.students}
                    missionCompletions={data.missionCompletions}
                    tutoringSessions={data.tutoringSessions}
                    canManageNetwork={isRector}
                    onRegisterGrant={handlers.handleRegisterGrant}
                    onRegisterSupportAction={handlers.handleRegisterSupportAction}
                  />
                </Suspense>
              )}

              {tab === 'Turmas' && canIssueImpact && (
                <TeacherClassesTab
                  pendingTutoringSessions={data.pendingTutoringSessions}
                  allClassroomSummaries={data.allClassroomSummaries}
                  onApproveTutoring={handlers.handleApproveTutoring}
                  onRejectTutoring={handlers.handleRejectTutoring}
                />
              )}

              {tab === 'Acolhimento' && isCounselor && (
                <CounselingAlertsTab
                  riskAlerts={data.riskAlerts}
                  campusNameMap={data.campusNameMap}
                  diagnosticConfig={data.diagnosticConfig}
                  newAlertsCount={data.newAlertsCount}
                  inCareAlertsCount={data.inCareAlertsCount}
                  resolvedAlertsCount={data.resolvedAlertsCount}
                  onSaveAlertUpdate={handlers.handleSaveAlertUpdate}
                  onSaveDiagnosticConfig={handlers.handleSaveDiagnosticConfig}
                />
              )}

              {tab === 'Estudantes' && !isCounselor && !isRector && (
                <TeacherStudentsTab students={data.students} />
              )}

              {tab === 'Emissões' && (
                <TeacherIssuancesTab
                  activeStaff={activeStaff}
                  isDirector={isDirector}
                  canIssueImpact={canIssueImpact}
                  students={data.students}
                  activeInitiatives={data.activeInitiatives}
                  issuances={data.issuances}
                  impactIssuances={data.impactIssuances}
                  impactRegulation={data.impactRegulation}
                  competencyBadgeCatalog={data.competencyBadgeCatalog}
                  pendingImpactIssuances={data.pendingImpactIssuances}
                  staffMonthlyImpactUsed={data.staffMonthlyImpactUsed}
                  onIssueCredit={handlers.handleIssueCredit}
                  onIssueCollectiveImpact={handlers.handleIssueImpact}
                  onApproveImpact={handlers.handleApproveImpact}
                  onRejectImpact={handlers.handleRejectImpact}
                />
              )}

              {tab === 'Iniciativas' && (
                <TeacherInitiativesTab
                  isDirector={isDirector}
                  initiatives={data.initiatives}
                  activeInitiativesCount={data.activeInitiatives.length}
                  pendingInitiativesCount={data.pendingInitiativesCount}
                  fundRemaining={data.fundRemaining}
                  fundReleasedTotal={data.fundReleasedTotal}
                  onApproveInitiative={handlers.handleApproveInitiative}
                  onCompleteInitiative={handlers.handleCompleteInitiative}
                  onReleaseMilestone={handlers.handleReleaseMilestone}
                />
              )}

              {tab === 'Missões' && (
                <TeacherMissionsTab
                  missions={data.missions}
                  missionCompletions={data.missionCompletions}
                />
              )}

              {tab === 'Pedidos' && (
                <TeacherOrdersTab
                  orders={data.orders}
                  pendingOrdersCount={data.pendingOrdersCount}
                  onApproveOrder={handlers.handleApproveOrder}
                  onRejectOrder={handlers.handleRejectOrder}
                  onRedeemOrder={handlers.handleRedeemOrder}
                />
              )}

              {tab === 'Auditoria' && activeStaff.role !== 'Cantina' && (
                <TeacherAuditTab visibleAudit={data.visibleAudit} activeRole={activeStaff.role} />
              )}
            </div>

            <footer>
              <span>Projeto educacional · IFPI Campus Piripiri</span>
              <span>© BANESC · Ambiente fictício</span>
            </footer>
          </div>
        </main>
      </div>

      <nav className="mobile-bottom-dock" aria-label="Navegação administrativa rápida">
        {data.visiblePages.slice(0, 4).map(({ name, icon: Icon }) => (
          <button
            key={name}
            type="button"
            className={tab === name ? 'active' : ''}
            aria-current={tab === name ? 'page' : undefined}
            onClick={() => navigateTab(name)}
          >
            <Icon size={18} aria-hidden="true" />
            <span>{name}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
