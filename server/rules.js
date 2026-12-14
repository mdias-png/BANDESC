export function integer(value,min,max) {
 if (!Number.isSafeInteger(value)||value<min||value>max) throw Object.assign(new Error('Número fora do intervalo permitido'),{status:400});
 return value;
}
export function textField(value,max=160) {
 if(typeof value!=='string'||!value.trim()||value.trim().length>max) throw Object.assign(new Error('Campo obrigatório ou acima do limite'),{status:400});
 return value.trim();
}
export function reject(message,status=409) { throw Object.assign(new Error(message),{status}); }
export function dateField(value) {
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value)) reject('Data inválida',400);
 const d=new Date(value+'T00:00:00Z');
 if(!Number.isFinite(+d)||d.toISOString().slice(0,10)!==value) reject('Data inválida',400);
 return value;
}
export function daysBetween(a,b) {return Math.round((Date.parse(b+'T00:00:00Z')-Date.parse(a+'T00:00:00Z'))/86400000);}
export function usableCdu(budgetCents,reservePercent,cduCents,eloProvision) {
 return Math.max(0,Math.floor(Math.floor(budgetCents*(100-reservePercent)/100)/cduCents)-eloProvision);
}
export function roleLimits(role) {return role==='teacher'?{cdu:14,xp:35}:{cdu:8,xp:15};}
export function enforceLimits({rule,ruleCount,weeklyCdu,weeklyXp,usedCdu,usedXp,quota,issuedCdu,availableCdu}) {
 const limits=roleLimits(rule.owner_role);
 if(ruleCount>=rule.weekly_limit) reject('Limite semanal da atividade atingido');
 if(weeklyCdu+rule.cdu>limits.cdu||weeklyXp+rule.xp>limits.xp) reject('Limite semanal individual atingido');
 if(usedCdu+rule.cdu>quota.cdu_limit||usedXp+rule.xp>quota.xp_limit) reject('Cota do servidor esgotada');
 if(issuedCdu+rule.cdu>availableCdu) reject('Cobertura orçamentária insuficiente');
}
