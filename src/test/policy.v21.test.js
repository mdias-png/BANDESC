import { describe, expect, it } from 'vitest';
import { calculateElo, eloBonus, materialCatalog, planBudget, RECOGNITION } from '../data/policyV21.js';

describe('Parâmetros de planejamento v2.1', () => {
  it('reproduz os quatro cenários orçamentários da proposta', () => {
    expect([planBudget(60,4),planBudget(90,4),planBudget(60,8),planBudget(90,8)].map(p=>p.budgetCents)).toEqual([39000,58500,78000,117000]);
    expect(planBudget(30,4)).toMatchObject({ teacherCdu:1680, teacherXp:4200, managementCdu:960, managementXp:1800, eloReserveCdu:480, maxCdu:3120, maxXp:6000 });
  });
  it('reproduz os tetos individuais da matriz', () => {
    expect(RECOGNITION.reduce((n,r)=>n+r.cdu*r.weeklyLimit,0)).toBe(22);
    expect(RECOGNITION.reduce((n,r)=>n+r.xp*r.weeklyLimit,0)).toBe(50);
    expect(planBudget(1,8)).toMatchObject({ regularCdu:88, regularXp:160, maxCdu:208, maxXp:400 });
  });
  it('normaliza turmas e impede classificação sem denominadores', () => {
    expect(calculateElo(6400,8000,2,3)).toBe(76);
    expect(calculateElo(4500,5000,2,3)).toBe(83);
    expect(calculateElo(110,100,4,3)).toBe(100);
    expect(calculateElo(0,100,0,0)).toBeNull();
    expect(eloBonus(83)).toBe(26);
    expect(eloBonus(null)).toBeNull();
  });
  it('reproduz catálogo demonstrativo, quantidade e custo', () => {
    expect(materialCatalog.reduce((sum,r)=>sum+r.stock,0)).toBe(205);
    expect(materialCatalog.reduce((sum,r)=>sum+r.stock*r.costCents,0)).toBe(23000);
    expect(materialCatalog.find(r=>r.id==='caneta').price).toBe(20);
    expect(materialCatalog.find(r=>r.id==='mochila').stock).toBe(0);
  });
});
