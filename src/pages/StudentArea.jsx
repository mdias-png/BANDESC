import { lazy, Suspense, useMemo, useRef, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { ChevronRight, Home, Lightbulb, ShoppingBag, Trophy, Users, Wallet } from 'lucide-react';
import ClassChallengesSection from '../components/ClassChallengesSection.jsx';
import FloatingSidebar from '../components/FloatingSidebar.jsx';
import PhotoAvatar from '../components/PhotoAvatar.jsx';
import RankingPanel from '../components/RankingPanel.jsx';
import StudentHomeTab from '../features/home/StudentHomeTab.jsx';
import StudentMobileDock from '../features/layout/StudentMobileDock.jsx';
import StudentTopbar from '../features/layout/StudentTopbar.jsx';
import PurchaseReceiptModal from '../features/orders/PurchaseReceiptModal.jsx';
import StudentSettingsTab from '../features/settings/StudentSettingsTab.jsx';
import StudentStoreTab from '../features/store/StudentStoreTab.jsx';
import StudentWalletTab from '../features/wallet/StudentWalletTab.jsx';
import { usePersistentState } from '../hooks/usePersistentState.js';
import { useStudentHandlers } from '../hooks/useStudentHandlers.js';
import { useActiveStudent, useDemoStore } from '../store/useDemoStore.js';
import { formatCDU } from '../utils/format.js';

const InitiativesSection = lazy(() => import('../components/InitiativesSection.jsx'));

const NAV_ITEMS = [
  { label: 'Início', icon: Home },
  { label: 'Carteira', icon: Wallet },
  { label: 'Turmas', icon: Users },
  { label: 'Iniciativas', icon: Lightbulb },
  { label: 'Ranking', icon: Trophy },
  { label: 'Loja', icon: ShoppingBag },
];

const STUDENT_SLUG_TO_TAB = {
  inicio: 'Início',
  carteira: 'Carteira',
  turmas: 'Turmas',
  iniciativas: 'Iniciativas',
  ranking: 'Ranking',
  loja: 'Loja',
  configuracoes: 'Configurações',
};

const STUDENT_TAB_TO_SLUG = {
  Início: 'inicio',
  Carteira: 'carteira',
  Turmas: 'turmas',
  Iniciativas: 'iniciativas',
  Ranking: 'ranking',
  Loja: 'loja',
  Configurações: 'configuracoes',
};

export default function StudentArea({ onLogout, onNotify, onResetDemo }) {
  const { section } = useParams();
  const navigate = useNavigate();
  const resolvedTab = STUDENT_SLUG_TO_TAB[section] || null;
  const tab = resolvedTab || 'Início';

  const [sidebarCollapsed, setSidebarCollapsed] = usePersistentState(
    'banesc-sidebar-collapsed',
    false
  );
  const [hideBalance, setHideBalance] = usePersistentState('banesc-hide-balance', false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [activeReceiptOrderId, setActiveReceiptOrderId] = useState(null);

  const reserveInputRef = useRef(null);

  const currentStudent = useActiveStudent();
  const students = useDemoStore((state) => state.students);
  const catalog = useDemoStore((state) => state.catalog);
  const events = useDemoStore((state) => state.events);
  const missions = useDemoStore((state) => state.missions);
  const eventAttendance = useDemoStore((state) => state.eventAttendance);
  const missionCompletions = useDemoStore((state) => state.missionCompletions);
  const reserves = useDemoStore((state) => state.reserves);
  const orders = useDemoStore((state) => state.orders);
  const classChallenges = useDemoStore((state) => state.classChallenges);
  const ladderLevels = useDemoStore((state) => state.ladderLevels);
  const tutoringSessions = useDemoStore((state) => state.tutoringSessions);
  const initiatives = useDemoStore((state) => state.initiatives);
  const competencyBadgeCatalog = useDemoStore((state) => state.competencyBadgeCatalog);

  const handlers = useStudentHandlers(currentStudent, onNotify);
  const studentTransactions = currentStudent?.transactions || [];

  const activeReserves = useMemo(
    () =>
      reserves.filter(
        (entry) => entry.accountId === currentStudent.id && entry.status === 'active'
      ),
    [reserves, currentStudent.id]
  );

  const studentOrders = useMemo(
    () => orders.filter((entry) => entry.accountId === currentStudent.id),
    [orders, currentStudent.id]
  );

  const activeReceiptOrder = useMemo(
    () => orders.find((entry) => entry.id === activeReceiptOrderId) || null,
    [orders, activeReceiptOrderId]
  );

  const handleBuyWithReceipt = (item) => {
    const result = handlers.handleBuy(item);
    if (result?.order?.id) {
      setActiveReceiptOrderId(result.order.id);
    }
  };

  const displayBalance = (value) => (hideBalance ? '•••• CDU' : formatCDU(value));

  const navigateTab = (nextTab) => {
    const slug = STUDENT_TAB_TO_SLUG[nextTab] || 'inicio';
    setMobileMenuOpen(false);
    setMoreMenuOpen(false);
    navigate(`/aluno/${slug}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenReserves = () => {
    setMobileMenuOpen(false);
    setMoreMenuOpen(false);
    navigate('/aluno/carteira');
    requestAnimationFrame(() => {
      reserveInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      reserveInputRef.current?.focus();
    });
  };

  if (!resolvedTab) {
    return <Navigate to="/aluno/inicio" replace />;
  }

  const showWelcomeHeader = tab === 'Início' || tab === 'Carteira';

  return (
    <div className={`app-shell ${sidebarCollapsed ? 'sidebar-is-collapsed' : ''}`}>
      <div className="shell-body">
        <FloatingSidebar
          brandSubtitle="Banco Escolar"
          navItems={NAV_ITEMS}
          activeTab={tab}
          onSelectTab={navigateTab}
          onBrandClick={() => navigateTab('Início')}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          user={{
            title: currentStudent.nickname,
            subtitle: currentStudent.classroom,
            student: currentStudent,
          }}
          onLogout={onLogout}
          logoutLabel="Sair da conta"
          showHelpCard
          ariaLabel="Menu do estudante"
        />

        <main className="main-area">
          <StudentTopbar
            tab={tab}
            currentStudent={currentStudent}
            mobileMenuOpen={mobileMenuOpen}
            onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
            onNavigateTab={navigateTab}
            onLogout={onLogout}
          />

          <div className="content">
            {showWelcomeHeader && (
              <div className="welcome">
                <PhotoAvatar student={currentStudent} size="large" />
                <div className="welcome-copy">
                  <div className="eyebrow">ÁREA DO ESTUDANTE</div>
                  <h1>{tab === 'Início' ? `Olá, ${currentStudent.nickname}!` : tab}</h1>
                  <p>
                    {currentStudent.classroom} · Matrícula {currentStudent.enrollment}
                  </p>
                </div>
                <button
                  type="button"
                  className="welcome-balance"
                  onClick={() => navigateTab('Carteira')}
                >
                  <span>CARTEIRA · SALDO PRIVADO</span>
                  <b>{displayBalance(currentStudent.available)}</b>
                  <small>
                    Ver carteira <ChevronRight size={13} aria-hidden="true" />
                  </small>
                </button>
              </div>
            )}

            <div key={tab} className="tab-panel-enter">
              {tab === 'Início' && (
                <StudentHomeTab
                  currentStudent={currentStudent}
                  students={students}
                  catalog={catalog}
                  events={events}
                  missions={missions}
                  eventAttendance={eventAttendance}
                  missionCompletions={missionCompletions}
                  hideBalance={hideBalance}
                  onToggleHideBalance={() => setHideBalance((prev) => !prev)}
                  displayBalance={displayBalance}
                  onNavigateTab={navigateTab}
                  onOpenReserves={handleOpenReserves}
                  onConfirmEvent={handlers.handleConfirmEvent}
                  onCompleteMission={handlers.handleCompleteMission}
                  onBuy={handleBuyWithReceipt}
                />
              )}

              {tab === 'Loja' && (
                <StudentStoreTab
                  catalog={catalog}
                  availableBalance={currentStudent.available}
                  onBuy={handleBuyWithReceipt}
                />
              )}

              {tab === 'Carteira' && (
                <StudentWalletTab
                  currentStudent={currentStudent}
                  activeReserves={activeReserves}
                  studentOrders={studentOrders}
                  studentTransactions={studentTransactions}
                  hideBalance={hideBalance}
                  onToggleHideBalance={() => setHideBalance((prev) => !prev)}
                  displayBalance={displayBalance}
                  reserveInputRef={reserveInputRef}
                  onCreateReserve={handlers.handleCreateReserve}
                  onRedeemReserve={handlers.handleRedeemReserve}
                  onOpenReceipt={(order) => setActiveReceiptOrderId(order.id)}
                />
              )}

              {tab === 'Turmas' && (
                <ClassChallengesSection
                  students={students}
                  currentStudent={currentStudent}
                  classChallenges={classChallenges}
                  ladderLevels={ladderLevels}
                  missionCompletions={missionCompletions}
                  tutoringSessions={tutoringSessions}
                  onRegisterTutoring={handlers.handleRegisterTutoring}
                />
              )}

              {tab === 'Iniciativas' && (
                <Suspense
                  fallback={
                    <div className="section-loading-fallback" role="status" aria-live="polite">
                      Carregando iniciativas estudantis…
                    </div>
                  }
                >
                  <InitiativesSection
                    initiatives={initiatives}
                    currentStudent={currentStudent}
                    competencyBadgeCatalog={competencyBadgeCatalog}
                    onCreateInitiative={handlers.handleCreateInitiative}
                    onJoinInitiative={handlers.handleJoinInitiative}
                    onSubmitFeedback={handlers.handleSubmitInitiativeFeedback}
                    onOpenSettings={() => navigateTab('Configurações')}
                  />
                </Suspense>
              )}

              {tab === 'Ranking' && (
                <RankingPanel
                  students={students}
                  selfId={currentStudent.id}
                  onOpenSettings={() => navigateTab('Configurações')}
                />
              )}

              {tab === 'Configurações' && (
                <StudentSettingsTab
                  currentStudent={currentStudent}
                  competencyBadgeCatalog={competencyBadgeCatalog}
                  hideBalance={hideBalance}
                  onSetHideBalance={setHideBalance}
                  onTogglePrivacy={handlers.handleTogglePrivacy}
                  onSaveNickname={handlers.handleSaveNickname}
                  onSavePhoto={handlers.handleSavePhoto}
                  onResetDemo={onResetDemo}
                />
              )}
            </div>

            <footer>
              <span>Projeto educacional · IFPI Campus Piripiri</span>
              <span>© BANESC · Ambiente fictício</span>
            </footer>
          </div>
        </main>
      </div>

      <StudentMobileDock
        tab={tab}
        moreMenuOpen={moreMenuOpen}
        onSetMoreMenuOpen={setMoreMenuOpen}
        onNavigateTab={navigateTab}
      />

      <PurchaseReceiptModal
        order={activeReceiptOrder}
        onClose={() => setActiveReceiptOrderId(null)}
      />
    </div>
  );
}
