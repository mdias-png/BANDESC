import { beforeEach, describe, expect, it } from 'vitest';
import { useDemoStore } from '../store/useDemoStore.js';
import { assertStaffRole, STAFF_ROLES } from '../utils/permissions.js';

describe('RBAC, permissions.js e validação de issueCredit', () => {
  beforeEach(() => {
    localStorage.clear();
    useDemoStore.getState().reset();
  });

  it('assertStaffRole permite papéis autorizados e bloqueia papéis não autorizados', () => {
    expect(
      assertStaffRole({ role: STAFF_ROLES.DIRECTOR }, [STAFF_ROLES.DIRECTOR]).ok
    ).toBe(true);

    const denied = assertStaffRole(
      { role: STAFF_ROLES.CANTEEN },
      [STAFF_ROLES.TEACHER, STAFF_ROLES.DIRECTOR],
      'emissão de CDU'
    );
    expect(denied.ok).toBe(false);
    expect(denied.error).toContain('Permissão insuficiente');
  });

  it('issueCredit bloqueia estudante e perfis sem permissão mesmo chamado direto pela store e registra na auditoria', () => {
    const initialBalance = useDemoStore.getState().students[0].available;

    // Estudante tentando chamar issueCredit diretamente
    useDemoStore.getState().setSession('student', null, 'aluno-001', true);
    const studentAttempt = useDemoStore.getState().issueCredit({
      studentId: 'aluno-001',
      eventId: 'evt-hack-1',
      action: 'Tentativa direta',
      amount: 100,
    });
    expect(studentAttempt.error).toMatch(/acesso negado/i);
    expect(useDemoStore.getState().students[0].available).toBe(initialBalance);
    expect(useDemoStore.getState().audit[0].action).toBe('Tentativa bloqueada por RBAC');

    // Cantina (srv-003) tentando emitir CDU
    useDemoStore.getState().setSession('teacher', 'srv-003', 'aluno-001', true);
    const canteenAttempt = useDemoStore.getState().issueCredit({
      studentId: 'aluno-001',
      eventId: 'evt-hack-2',
      action: 'Tentativa cantina',
      amount: 50,
    });
    expect(canteenAttempt.error).toMatch(/permissão insuficiente/i);
    expect(useDemoStore.getState().students[0].available).toBe(initialBalance);
    expect(useDemoStore.getState().audit[0].action).toBe('Tentativa bloqueada por RBAC');
  });

  it('issueCredit valida inteiros entre 1 e 10.000 e garante idempotência de eventId', () => {
    useDemoStore.getState().setSession('teacher', 'srv-001', 'aluno-001', true);

    expect(
      useDemoStore.getState().issueCredit({
        studentId: 'aluno-001',
        eventId: 'evt-dec',
        action: 'Decimal',
        amount: 10.5,
      }).error
    ).toMatch(/inteiro/i);

    expect(
      useDemoStore.getState().issueCredit({
        studentId: 'aluno-001',
        eventId: 'evt-zero',
        action: 'Zero',
        amount: 0,
      }).error
    ).toBeDefined();

    expect(
      useDemoStore.getState().issueCredit({
        studentId: 'aluno-001',
        eventId: 'evt-max',
        action: 'Acima do limite',
        amount: 10001,
      }).error
    ).toMatch(/10\.000/);

    const ok = useDemoStore.getState().issueCredit({
      studentId: 'aluno-001',
      eventId: 'evt-unico-01',
      action: 'Feira de Ciências',
      amount: 120,
    });
    expect(ok.entry).toBeDefined();
    expect(useDemoStore.getState().students[0].available).toBe(370);

    const dup = useDemoStore.getState().issueCredit({
      studentId: 'aluno-001',
      eventId: 'EVT-UNICO-01',
      action: 'Tentativa duplicada',
      amount: 120,
    });
    expect(dup.error).toMatch(/já foi lançado/i);
    expect(useDemoStore.getState().students[0].available).toBe(370);
  });

  it('ações administrativas críticas bloqueiam papéis incorretos direto na store', () => {
    // Professora tentando liberar aporte (exclusivo Direção de Ensino)
    useDemoStore.getState().setSession('teacher', 'srv-001', 'aluno-001', true);
    expect(
      useDemoStore
        .getState()
        .releaseInitiativeMilestone({ initiativeId: 'ini-001', milestoneId: 'ms-ini-001-2' })
        .error
    ).toMatch(/permissão insuficiente/i);

    // Direção tentando editar alerta sigiloso (exclusivo Orientação/Psicologia)
    useDemoStore.getState().setSession('teacher', 'srv-002', 'aluno-001', true);
    const alertId = useDemoStore.getState().riskAlerts[0].id;
    expect(
      useDemoStore.getState().updateRiskAlert({ alertId, status: 'acompanhado' }).error
    ).toMatch(/permissão insuficiente/i);

    // Direção tentando registrar aporte intercampi (exclusivo Reitoria)
    expect(
      useDemoStore.getState().registerCampusGrant({
        campusId: 'campus-piripiri',
        type: 'Recurso Material',
        title: 'Kit',
        valueLabel: 'R$ 5.000',
      }).error
    ).toMatch(/permissão insuficiente/i);
  });
});
