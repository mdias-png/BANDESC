import { Router } from 'express';
import { pool, transaction } from './db.js';
import { requireRole } from './security.js';
import { wrap, audit } from './admin.js';
import { textField, dateField, daysBetween, reject, usableCdu, enforceLimits } from './rules.js';
export const recognition=Router();
recognition.get('/options',requireRole('teacher','manager'),wrap(async(req,res)=>{
 const [students,rules,quotas]=await Promise.all([
  pool.query("SELECT DISTINCT u.id,u.name,c.name classroom,e.period_id FROM enrollments e JOIN users u ON u.id=e.student_id JOIN classrooms c ON c.id=e.classroom_id JOIN periods p ON p.id=e.period_id JOIN quotas q ON q.period_id=e.period_id AND q.classroom_id=e.classroom_id WHERE q.user_id=$1 AND p.state='open' AND u.active ORDER BY u.name",[req.actor.id]),
  pool.query("SELECT r.id,r.title,r.code,r.cdu,r.xp,r.evidence,r.weekly_limit,r.period_id FROM rule_versions r JOIN periods p ON p.id=r.period_id WHERE r.enabled AND p.state='open' AND r.owner_role=$1 ORDER BY r.title",[req.actor.role]),
  pool.query('SELECT q.*,c.name classroom FROM quotas q JOIN classrooms c ON c.id=q.classroom_id WHERE q.user_id=$1',[req.actor.id])
 ]);res.json({students:students.rows,rules:rules.rows,quotas:quotas.rows});
}));
recognition.post('/issue',requireRole('teacher','manager'),wrap(async(req,res)=>{
 const b=req.body,period=textField(b.period_id,30),student=textField(b.student_id,30),ruleId=textField(b.rule_id,30),event=textField(b.event_key,120),evidence=textField(b.evidence,500),date=dateField(b.happened_on);
 const row=await transaction(async db=>{
  const p=(await db.query('SELECT *, starts_on::text AS start, ends_on::text AS finish FROM periods WHERE id=$1 FOR UPDATE',[period])).rows[0];
  if(!p||p.state!=='open'||date<p.start||date>p.finish)reject('Data fora do período aberto');
  const today=(await db.query("SELECT (now() AT TIME ZONE 'America/Fortaleza')::date::text AS today")).rows[0].today;
  if(date>today)reject('Não é possível validar atividade futura');
  const e=(await db.query('SELECT e.* FROM enrollments e JOIN users u ON u.id=e.student_id WHERE e.period_id=$1 AND e.student_id=$2 AND u.active',[period,student])).rows[0];if(!e)reject('Estudante não elegível');
  const rule=(await db.query('SELECT *, (created_at AT TIME ZONE 'America/Fortaleza')::date::text AS published_on FROM rule_versions WHERE id=$1 AND period_id=$2 AND enabled AND owner_role=$3',[ruleId,period,req.actor.role])).rows[0];if(!rule)reject('Regra indisponível');
  if(date<rule.published_on)reject('A versão da regra ainda não estava publicada na data informada');
  const week=Math.floor(daysBetween(p.start,date)/7),block=Math.floor(week/4);
  const quota=(await db.query('SELECT * FROM quotas WHERE period_id=$1 AND user_id=$2 AND classroom_id=$3 AND block_no=$4',[period,req.actor.id,e.classroom_id,block])).rows[0];if(!quota)reject('Sem cota para essa turma e janela');
  const existing=(await db.query('SELECT *, happened_on::text AS date_text FROM ledger WHERE period_id=$1 AND student_id=$2 AND event_key=$3',[period,student,event])).rows[0];
  if(existing){if(existing.rule_id===ruleId&&existing.actor_id===req.actor.id&&existing.date_text===date&&existing.evidence===evidence)return existing;reject('Identificador de atividade já utilizado');}
  const weekly=(await db.query('SELECT count(*) FILTER(WHERE rule_code=$4)::int n,coalesce(sum(cdu) FILTER(WHERE actor_role=$5),0)::int cdu,coalesce(sum(xp) FILTER(WHERE actor_role=$5),0)::int xp FROM ledger WHERE period_id=$1 AND student_id=$2 AND week_no=$3',[period,student,week,rule.code,req.actor.role])).rows[0];
  const used=(await db.query('SELECT coalesce(sum(cdu),0)::int cdu,coalesce(sum(xp),0)::int xp FROM ledger WHERE period_id=$1 AND actor_id=$2 AND classroom_id=$3 AND block_no=$4',[period,req.actor.id,e.classroom_id,block])).rows[0];
  const issued=(await db.query('SELECT coalesce(sum(cdu),0)::int n FROM ledger WHERE period_id=$1',[period])).rows[0].n;
  enforceLimits({rule,ruleCount:weekly.n,weeklyCdu:weekly.cdu,weeklyXp:weekly.xp,usedCdu:used.cdu,usedXp:used.xp,quota,issuedCdu:issued,availableCdu:usableCdu(p.budget_cents,p.reserve_percent,p.cdu_cents,p.elo_provision_cdu)});
  const r=(await db.query('INSERT INTO ledger(period_id,student_id,classroom_id,actor_id,actor_role,rule_id,rule_code,event_key,happened_on,week_no,block_no,cdu,xp,evidence) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) RETURNING *',[period,student,e.classroom_id,req.actor.id,req.actor.role,rule.id,rule.code,event,date,week,block,rule.cdu,rule.xp,evidence])).rows[0];
  await audit(db,req.actor.id,'issue','ledger',{id:r.id,rule_id:rule.id,cdu:r.cdu,xp:r.xp});return r;
 });res.status(201).json({id:row.id,cdu:row.cdu,xp:row.xp});
}));
recognition.get('/wallet',requireRole('student'),wrap(async(req,res)=>{
 const summary=(await pool.query("SELECT coalesce(sum(l.cdu),0)::int cdu,coalesce(sum(l.xp) FILTER(WHERE p.state='open'),0)::int xp FROM ledger l JOIN periods p ON p.id=l.period_id WHERE l.student_id=$1",[req.actor.id])).rows[0];
 const entries=(await pool.query('SELECT l.id,r.title,l.happened_on::text AS happened_on,l.cdu,l.xp FROM ledger l JOIN rule_versions r ON r.id=l.rule_id WHERE l.student_id=$1 ORDER BY l.id DESC LIMIT 100',[req.actor.id])).rows;
 res.json({summary,entries});
}));
