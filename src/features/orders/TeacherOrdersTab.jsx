import { Check, ClipboardList, Info, ShieldCheck, X } from 'lucide-react';
import { formatCDU, formatDateTime } from '../../utils/format.js';
import VoucherValidatorBox from './VoucherValidatorBox.jsx';

const ORDER_STATUS_LABELS = {
  pending: 'Pendente',
  approved: 'Pronto p/ retirada',
  redeemed: 'Entregue',
  rejected: 'Recusado',
};

export default function TeacherOrdersTab({
  orders,
  pendingOrdersCount,
  onApproveOrder,
  onRejectOrder,
  onRedeemOrder,
}) {
  return (
    <div>
      {onRedeemOrder && <VoucherValidatorBox orders={orders} onRedeemOrder={onRedeemOrder} />}

      <section className="admin-table" aria-labelledby="teacher-orders-heading">
        <div className="admin-table-head">
          <b id="teacher-orders-heading">Pedidos e comprovantes ({orders.length})</b>
          <span className="count">{pendingOrdersCount} pendentes de aprovação</span>
        </div>

        {orders.length > 0 ? (
          orders.map((order) => (
            <div className="admin-row order-row" key={order.id}>
              <ClipboardList size={18} aria-hidden="true" />
              <span>
                <b>
                  {order.itemName || order.itemId} · {order.studentName}
                  {order.voucherCode ? ` · Nota ${order.voucherCode}` : ''}
                </b>
                <small>
                  Criado em {formatDateTime(order.createdAt)}
                  {order.redeemedAt
                    ? ` · Entregue em ${formatDateTime(order.redeemedAt)} (${order.redeemedBy || 'Cantina'})`
                    : order.decidedBy
                      ? ` · ${order.decidedBy}`
                      : ''}
                </small>
              </span>
              <span className={`status-badge status-${order.status}`}>
                {ORDER_STATUS_LABELS[order.status] || order.status}
              </span>
              <strong>{formatCDU(order.amount)}</strong>

              {order.status === 'pending' && (
                <div className="order-actions">
                  <button
                    type="button"
                    className="approve-btn"
                    onClick={() => onApproveOrder(order.id)}
                  >
                    <Check size={15} aria-hidden="true" /> Aprovar
                  </button>
                  <button
                    type="button"
                    className="reject-btn"
                    onClick={() => onRejectOrder(order.id)}
                  >
                    <X size={15} aria-hidden="true" /> Recusar
                  </button>
                </div>
              )}

              {order.status === 'approved' && onRedeemOrder && (
                <div className="order-actions">
                  <button
                    type="button"
                    className="approve-btn"
                    onClick={() => onRedeemOrder(order.voucherCode || order.id)}
                  >
                    <ShieldCheck size={15} aria-hidden="true" /> Dar baixa
                  </button>
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="empty-state-box">
            <Info size={16} aria-hidden="true" />
            <span>
              Nenhum pedido ou comprovante registrado. Realize uma compra na área do estudante para
              gerar a nota com QR Code e validar aqui na Cantina.
            </span>
          </div>
        )}
      </section>
    </div>
  );
}
