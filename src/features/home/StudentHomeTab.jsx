import { BookOpen, ChevronRight, CreditCard, ShoppingBag } from 'lucide-react';
import EventsSection from '../../components/EventsSection.jsx';
import MissionsSection from '../../components/MissionsSection.jsx';
import ProductCard from '../../components/ProductCard.jsx';
import RankingPanel from '../../components/RankingPanel.jsx';
import BalanceCards from '../wallet/BalanceCards.jsx';

export default function StudentHomeTab({
  currentStudent,
  students,
  catalog,
  events,
  missions,
  eventAttendance,
  missionCompletions,
  hideBalance,
  onToggleHideBalance,
  displayBalance,
  onNavigateTab,
  onOpenReserves,
  onConfirmEvent,
  onCompleteMission,
  onBuy,
}) {
  return (
    <>
      <BalanceCards
        available={currentStudent.available}
        reserved={currentStudent.reserved}
        hideBalance={hideBalance}
        onToggleHideBalance={onToggleHideBalance}
        displayBalance={displayBalance}
        showActions
        onOpenReserves={onOpenReserves}
      />

      <div className="section-heading">
        <div>
          <h2>Acesso rápido</h2>
          <p>O que você gostaria de fazer agora?</p>
        </div>
      </div>

      <div className="quick-grid">
        <button type="button" onClick={() => onNavigateTab('Loja')}>
          <span className="quick-icon green" aria-hidden="true">
            <ShoppingBag size={18} />
          </span>
          <b>Ver loja</b>
          <small>Benefícios disponíveis</small>
          <ChevronRight className="quick-chevron" size={17} aria-hidden="true" />
        </button>

        <button type="button" onClick={() => onNavigateTab('Carteira')}>
          <span className="quick-icon blue" aria-hidden="true">
            <BookOpen size={18} />
          </span>
          <b>Minha carteira</b>
          <small>Extrato, metas e pedidos</small>
          <ChevronRight className="quick-chevron" size={17} aria-hidden="true" />
        </button>

        <button type="button" onClick={onOpenReserves}>
          <span className="quick-icon amber" aria-hidden="true">
            <CreditCard size={18} />
          </span>
          <b>Guardar CDU</b>
          <small>Planeje uma meta de reserva</small>
          <ChevronRight className="quick-chevron" size={17} aria-hidden="true" />
        </button>
      </div>

      <div className="section-heading">
        <div>
          <h2>Engajamento da escola</h2>
          <p>Acompanhe o ranking público por XP (opt-in)</p>
        </div>
        <button type="button" className="link-button" onClick={() => onNavigateTab('Ranking')}>
          Ver ranking <ChevronRight size={15} aria-hidden="true" />
        </button>
      </div>

      <RankingPanel
        students={students}
        selfId={currentStudent.id}
        embedded
        onOpenSettings={() => onNavigateTab('Configurações')}
      />

      <EventsSection
        events={events}
        attendance={eventAttendance}
        studentId={currentStudent.id}
        onConfirmEvent={onConfirmEvent}
      />

      <MissionsSection
        missions={missions}
        completions={missionCompletions}
        accountId={currentStudent.id}
        onCompleteMission={onCompleteMission}
      />

      <div className="section-heading product-title">
        <div>
          <h2>Em destaque</h2>
          <p>Benefícios educativos para você</p>
        </div>
        <button type="button" className="link-button" onClick={() => onNavigateTab('Loja')}>
          Ver loja <ChevronRight size={15} aria-hidden="true" />
        </button>
      </div>

      <div className="product-grid">
        {catalog.slice(0, 2).map((item) => (
          <ProductCard
            key={item.id}
            item={item}
            availableBalance={currentStudent.available}
            onBuy={onBuy}
          />
        ))}
      </div>

      <div className="tip">
        <span aria-hidden="true">✦</span>
        <div>
          <b>Dica financeira</b>
          <p>
            Antes de gastar, pense no que é prioridade para você. Reservar parte dos seus CDU ajuda
            a alcançar metas maiores sem comprometer o saldo.
          </p>
        </div>
      </div>
    </>
  );
}
