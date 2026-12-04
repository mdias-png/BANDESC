import { describe, expect, it } from 'vitest';
import { DEFAULT_DIAGNOSTIC_CONFIG, evaluateStudentRisk } from '../utils/diagnostics.js';

describe('evaluateStudentRisk', () => {
  it('retorna índice baixo e sem alerta quando o estudante não possui sinais de risco', () => {
    const student = {
      id: 'aluno-ok',
      riskSignals: { attendanceRate: 98, gradeTrend: 0.5, missedMissions: 0 },
    };

    const result = evaluateStudentRisk(student, []);
    expect(result.attentionScore).toBe(0);
    expect(result.shouldAlert).toBe(false);
    expect(result.factors).toHaveLength(0);
  });

  it('calcula atenção proporcional com apenas um sinal (faltas elevadas)', () => {
    const student = {
      id: 'aluno-faltas',
      riskSignals: { attendanceRate: 65, gradeTrend: 0.2, missedMissions: 0 },
    };

    const result = evaluateStudentRisk(student, []);
    expect(result.attentionScore).toBeGreaterThan(30);
    expect(result.attentionScore).toBeLessThan(DEFAULT_DIAGNOSTIC_CONFIG.alertThreshold);
    expect(result.shouldAlert).toBe(false);
    expect(result.factors).toHaveLength(1);
    expect(result.factors[0]).toContain('Frequência');
  });

  it('dispara alerta humanizado quando todos os sinais estão presentes', () => {
    const student = {
      id: 'aluno-alerta',
      riskSignals: { attendanceRate: 66, gradeTrend: -2.0, missedMissions: 5 },
    };

    const result = evaluateStudentRisk(student, []);
    expect(result.attentionScore).toBeGreaterThanOrEqual(DEFAULT_DIAGNOSTIC_CONFIG.alertThreshold);
    expect(result.shouldAlert).toBe(true);
    expect(result.factors).toHaveLength(3);
    expect(result.careSuggestion.length).toBeGreaterThan(20);
  });

  it('respeita pesos e limiar configuráveis', () => {
    const student = {
      id: 'aluno-config',
      riskSignals: { attendanceRate: 70, gradeTrend: 0, missedMissions: 0 },
    };

    const highAttendanceWeight = evaluateStudentRisk(student, [], {
      attendanceWeight: 0.9,
      gradeDropWeight: 0.05,
      missedMissionsWeight: 0.05,
      alertThreshold: 60,
    });

    expect(highAttendanceWeight.shouldAlert).toBe(true);
    expect(highAttendanceWeight.attentionScore).toBeGreaterThanOrEqual(60);
  });

  it('desconta missões concluídas recentemente na store', () => {
    const student = {
      id: 'aluno-miss',
      riskSignals: { attendanceRate: 95, gradeTrend: 0, missedMissions: 4 },
    };

    const withoutCompletions = evaluateStudentRisk(student, []);
    const withCompletions = evaluateStudentRisk(student, [
      { accountId: 'aluno-miss', missionId: 'mis-001' },
      { accountId: 'aluno-miss', missionId: 'mis-002' },
      { accountId: 'aluno-miss', missionId: 'mis-003' },
      { accountId: 'aluno-miss', missionId: 'mis-004' },
    ]);

    expect(withoutCompletions.attentionScore).toBeGreaterThan(withCompletions.attentionScore);
    expect(withCompletions.signals.missedMissions).toBe(0);
  });
});
