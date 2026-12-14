import test from 'node:test';
import assert from 'node:assert/strict';
import { usableCdu, enforceLimits, dateField, daysBetween } from '../rules.js';
test('cobertura, reserva e provisão',()=>assert.equal(usableCdu(117000,20,5,2880),15840));
test('data real e janela',()=>{assert.throws(()=>dateField('2027-02-30'));assert.equal(daysBetween('2027-02-01','2027-02-08'),7);});
const base={rule:{owner_role:'teacher',weekly_limit:2,cdu:3,xp:5},ruleCount:0,weeklyCdu:0,weeklyXp:0,usedCdu:0,usedXp:0,quota:{cdu_limit:30,xp_limit:50},issuedCdu:0,availableCdu:100};
test('emissão válida',()=>assert.doesNotThrow(()=>enforceLimits(base)));
test('bloqueios de recorrência, teto, cota e cobertura',()=>{
 for(const overrides of [{ruleCount:2},{weeklyCdu:12},{weeklyXp:34},{usedCdu:29},{usedXp:48},{issuedCdu:99}])assert.throws(()=>enforceLimits({...base,...overrides}));
});
