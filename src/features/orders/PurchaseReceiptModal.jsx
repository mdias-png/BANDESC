import { useEffect, useId, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Clock3,
  Copy,
  Printer,
  ReceiptText,
  ShieldCheck,
  X,
  XCircle,
} from 'lucide-react';
import ReceiptQrCode from '../../components/ReceiptQrCode.jsx';
import { formatCDU, formatDateTime } from '../../utils/format.js';
import styles from './PurchaseReceiptModal.module.css';

const STATUS_META = {
  approved: {
    label: 'Pronto para retirada na cantina',
    className: styles.statusApproved,
    icon: CheckCircle2,
  },
  pending: {
    label: 'Aguardando aprovação',
    className: styles.statusPending,
    icon: Clock3,
  },
  redeemed: {
    label: 'Entregue / Comprovante utilizado',
    className: styles.statusRedeemed,
    icon: ShieldCheck,
  },
  rejected: {
    label: 'Recusado (valor estornado)',
    className: styles.statusRejected,
    icon: XCircle,
  },
};

export default function PurchaseReceiptModal({ order, onClose }) {
  const titleId = useId();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!order) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose?.();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [order, onClose]);

  if (!order) return null;

  const statusMeta = STATUS_META[order.status] || STATUS_META.approved;
  const StatusIcon = statusMeta.icon;
  const voucherCode = order.voucherCode || order.id.slice(0, 8).toUpperCase();
  const qrPayload = `BANESC:${voucherCode}|${order.itemId}|${order.amount}`;

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard?.writeText(voucherCode);
    } catch {
      // Fallback silencioso se clipboard não estiver disponível
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className="profile-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose?.();
        }
      }}
      role="presentation"
    >
      <div
        className={`profile-modal modal-pop-in ${styles.modal}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <button
          type="button"
          className={`profile-close ${styles.noPrint}`}
          onClick={onClose}
          aria-label="Fechar comprovante"
        >
          <X size={18} />
        </button>

        <div className={styles.header}>
          <span className={styles.headerIcon} aria-hidden="true">
            <ReceiptText size={21} />
          </span>
          <div>
            <h3 id={titleId}>Nota de Compra · BANESC</h3>
            <small>IFPI Campus Piripiri · Comprovante digital auditável</small>
          </div>
        </div>

        <div className={styles.statusRow}>
          <span className={`${styles.statusPill} ${statusMeta.className}`}>
            <StatusIcon size={14} aria-hidden="true" />
            <span>{statusMeta.label}</span>
          </span>
          <small>{formatDateTime(order.createdAt)}</small>
        </div>

        <div className={styles.qrBox}>
          <div className={styles.qrFrame}>
            <ReceiptQrCode
              value={qrPayload}
              size={148}
              label={`QR Code do comprovante ${voucherCode}`}
            />
          </div>

          <div className={styles.codeRow}>
            <span className={styles.codeValue}>{voucherCode}</span>
            <button
              type="button"
              className={`${styles.copyBtn} ${styles.noPrint}`}
              onClick={handleCopyCode}
            >
              {copied ? (
                <>
                  <Check size={13} aria-hidden="true" />
                  <span>Copiado</span>
                </>
              ) : (
                <>
                  <Copy size={13} aria-hidden="true" />
                  <span>Copiar código</span>
                </>
              )}
            </button>
          </div>

          <p className={styles.qrHint}>
            Apresente este QR Code ou código na cantina para que o atendente valide a autenticidade
            e registre a entrega.
          </p>
        </div>

        <div className={styles.details}>
          <div className={styles.detailRow}>
            <span>Item</span>
            <strong>{order.itemName}</strong>
          </div>
          <div className={styles.detailRow}>
            <span>Estudante</span>
            <strong>{order.studentName}</strong>
          </div>
          {(order.studentClassroom || order.studentEnrollment) && (
            <div className={styles.detailRow}>
              <span>Turma / Matrícula</span>
              <strong>
                {[order.studentClassroom, order.studentEnrollment].filter(Boolean).join(' · ')}
              </strong>
            </div>
          )}
          <div className={styles.detailRow}>
            <span>Valor pago</span>
            <strong>{formatCDU(order.amount)}</strong>
          </div>
        </div>

        {order.status === 'redeemed' && order.redeemedAt && (
          <div className={styles.redeemNote}>
            <ShieldCheck size={16} aria-hidden="true" />
            <span>
              Validado e entregue em {formatDateTime(order.redeemedAt)} por{' '}
              {order.redeemedBy || 'Cantina'}.
            </span>
          </div>
        )}

        <div className={`${styles.actions} ${styles.noPrint}`}>
          <button type="button" className="secondary-btn" onClick={() => window.print()}>
            <Printer size={15} aria-hidden="true" />
            <span>Imprimir / PDF</span>
          </button>
          <button type="button" className="primary-btn" onClick={onClose}>
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
