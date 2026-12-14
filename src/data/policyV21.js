// Parâmetros de referência da proposta BANESC v2.1 (dezembro de 2026).
// Hipóteses de planejamento, não cotações, orçamento aprovado ou autorização de oferta.
export const CDU_CENTS = 5;
export const RESERVE_PERCENT = 20;
export const SEASON_WEEKS = 8;
export const RECOGNITION = Object.freeze([
  { id: 'streak', title: 'Sequência diária', cdu: 1, xp: 2, weeklyLimit: 5, owner: 'gestao' },
  { id: 'visto', title: 'Visto / atividade correta', cdu: 3, xp: 5, weeklyLimit: 2, owner: 'docente' },
  { id: 'trabalho', title: 'Apresentação / atividade equivalente', cdu: 4, xp: 10, weeklyLimit: 1, owner: 'docente' },
  { id: 'superacao', title: 'Superação / evolução', cdu: 2, xp: 10, weeklyLimit: 1, owner: 'docente' },
  { id: 'iniciativa', title: 'Iniciativa / destaque / tutoria', cdu: 2, xp: 5, weeklyLimit: 1, owner: 'docente' },
  { id: 'missao', title: 'Sábado letivo / contraturno / missão', cdu: 3, xp: 5, weeklyLimit: 1, owner: 'gestao' },
].map(Object.freeze));
export const PEDAGOGICAL_THRESHOLDS = Object.freeze([
  { title: 'Repetição adicional autorizada de lanche ou almoço', xp: 20 },
  { title: 'Experiência adicional no laboratório', xp: 40 },
  { title: 'Horário adicional na quadra / material esportivo', xp: 40 },
  { title: 'Oficina ou revisão complementar', xp: 60 },
  { title: 'Proposta de atividade ou desafio', xp: 80 },
].map(Object.freeze));
export function planBudget(students, weeks = SEASON_WEEKS) {
  if (!Number.isSafeInteger(students) || students < 0 || !Number.isSafeInteger(weeks) || weeks < 1) throw new RangeError('Quantidade ou duração inválida');
  const maxCdu = students * weeks * 26;
  const coverageCents = maxCdu * CDU_CENTS;
  return {
    regularCdu: students * weeks * 11,
    regularXp: students * weeks * 20,
    teacherCdu: students * weeks * 14,
    teacherXp: students * weeks * 35,
    managementCdu: students * weeks * 8,
    managementXp: students * weeks * 15,
    eloReserveCdu: students * weeks * 4,
    maxCdu,
    maxXp: students * weeks * 50,
    coverageCents,
    budgetCents: Math.ceil(coverageCents * 100 / (100 - RESERVE_PERCENT)),
  };
}
// Sem oportunidades comparáveis, o ELO não pode ser classificado.
export function calculateElo(xpEarned, xpEligible, missionsDone, missionsOffered) {
  const values = [xpEarned, xpEligible, missionsDone, missionsOffered];
  if (!values.every(n => Number.isFinite(n) && n >= 0) || xpEligible === 0 || missionsOffered === 0) return null;
  return 70 * Math.min(1, xpEarned / xpEligible) + 30 * Math.min(1, missionsDone / missionsOffered);
}
export function eloBonus(elo, ceiling = 32) {
  if (elo == null || !Number.isFinite(elo) || elo < 0 || elo > 100 || !Number.isSafeInteger(ceiling) || ceiling < 0) return null;
  return Math.floor(ceiling * elo / 100);
}
// Estoque demonstrativo da página 6; zero = meta/encomenda ainda indisponível.
// Ofertas alimentares são fictícias e exigem autorização no uso real.
const materialRows = [
  ['caneta','Caneta','Materiais',100,20,'pen'],
  ['lapis','Lápis','Materiais',75,20,'pen'],
  ['regua','Régua','Materiais',150,10,'pen'],
  ['marca-texto','Marca-texto','Materiais',200,10,'pen'],
  ['pirulito','Pirulito','Cantina',25,40,'utensils'],
  ['cremosim','Cremosim','Cantina',50,30,'cup'],
  ['coxinha','Coxinha pequena','Cantina',150,30,'utensils'],
  ['bomba','Bomba','Cantina',200,20,'utensils'],
  ['chocobom','Chocobom','Cantina',100,20,'coffee'],
  ['refrigerante','Coca-Cola 1 L','Cantina',600,5,'cup'],
  ['grampeador','Grampeador','Materiais',1000,0,'briefcase'],
  ['caderno','Caderno','Materiais',800,0,'book'],
  ['agenda','Agenda','Materiais',1500,0,'book'],
  ['garrafa','Garrafa de água','Pessoal',1000,0,'cup'],
  ['escova','Escova dental','Pessoal',300,0,'briefcase'],
  ['pasta','Pasta de dente','Pessoal',500,0,'briefcase'],
  ['mochila','Mochila menor','Poupança',3500,0,'backpack'],
  ['mochila-grande','Mochila grande','Poupança',6000,0,'backpack'],
  ['relogio','Relógio analógico','Poupança',3000,0,'calendar'],
];
export const materialCatalog = materialRows.map(([id,name,category,costCents,stock,iconKey]) => ({
  id, name, category, costCents, stock, iconKey, price: Math.ceil(costCents / CDU_CENTS),
  description: stock ? 'Oferta fictícia de demonstração' : 'Meta de poupança — oferta ainda indisponível',
  requiresApproval: false,
}));
