// Algoritmo puro de diagnóstico precoce para acolhimento estudantil.
// Linguagem sempre humanizada e sem rótulos negativos.

export const DEFAULT_DIAGNOSTIC_CONFIG = {
  attendanceWeight: 0.4,
  gradeDropWeight: 0.35,
  missedMissionsWeight: 0.25,
  alertThreshold: 55,
};

export function evaluateStudentRisk(student, completions = [], config = DEFAULT_DIAGNOSTIC_CONFIG) {
  const safeConfig = {
    ...DEFAULT_DIAGNOSTIC_CONFIG,
    ...(config || {}),
  };

  const signals = student?.riskSignals || {
    attendanceRate: 94,
    gradeTrend: 0.2,
    missedMissions: 0,
  };

  const attendanceRate = Number(signals.attendanceRate ?? 94);
  const gradeTrend = Number(signals.gradeTrend ?? 0);
  const rawMissedMissions = Number(signals.missedMissions ?? 0);

  const studentCompletionsCount = completions.filter(
    (entry) => entry.accountId === student?.id
  ).length;
  const effectiveMissedMissions = Math.max(0, rawMissedMissions - studentCompletionsCount);

  // Sub-índices normalizados (0 a 100)
  const attendanceRisk = Math.min(100, Math.max(0, Math.round((95 - attendanceRate) * 3.2)));
  const gradeDropRisk =
    gradeTrend < 0 ? Math.min(100, Math.round(Math.abs(gradeTrend) * 38)) : 0;
  const missionsRisk = Math.min(100, Math.max(0, effectiveMissedMissions * 20));

  const wAtt = Math.max(0, Number(safeConfig.attendanceWeight) || 0);
  const wGrade = Math.max(0, Number(safeConfig.gradeDropWeight) || 0);
  const wMiss = Math.max(0, Number(safeConfig.missedMissionsWeight) || 0);
  const weightSum = wAtt + wGrade + wMiss || 1;

  const attentionScore = Math.min(
    100,
    Math.max(
      0,
      Math.round(
        (attendanceRisk * wAtt + gradeDropRisk * wGrade + missionsRisk * wMiss) / weightSum
      )
    )
  );

  const threshold = Number(safeConfig.alertThreshold) || DEFAULT_DIAGNOSTIC_CONFIG.alertThreshold;
  const shouldAlert = attentionScore >= threshold;

  const factors = [];
  if (attendanceRate < 82) {
    factors.push(`Frequência recente em ${attendanceRate}%, indicando possível necessidade de apoio de rotina.`);
  }
  if (gradeTrend <= -1.0) {
    factors.push(
      `Oscilação no rendimento recente (${gradeTrend.toFixed(1)} ponto em relação ao ciclo anterior).`
    );
  }
  if (effectiveMissedMissions >= 3) {
    factors.push(
      `${effectiveMissedMissions} atividades consecutivas sem registro de conclusão.`
    );
  }

  let contextSummary =
    'Sinais equilibrados de participação e acompanhamento escolar neste ciclo.';
  if (shouldAlert) {
    contextSummary =
      factors.length > 0
        ? `Foram observados sinais combinados que recomendam uma conversa acolhedora de acompanhamento (${factors.length} indicadores ativos).`
        : 'Índice de atenção atingido a partir do cruzamento de presença, rendimento e atividades.';
  }

  let careSuggestion =
    'Manter acompanhamento de rotina e reforço positivo com a turma.';
  if (attendanceRate < 75 && gradeTrend <= -1.2) {
    careSuggestion =
      'Realizar escuta acolhedora individual, verificar barreiras de deslocamento ou rotina familiar e alinhar um plano leve de retomada pedagógica.';
  } else if (attendanceRate < 80) {
    careSuggestion =
      'Convidar para conversa sigilosa de acolhimento com foco em rotina, bem-estar e presença nas aulas.';
  } else if (gradeTrend <= -1.0 || effectiveMissedMissions >= 3) {
    careSuggestion =
      'Oferecer mediação pedagógica gentil e sugerir participação em sessões de tutoria mútua da turma.';
  }

  return {
    studentId: student?.id,
    attentionScore,
    shouldAlert,
    threshold,
    signals: {
      attendanceRate,
      gradeTrend,
      missedMissions: effectiveMissedMissions,
    },
    factors,
    contextSummary,
    careSuggestion,
  };
}

export function buildInitialRiskAlerts(
  students = [],
  completions = [],
  config = DEFAULT_DIAGNOSTIC_CONFIG
) {
  const alerts = [];

  students.forEach((student) => {
    const evaluation = evaluateStudentRisk(student, completions, config);
    if (!evaluation.shouldAlert) return;

    const isSeedInCare = student.id === 'aluno-012';
    alerts.push({
      id: `alert-${student.id}`,
      studentId: student.id,
      studentName: student.name,
      classroom: student.classroom,
      campusId: student.campusId || 'campus-piripiri',
      attentionScore: evaluation.attentionScore,
      factors: evaluation.factors,
      contextSummary: evaluation.contextSummary,
      careSuggestion: evaluation.careSuggestion,
      status: isSeedInCare ? 'em_acolhimento' : 'novo',
      createdAt: isSeedInCare ? '2026-11-29T10:30:00.000Z' : '2026-12-03T09:15:00.000Z',
      updatedAt: isSeedInCare ? '2026-12-01T14:20:00.000Z' : '2026-12-03T09:15:00.000Z',
      notes: isSeedInCare
        ? [
            {
              id: 'note-demo-001',
              author: 'Dra. Camila Nogueira',
              text: 'Primeiro contato acolhedor realizado com o estudante; agendado retorno para apoiar a organização de estudos e tutoria com colegas.',
              createdAt: '2026-12-01T14:20:00.000Z',
            },
          ]
        : [],
    });
  });

  return alerts;
}
