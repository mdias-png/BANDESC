import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock3,
  QrCode,
  Search,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { formatCDU, formatDateTime } from '../../utils/format.js';
import styles from './VoucherValidatorBox.module.css';

function extractCode(raw) {
  const cleaned = String(raw || '').trim().toUpperCase();
  const match = cleaned.match(/BN-[A-Z0-9]{4,}/);
  return match ? match[0] : cleaned;
}

export default function VoucherValidatorBox({ orders, onRedeemOrder }) {
  const [codeInput, setCodeInput] = useState('');
  const [checkedCode, setCheckedCode] = useState('');

  const normalizedQuery = extractCode(checkedCode);
  const matchedOrder = normalizedQuery
    ? orders.find(
        (entry) =>
          entry.id === checkedCode.trim() ||
          (entry.voucherCode && entry.voucherCode.toUpperCase() === normalizedQuery)
      ) || null
    : null;

  const handleCheck = (event) => {
    event.preventDefault();
    setCheckedCode(codeInput.trim());
  };

  const handleConfirmDelivery = () => {
    if (!matchedOrder) return;
    const res = onRedeemOrder(matchedOrder.voucherCode || matchedOrder.id);
    if (res?.success) {
      setCodeInput('');
    }
  };

  const readyToPickupCount = orders.filter((entry) => entry.status === 'approved').length;

  return (
    <section
      className={`panel-card ${styles.card}`}
      aria-labelledby="voucher-validator-heading"
    >
      <div className="statement-head">
        <div className="panel-head-main">
          <span className="panel-icon-badge" aria-hidden="true">
            <QrCode size={20} />
          </span>
          <div>
            <h2 id="voucher-validator-heading">Validar nota / QR Code na Cantina</h2>
            <p>
              Digite ou cole o código do comprovante apresentado pelo estudante para conferir a
              veracidade e dar baixa na entrega
            </p>
          </div>
        </div>
        <span className="count">{readyToPickupCount} prontos p/ retirada</span>
      </div>

      <form className={styles.form} onSubmit={handleCheck}>
        <label className={styles.inputWrap} htmlFor="cantina-voucher-input">
          Código da nota ou leitura do QR
          <input
            id="cantina-voucher-input"
            type="text"
            placeholder="Ex.: BN-4829"
            value={codeInput}
            onChange={(event) => {
              setCodeInput(event.target.value);
              if (!event.target.value.trim()) {
                setCheckedCode('');
              }
            }}
          />
        </label>

        <button type="submit" className="primary-btn">
          <Search size={15} aria-hidden="true" />
          <span>Verificar nota</span>
        </button>
      </form>

      {checkedCode && !matchedOrder && (
        <div className={`${styles.resultBox} ${styles.resultDanger}`} role="alert">
          <div className={styles.resultHead}>
            <ShieldAlert size={18} aria-hidden="true" />
            <span>Comprovante não encontrado ({normalizedQuery})</span>
          </div>
          <small>
            Nenhuma compra registrada corresponde a este código. Peça ao estudante para conferir o
            comprovante original na Carteira do BANESC.
          </small>
        </div>
      )}

      {matchedOrder && matchedOrder.status === 'approved' && (
        <div className={`${styles.resultBox} ${styles.resultValid}`} role="status">
          <div className={styles.resultHead}>
            <CheckCircle2 size={18} aria-hidden="true" />
            <span>Nota autêntica · Pronta para entrega ({matchedOrder.voucherCode})</span>
          </div>

          <div className={styles.resultMeta}>
            <div>
              Item comprado
              <strong>{matchedOrder.itemName}</strong>
            </div>
            <div>
              Estudante
              <strong>{matchedOrder.studentName}</strong>
            </div>
            <div>
              Valor pago
              <strong>{formatCDU(matchedOrder.amount)}</strong>
            </div>
            <div>
              Emitida em
              <strong>{formatDateTime(matchedOrder.createdAt)}</strong>
            </div>
          </div>

          <div className={styles.resultActions}>
            <button type="button" className="approve-btn" onClick={handleConfirmDelivery}>
              <ShieldCheck size={15} aria-hidden="true" />
              <span>Confirmar entrega (Dar baixa)</span>
            </button>
          </div>
        </div>
      )}

      {matchedOrder && matchedOrder.status === 'redeemed' && (
        <div className={`${styles.resultBox} ${styles.resultDanger}`} role="alert">
          <div className={styles.resultHead}>
            <AlertTriangle size={18} aria-hidden="true" />
            <span>ATENÇÃO: Comprovante já utilizado ({matchedOrder.voucherCode})</span>
          </div>
          <small>
            Item <b>{matchedOrder.itemName}</b> ({matchedOrder.studentName}) já recebeu baixa em{' '}
            <b>{formatDateTime(matchedOrder.redeemedAt)}</b> por{' '}
            <b>{matchedOrder.redeemedBy || 'Cantina'}</b>. Não entregue novamente.
          </small>
          <div className={styles.resultActions}>
            <button
              type="button"
              className="secondary-btn"
              onClick={() => onRedeemOrder(matchedOrder.voucherCode || matchedOrder.id)}
            >
              Registrar tentativa na auditoria
            </button>
          </div>
        </div>
      )}

      {matchedOrder && matchedOrder.status === 'pending' && (
        <div className={`${styles.resultBox} ${styles.resultWarn}`} role="status">
          <div className={styles.resultHead}>
            <Clock3 size={18} aria-hidden="true" />
            <span>Pedido ainda aguardando aprovação ({matchedOrder.voucherCode})</span>
          </div>
          <small>
            O pedido de <b>{matchedOrder.itemName}</b> ({matchedOrder.studentName}) precisa ser
            aprovado na lista abaixo antes da entrega.
          </small>
        </div>
      )}

      {matchedOrder && matchedOrder.status === 'rejected' && (
        <div className={`${styles.resultBox} ${styles.resultDanger}`} role="alert">
          <div className={styles.resultHead}>
            <ShieldAlert size={18} aria-hidden="true" />
            <span>Pedido recusado e estornado ({matchedOrder.voucherCode})</span>
          </div>
          <small>
            Este comprovante foi cancelado e os CDU já foram devolvidos ao estudante.
          </small>
        </div>
      )}
    </section>
  );
}
