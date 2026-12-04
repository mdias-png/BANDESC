import { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Bookmark,
  Clock3,
  Info,
  Lock,
  PiggyBank,
  QrCode,
  Unlock,
} from 'lucide-react';
import { formatCDU, formatDateTime } from '../../utils/format.js';
import BalanceCards from './BalanceCards.jsx';

const ORDER_STATUS_LABELS = {
  pending: 'Pendente',
  approved: 'Pronto p/ retirada',
  redeemed: 'Entregue',
  rejected: 'Recusado',
};

export default function StudentWalletTab({
  currentStudent,
  activeReserves,
  studentOrders,
  studentTransactions,
  hideBalance,
  onToggleHideBalance,
  displayBalance,
  reserveInputRef,
  onCreateReserve,
  onRedeemReserve,
  onOpenReceipt,
}) {
  const [reserveGoal, setReserveGoal] = useState('');
  const [reserveAmount, setReserveAmount] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    const result = onCreateReserve({ goal: reserveGoal, amount: reserveAmount });
    if (!result?.error) {
      setReserveGoal('');
      setReserveAmount('');
    }
  };

  return (
    <div className="wallet-stack">
      <BalanceCards
        available={currentStudent.available}
        reserved={currentStudent.reserved}
        hideBalance={hideBalance}
        onToggleHideBalance={onToggleHideBalance}
        displayBalance={displayBalance}
        showActions={false}
      />

      <section className="panel-card" aria-labelledby="reserves-heading">
        <div className="statement-head">
          <div className="panel-head-main">
            <span className="panel-icon-badge" aria-hidden="true">
              <Bookmark size={20} />
            </span>
            <div>
              <h2 id="reserves-heading">BANESC Reserva (Metas)</h2>
              <p>Separe CDU do saldo disponível para planejar objetivos maiores</p>
            </div>
          </div>
          <span className="count">{activeReserves.length} ativas</span>
        </div>

        <form className="inline-form" onSubmit={handleSubmit}>
          <label>
            Nome da meta
            <input
              ref={reserveInputRef}
              type="text"
              required
              placeholder="Ex.: Mochila institucional"
              value={reserveGoal}
              onChange={(event) => setReserveGoal(event.target.value)}
            />
          </label>
          <label>
            Valor em CDU
            <input
              type="number"
              min="1"
              required
              placeholder="Ex.: 50"
              value={reserveAmount}
              onChange={(event) => setReserveAmount(event.target.value)}
            />
          </label>
          <button type="submit" className="primary-btn">
            <PiggyBank size={16} aria-hidden="true" /> Reservar CDU
          </button>
        </form>

        {activeReserves.length > 0 ? (
          <div className="list-rows">
            {activeReserves.map((reserve) => (
              <div className="list-row" key={reserve.id}>
                <span className="tx-icon reserve" aria-hidden="true">
                  <Lock size={16} />
                </span>
                <div className="tx-desc">
                  <b>{reserve.goal}</b>
                  <small>Criada em {formatDateTime(reserve.createdAt)}</small>
                </div>
                <strong className="reserve">{formatCDU(reserve.amount)}</strong>
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() => onRedeemReserve(reserve.id)}
                >
                  <Unlock size={14} aria-hidden="true" /> Resgatar
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state-box">
            <Info size={16} aria-hidden="true" />
            <span>Nenhuma reserva de meta ativa no momento.</span>
          </div>
        )}
      </section>

      <section className="panel-card" aria-labelledby="student-orders-heading">
        <div className="statement-head">
          <div>
            <h2 id="student-orders-heading">Meus comprovantes e pedidos</h2>
            <p>Apresente a nota com QR Code na cantina para validar e retirar sua compra</p>
          </div>
          <span className="count">{studentOrders.length} registros</span>
        </div>

        {studentOrders.length > 0 ? (
          <div className="list-rows">
            {studentOrders.map((order) => (
              <div className="list-row" key={order.id}>
                <div className="tx-desc">
                  <b>
                    {order.itemName}
                    {order.voucherCode ? ` · ${order.voucherCode}` : ''}
                  </b>
                  <small>
                    Comprado em {formatDateTime(order.createdAt)}
                    {order.redeemedAt
                      ? ` · Retirado em ${formatDateTime(order.redeemedAt)}`
                      : order.decidedBy
                        ? ` · ${order.decidedBy}`
                        : ''}
                  </small>
                </div>
                <span className={`status-badge status-${order.status}`}>
                  {ORDER_STATUS_LABELS[order.status] || order.status}
                </span>
                <strong>{formatCDU(order.amount)}</strong>
                {onOpenReceipt && (
                  <button
                    type="button"
                    className="secondary-btn"
                    onClick={() => onOpenReceipt(order)}
                  >
                    <QrCode size={14} aria-hidden="true" /> Ver nota
                  </button>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state-box">
            <Info size={16} aria-hidden="true" />
            <span>
              Nenhuma compra registrada ainda. Compre um item na Loja para gerar sua nota com QR
              Code.
            </span>
          </div>
        )}
      </section>

      <section className="statement" aria-labelledby="statement-heading">
        <div className="statement-head">
          <div>
            <h2 id="statement-heading">Movimentações</h2>
            <p>Histórico completo e auditável da sua conta de demonstração</p>
          </div>
          <span className="count">{studentTransactions.length} registros</span>
        </div>

        {studentTransactions.map((tx) => {
          const isCreditLike = tx.type === 'credit' || tx.type === 'release';
          const prefix =
            tx.type === 'credit'
              ? '+'
              : tx.type === 'debit'
                ? '−'
                : tx.type === 'reserve'
                  ? '⇄ '
                  : '+';

          return (
            <div className="transaction" key={tx.id}>
              <span className={`tx-icon ${tx.type}`} aria-hidden="true">
                {tx.type === 'reserve' ? (
                  <Lock size={16} />
                ) : tx.type === 'release' ? (
                  <Unlock size={16} />
                ) : isCreditLike ? (
                  <ArrowDownLeft size={18} />
                ) : (
                  <ArrowUpRight size={18} />
                )}
              </span>
              <div className="tx-desc">
                <b>{tx.label}</b>
                <small>
                  <Clock3 size={12} aria-hidden="true" /> {formatDateTime(tx.date)}
                </small>
              </div>
              <strong className={tx.type}>
                {prefix}
                {formatCDU(tx.amount)}
              </strong>
            </div>
          );
        })}
      </section>
    </div>
  );
}
