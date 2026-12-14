import { useState } from 'react';
import { calculateElo, eloBonus, planBudget, RECOGNITION, PEDAGOGICAL_THRESHOLDS } from '../../data/policyV21.js';

const money = cents => (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export default function PolicyPlanningPanel() {
  const [students, setStudents] = useState(90);
  const [weeks, setWeeks] = useState(8);
  const plan = planBudget(students, weeks);
  const sampleElo = calculateElo(4500, 5000, 2, 3);
  return (
    <section aria-labelledby="policy-v21-heading">
      <div className="section-heading">
        <div>
          <h2 id="policy-v21-heading">Planejamento econômico — v2.1</h2>
          <p>Referências da proposta: hipóteses, sem autorização de gasto. Motor de emissão e fechamento ainda em atualização.</p>
        </div>
      </div>
      <div className="admin-stats">
        <label>Estudantes <input type="number" min="0" max="10000" step="1" value={students} onChange={e => setStudents(Math.min(10000, Math.max(0, Math.trunc(Number(e.target.value) || 0))))} /></label>
        <label>Duração <select value={weeks} onChange={e => setWeeks(Number(e.target.value))}><option value={4}>4 semanas</option><option value={8}>8 semanas</option></select></label>
        <div><small>Emissão máxima</small><b>{plan.maxCdu.toLocaleString('pt-BR')} CDU</b></div>
        <div><small>Orçamento mínimo (reserva de 20%)</small><b>{money(plan.budgetCents)}</b></div>
      </div>
      <p>Docentes: {plan.teacherCdu} CDU / {plan.teacherXp} XP · Gestão: {plan.managementCdu} CDU / {plan.managementXp} XP · Provisão ELO: {plan.eloReserveCdu} CDU.</p>
      <p>CDU: cobertura administrativa de R$ 0,05, sem saque ou conversão. XP: progressão sazonal não consumível. ELO: indicador coletivo de 0 a 100.</p>
      <h3>Matriz de reconhecimento proposta (não aplicada às emissões atuais)</h3>
      <ul>{RECOGNITION.map(row => <li key={row.id}>{row.title}: +{row.cdu} CDU, +{row.xp} XP; até {row.weeklyLimit}/semana.</li>)}</ul>
      <p>Nota isolada, atraso, falta e ocorrência: zero CDU e XP. Sem punição monetária.</p>
      <h3>Mercado pedagógico previsto</h3>
      <ul>{PEDAGOGICAL_THRESHOLDS.map(row => <li key={row.title}>{row.title}: limiar de {row.xp} XP (não consumível, sujeito à capacidade e aprovação).</li>)}</ul>
      <h3>ELO — exemplo da proposta</h3>
      <p>70% do aproveitamento de XP elegível + 30% das missões coletivas cumpridas. Exemplo: turma B, 4.500/5.000 XP e 2/3 missões: {sampleElo} ELO; bônus de {eloBonus(sampleElo)} CDU por integrante elegível em oito semanas. Fechamento ainda não operacional.</p>
    </section>
  );
}
