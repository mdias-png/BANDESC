import { beforeEach, describe, expect, it } from 'vitest';
import { STORAGE_KEY, useDemoStore } from '../store/useDemoStore.js';

describe('Carteira, compras e reservas (useDemoStore)', () => {
  beforeEach(() => {
    localStorage.clear();
    useDemoStore.getState().reset();
    useDemoStore.getState().setSession('student', null, 'aluno-001', true);
  });

  it('não mantém state.account na store (saldo vem exclusivamente de students)', () => {
    const state = useDemoStore.getState();
    expect('account' in state).toBe(false);
    expect(state.students[0].available).toBe(250);
    expect(STORAGE_KEY).toBe('banesc-laboratorio-v21');
  });

  it('purchase debita corretamente e nunca deixa saldo negativo', () => {
    // aluno-001 inicia com 250 CDU; mochila está indisponível no catálogo
    const fail = useDemoStore.getState().purchase('mochila');
    expect(fail.error).toMatch(/estoque/i);
    expect(useDemoStore.getState().students[0].available).toBe(250);

    // caneta custa 20 CDU
    const ok = useDemoStore.getState().purchase('caneta');
    expect(ok.error).toBeUndefined();
    expect(ok.requiresApproval).toBe(false);
    expect(useDemoStore.getState().students[0].available).toBe(230);
    expect(useDemoStore.getState().students[0].available).toBeGreaterThanOrEqual(0);
  });

  it('purchase respeita estoque quando o item possui stock numérico e devolve estoque em recusa', () => {
    useDemoStore.setState((state) => ({
      catalog: state.catalog.map((item) =>
        item.id === 'caneta' ? { ...item, stock: 1 } : item
      ),
    }));

    const first = useDemoStore.getState().purchase('caneta');
    expect(first.error).toBeUndefined();
    expect(useDemoStore.getState().catalog.find((i) => i.id === 'caneta').stock).toBe(0);

    const second = useDemoStore.getState().purchase('caneta');
    expect(second.error).toMatch(/estoque/i);
    expect(useDemoStore.getState().students[0].available).toBe(230);
  });

  it('createReserve valida inteiros positivos, bloqueia saldo insuficiente e redeemReserve devolve o saldo', () => {
    const invalidDecimal = useDemoStore.getState().createReserve({ goal: 'Meta', amount: 12.5 });
    expect(invalidDecimal.error).toMatch(/inteiro/i);

    const tooMuch = useDemoStore.getState().createReserve({ goal: 'Meta cara', amount: 500 });
    expect(tooMuch.error).toMatch(/insuficiente/i);

    const created = useDemoStore.getState().createReserve({ goal: 'Caderno novo', amount: 100 });
    expect(created.reserve).toBeDefined();
    expect(useDemoStore.getState().students[0].available).toBe(150);
    expect(useDemoStore.getState().students[0].reserved).toBe(100);

    const redeemed = useDemoStore.getState().redeemReserve(created.reserve.id);
    expect(redeemed.success).toBe(true);
    expect(useDemoStore.getState().students[0].available).toBe(250);
    expect(useDemoStore.getState().students[0].reserved).toBe(0);
  });

  it('gera nota com código único na compra, permite baixa pela Cantina e bloqueia reutilização', () => {
    const buy = useDemoStore.getState().purchase('caneta');
    expect(buy.error).toBeUndefined();
    expect(buy.order).toBeDefined();
    expect(buy.order.voucherCode).toMatch(/^BN-[A-Z0-9]{4}$/);
    expect(buy.order.status).toBe('approved');

    // Troca para o perfil Cantina (staff-003) e valida via código do QR
    useDemoStore.getState().setSession('teacher', 'staff-003', 'aluno-001', true);
    const firstRedeem = useDemoStore
      .getState()
      .redeemOrder(`BANESC:${buy.order.voucherCode}|caneta|20`);
    expect(firstRedeem.success).toBe(true);
    expect(firstRedeem.order.status).toBe('redeemed');
    expect(firstRedeem.order.redeemedAt).toBeTruthy();

    // Segunda tentativa com o mesmo código deve falhar e registrar auditoria
    const secondRedeem = useDemoStore.getState().redeemOrder(buy.order.voucherCode);
    expect(secondRedeem.error).toMatch(/já foi utilizado/i);
    expect(secondRedeem.alreadyRedeemed).toBe(true);
    expect(useDemoStore.getState().audit[0].action).toMatch(/reuso de comprovante/i);
  });
});
