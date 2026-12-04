import { useDemoStore } from '../store/useDemoStore.js';
import { formatCDU } from '../utils/format.js';

export function useTeacherHandlers(onNotify) {
  const issueCredit = useDemoStore((state) => state.issueCredit);
  const issueCollectiveImpact = useDemoStore((state) => state.issueCollectiveImpact);
  const approveImpactIssuance = useDemoStore((state) => state.approveImpactIssuance);
  const rejectImpactIssuance = useDemoStore((state) => state.rejectImpactIssuance);
  const approveInitiative = useDemoStore((state) => state.approveInitiative);
  const completeInitiative = useDemoStore((state) => state.completeInitiative);
  const releaseInitiativeMilestone = useDemoStore((state) => state.releaseInitiativeMilestone);
  const approveTutoringSession = useDemoStore((state) => state.approveTutoringSession);
  const rejectTutoringSession = useDemoStore((state) => state.rejectTutoringSession);
  const approveOrder = useDemoStore((state) => state.approveOrder);
  const rejectOrder = useDemoStore((state) => state.rejectOrder);
  const redeemOrder = useDemoStore((state) => state.redeemOrder);
  const updateRiskAlert = useDemoStore((state) => state.updateRiskAlert);
  const updateDiagnosticConfig = useDemoStore((state) => state.updateDiagnosticConfig);
  const registerCampusGrant = useDemoStore((state) => state.registerCampusGrant);
  const registerCampusSupportAction = useDemoStore((state) => state.registerCampusSupportAction);

  const handleIssueCredit = (payload) => {
    const result = issueCredit(payload);
    if (result.error) {
      onNotify?.(result.error, 'error');
      return { ok: false, message: result.error };
    }
    const message = `Emissão de ${formatCDU(result.entry.amount)} registrada para ${result.entry.studentName} e auditada.`;
    onNotify?.(message, 'success');
    return { ok: true, message };
  };

  const handleIssueImpact = (payload) => {
    const result = issueCollectiveImpact(payload);
    if (result.error) {
      onNotify?.(result.error, 'error');
      return { ok: false, message: result.error };
    }
    const message = result.pendingApproval
      ? `Emissão por Impacto Coletivo (${formatCDU(result.entry.amount)}) enviada para aprovação da Direção de Ensino.`
      : `Bonificação por Impacto Coletivo registrada para ${result.entry.studentName} (+${formatCDU(
          result.entry.amount
        )}${result.entry.xpAmount ? `, +${result.entry.xpAmount} XP` : ''}) e auditada.`;
    onNotify?.(message, result.pendingApproval ? 'info' : 'success');
    return { ok: true, message };
  };

  const handleApproveImpact = (id) => {
    const res = approveImpactIssuance(id);
    onNotify?.(
      res.error || 'Emissão por Impacto Coletivo aprovada e creditada com auditoria.',
      res.error ? 'error' : 'success'
    );
  };

  const handleRejectImpact = (id) => {
    const res = rejectImpactIssuance(id);
    onNotify?.(
      res.error || 'Emissão por Impacto Coletivo recusada e registrada na auditoria.',
      res.error ? 'error' : 'info'
    );
  };

  const handleApproveInitiative = (id) => {
    const res = approveInitiative(id);
    onNotify?.(
      res.error || 'Iniciativa aprovada! Estudantes já podem participar e registrar retornos.',
      res.error ? 'error' : 'success'
    );
  };

  const handleCompleteInitiative = (id) => {
    const res = completeInitiative(id);
    if (res.error) {
      onNotify?.(res.error, 'error');
      return;
    }
    const badgeNote =
      res.grantedBadges?.length > 0
        ? ` Selo concedido automaticamente: ${res.grantedBadges.join(', ')}.`
        : '';
    onNotify?.(`Iniciativa concluída e auditada.${badgeNote}`, 'success');
  };

  const handleReleaseMilestone = (initiativeId, milestoneId) => {
    const res = releaseInitiativeMilestone({ initiativeId, milestoneId });
    onNotify?.(
      res.error ||
        `Aporte de ${formatCDU(res.amount)} liberado do Fundo de Patrocínio para ${res.leaderName}.`,
      res.error ? 'error' : 'success'
    );
  };

  const handleApproveTutoring = (id) => {
    const res = approveTutoringSession(id);
    onNotify?.(
      res.error || 'Tutoria validada! XP creditado e progresso coletivo da turma atualizado.',
      res.error ? 'error' : 'success'
    );
  };

  const handleRejectTutoring = (id) => {
    const res = rejectTutoringSession(id);
    onNotify?.(
      res.error || 'Sessão de tutoria recusada e registrada na auditoria.',
      res.error ? 'error' : 'info'
    );
  };

  const handleApproveOrder = (id) => {
    const res = approveOrder(id);
    onNotify?.(
      res.error || 'Pedido aprovado! Reserva convertida em débito auditado.',
      res.error ? 'error' : 'success'
    );
  };

  const handleRejectOrder = (id) => {
    const res = rejectOrder(id);
    onNotify?.(
      res.error || 'Pedido recusado! Valor devolvido ao saldo disponível do estudante.',
      res.error ? 'error' : 'info'
    );
  };

  const handleRedeemOrder = (codeOrId) => {
    const res = redeemOrder(codeOrId);
    onNotify?.(
      res.error ||
        `Entrega confirmada! Nota ${res.order?.voucherCode || ''} baixada e registrada na auditoria.`,
      res.error ? 'error' : 'success'
    );
    return res;
  };

  const handleSaveAlertUpdate = (payload) => {
    const res = updateRiskAlert(payload);
    onNotify?.(
      res.error || 'Acompanhamento de acolhimento atualizado com registro sigiloso.',
      res.error ? 'error' : 'success'
    );
    return !res.error;
  };

  const handleSaveDiagnosticConfig = (payload) => {
    const res = updateDiagnosticConfig(payload);
    if (res.error) {
      onNotify?.(res.error, 'error');
      return;
    }
    onNotify?.(
      `Parâmetros calibrados! ${res.alertCount} ${
        res.alertCount === 1 ? 'alerta de acolhimento ativo' : 'alertas de acolhimento ativos'
      }.`,
      'info'
    );
  };

  const handleRegisterGrant = (payload) => {
    const res = registerCampusGrant(payload);
    onNotify?.(
      res.error || 'Aporte de Incentivo de Excelência registrado e auditado.',
      res.error ? 'error' : 'success'
    );
    return res;
  };

  const handleRegisterSupportAction = (payload) => {
    const res = registerCampusSupportAction(payload);
    onNotify?.(
      res.error || 'Ação de Diagnóstico Institucional Prioritário registrada e auditada.',
      res.error ? 'error' : 'success'
    );
    return res;
  };

  return {
    handleIssueCredit,
    handleIssueImpact,
    handleApproveImpact,
    handleRejectImpact,
    handleApproveInitiative,
    handleCompleteInitiative,
    handleReleaseMilestone,
    handleApproveTutoring,
    handleRejectTutoring,
    handleApproveOrder,
    handleRejectOrder,
    handleRedeemOrder,
    handleSaveAlertUpdate,
    handleSaveDiagnosticConfig,
    handleRegisterGrant,
    handleRegisterSupportAction,
  };
}
