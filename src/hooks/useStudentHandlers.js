import { useDemoStore } from '../store/useDemoStore.js';
import { formatCDU } from '../utils/format.js';

export function useStudentHandlers(currentStudent, onNotify) {
  const confirmEvent = useDemoStore((state) => state.confirmEvent);
  const completeMission = useDemoStore((state) => state.completeMission);
  const purchase = useDemoStore((state) => state.purchase);
  const createReserve = useDemoStore((state) => state.createReserve);
  const redeemReserve = useDemoStore((state) => state.redeemReserve);
  const registerTutoringSession = useDemoStore((state) => state.registerTutoringSession);
  const createInitiative = useDemoStore((state) => state.createInitiative);
  const joinInitiative = useDemoStore((state) => state.joinInitiative);
  const submitInitiativeFeedback = useDemoStore((state) => state.submitInitiativeFeedback);
  const setPhoto = useDemoStore((state) => state.setPhoto);
  const setPrivacyPreferences = useDemoStore((state) => state.setPrivacyPreferences);

  const handleBuy = (item) => {
    const result = purchase(item.id);
    if (result.error) {
      onNotify(result.error, 'error');
      return result;
    }
    if (result.requiresApproval) {
      onNotify(
        `Pedido enviado para aprovação! ${formatCDU(item.price)} reservados até a decisão.`,
        'info'
      );
      return result;
    }
    onNotify(
      `Compra confirmada! Nota ${result.order?.voucherCode || ''} gerada (${formatCDU(item.price)} debitados).`,
      'success'
    );
    return result;
  };

  const handleConfirmEvent = (eventId) => {
    const result = confirmEvent(eventId);
    if (result?.error) {
      onNotify(result.error, 'error');
      return;
    }
    onNotify(
      `Presença confirmada! +${formatCDU(result.event.bonus)} e +${result.xpGain} XP creditados.`,
      'success'
    );
  };

  const handleCompleteMission = (missionId) => {
    const result = completeMission(missionId);
    if (result?.error) {
      onNotify(result.error, 'error');
      return;
    }
    onNotify(
      `Missão concluída! +${formatCDU(result.mission.reward)} e +${result.xpGain} XP creditados.`,
      'success'
    );
  };

  const handleCreateReserve = ({ goal, amount }) => {
    const result = createReserve({ goal, amount });
    if (result.error) {
      onNotify(result.error, 'error');
      return result;
    }
    onNotify(
      `Reserva "${result.reserve.goal}" criada (${formatCDU(result.reserve.amount)}).`,
      'success'
    );
    return result;
  };

  const handleRedeemReserve = (reserveId) => {
    const result = redeemReserve(reserveId);
    if (result.error) {
      onNotify(result.error, 'error');
      return;
    }
    onNotify(`Reserva "${result.reserve.goal}" resgatada para o saldo disponível.`, 'success');
  };

  const handleRegisterTutoring = ({ supportedStudentId, topic }) => {
    const result = registerTutoringSession({ supportedStudentId, topic });
    if (result?.error) {
      onNotify(result.error, 'error');
      return result;
    }
    onNotify(
      `Tutoria enviada para validação docente! Assim que validada, soma +15 XP e impulsiona o progresso de ${currentStudent.classroom}.`,
      'info'
    );
    return result;
  };

  const handleCreateInitiative = (payload) => {
    const result = createInitiative(payload);
    if (result?.error) {
      onNotify(result.error, 'error');
      return result;
    }
    onNotify(
      `Iniciativa "${result.initiative.title}" enviada para aprovação da Direção de Ensino.`,
      'success'
    );
    return result;
  };

  const handleJoinInitiative = (initiativeId) => {
    const result = joinInitiative(initiativeId);
    if (result?.error) {
      onNotify(result.error, 'error');
      return result;
    }
    onNotify(`Participação confirmada! +${result.xpGain} XP creditados.`, 'success');
    return result;
  };

  const handleSubmitInitiativeFeedback = (payload) => {
    const result = submitInitiativeFeedback(payload);
    if (result?.error) {
      onNotify(result.error, 'error');
      return result;
    }
    onNotify(
      `Retorno qualitativo anônimo registrado! +${result.xpGain} XP creditados.`,
      'success'
    );
    return result;
  };

  const handleSavePhoto = (photoInput) => {
    const result = setPhoto(currentStudent.id, photoInput);
    if (result?.error) {
      onNotify(result.error, 'error');
      return false;
    }
    onNotify(
      photoInput.trim() ? 'Foto de perfil atualizada na demonstração.' : 'Foto removida.',
      'success'
    );
    return true;
  };

  const handleSaveNickname = (nicknameInput) => {
    const cleaned = nicknameInput.trim();
    if (!cleaned) {
      onNotify('Informe um apelido válido para exibir no ranking.', 'error');
      return false;
    }
    setPrivacyPreferences(currentStudent.id, { nickname: cleaned });
    onNotify('Apelido público atualizado.', 'success');
    return true;
  };

  const handleTogglePrivacy = (field, nextValue) => {
    setPrivacyPreferences(currentStudent.id, { [field]: nextValue });
    onNotify('Preferência de privacidade atualizada.', 'info');
  };

  return {
    handleBuy,
    handleConfirmEvent,
    handleCompleteMission,
    handleCreateReserve,
    handleRedeemReserve,
    handleRegisterTutoring,
    handleCreateInitiative,
    handleJoinInitiative,
    handleSubmitInitiativeFeedback,
    handleSavePhoto,
    handleSaveNickname,
    handleTogglePrivacy,
  };
}
