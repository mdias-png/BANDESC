import { ChevronRight, Eye, EyeOff, PiggyBank, Wallet } from 'lucide-react';

export default function BalanceCards({
  available,
  reserved,
  hideBalance,
  onToggleHideBalance,
  displayBalance,
  showActions = false,
  onOpenReserves,
}) {
  return (
    <div className="balance-grid">
      <section className="balance-card" aria-label="Saldo disponível">
        <div className="card-top">
          <span className="card-top-label">
            <span>Saldo disponível</span>
          </span>
          <div className="balance-actions">
            <button
              type="button"
              className="balance-eye-btn"
              onClick={onToggleHideBalance}
              aria-label={hideBalance ? 'Revelar saldo' : 'Ocultar saldo'}
              title={hideBalance ? 'Revelar saldo' : 'Ocultar saldo'}
            >
              {hideBalance ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
            <span className="wallet-icon" aria-hidden="true">
              <Wallet size={18} />
            </span>
          </div>
        </div>

        <div className="balance">{displayBalance(available)}</div>
        <div className="balance-sub">
          {showActions
            ? 'Pronto para usar em benefícios educativos'
            : 'Livre para compras ou novas reservas'}
        </div>

        {showActions && (
          <div className="card-footer">
            <span>
              <i aria-hidden="true" /> Simulado
            </span>
            <span>Atualizado agora</span>
          </div>
        )}
      </section>

      <section className="reserved-card" aria-label="Saldo reservado">
        <div className="card-top">
          <span>Saldo reservado</span>
          <span className="reserved-icon" aria-hidden="true">
            <PiggyBank size={18} />
          </span>
        </div>

        <div className="balance dark">{displayBalance(reserved)}</div>
        <div className="balance-sub">Inclui metas ativas e pedidos aguardando aprovação</div>

        {showActions && (
          <button type="button" className="text-link" onClick={onOpenReserves}>
            Gerenciar BANESC Reserva <ChevronRight size={15} aria-hidden="true" />
          </button>
        )}
      </section>
    </div>
  );
}
