import { Router } from 'express';
import { pool, transaction } from './db.js';
import { hashPassword, requireRole } from './security.js';
import { integer, textField, dateField, daysBetween, reject, usableCdu } from './rules.js';
export const admin=Router();
export const wrap=fn=>(req,res,next)=>Promise.resolve(fn(req,res,next)).catch(next);
export const audit=(db,actor,action,entity,detail={})=>db.query('INSERT INTO audit_log(actor_id,action,entity,detail) VALUES($1,$2,$3,$4)',[actor,action,entity,JSON.stringify(detail)]);
admin.use(requireRole('manager'));
admin.get('/configuration',wrap(async(req,res)=>{
 const [classes,users,periods,rules,quotas]=await Promise.all([
  pool.query('SELECT * FROM classrooms ORDER BY name'),
  pool.query('SELECT id,login,name,role,classroom_id,active FROM users ORDER BY name'),
  pool.query('SELECT *, starts_on::text AS starts_on, ends_on::text AS ends_on FROM periods ORDER BY id DESC'),
  pool.query('SELECT * FROM rule_versions ORDER BY period_id DESC,code,version DESC'),
  pool.query('SELECT * FROM quotas ORDER BY period_id DESC,user_id,classroom_id,block_no')
 ]);
 res.json({classes:classes.rows,users:users.rows,periods:periods.rows,rules:rules.rows,quotas:quotas.rows});
}));
admin.post('/classes',wrap(async(req,res)=>{
 const name=textField(req.body.name);
 const row=await transaction(async db=>{const r=(await db.query('INSERT INTO classrooms(name) VALUES($1) RETURNING *',[name])).rows[0];await audit(db,req.actor.id,'create','classroom',{id:r.id});return r;});
 res.status(201).json(row);
}));
admin.post('/users',wrap(async(req,res)=>{
 const b=req.body,login=textField(b.login,80).toLowerCase(),name=textField(b.name),role=b.role;
 if(!['student','teacher','manager','operator','auditor'].includes(role)) reject('Perfil inválido',400);
 const classroom=role==='student'?textField(b.classroom_id,30):null;
 const hash=await hashPassword(b.password);
 const row=await transaction(async db=>{const r=(await db.query('INSERT INTO users(login,name,password_hash,role,classroom_id) VALUES($1,$2,$3,$4,$5) RETURNING id,login,name,role,classroom_id',[login,name,hash,role,classroom])).rows[0];await audit(db,req.actor.id,'create','user',{id:r.id,role});return r;});
 res.status(201).json(row);
}));
admin.post('/periods',wrap(async(req,res)=>{
 const b=req.body,start=dateField(b.starts_on),end=dateField(b.ends_on),days=daysBetween(start,end)+1;
 if(days!==28&&days!==56) reject('Nesta etapa, configure 4 ou 8 semanas completas',400);
 const budget=integer(b.budget_cents,0,100000000),rate=integer(b.cdu_cents,1,100000),reserve=integer(b.reserve_percent,20,99);
 const row=await transaction(async db=>{
  await db.query('SELECT pg_advisory_xact_lock(20270123)');
  if((await db.query('SELECT 1 FROM periods')).rowCount) reject('Somente o primeiro período nesta versão; fechamento e transporte de saldos pendentes');
  const r=(await db.query("INSERT INTO periods(title,starts_on,ends_on,budget_cents,cdu_cents,reserve_percent,elo_provision_cdu) VALUES($1,$2,$3,$4,$5,$6,0) RETURNING *",[textField(b.title),start,end,budget,rate,reserve])).rows[0];
  await audit(db,req.actor.id,'create','period',{id:r.id});return r;
 });res.status(201).json(row);
}));
admin.post('/periods/:id/open',wrap(async(req,res)=>{
 const row=await transaction(async db=>{
  const p=(await db.query("SELECT *, starts_on::text AS start, ends_on::text AS finish FROM periods WHERE id=$1 FOR UPDATE",[req.params.id])).rows[0];
  if(!p||p.state!=='draft') reject('Período não está em rascunho');
  // Fixar elegibilidade antes de dimensionar a cobertura, na mesma transação.
  await db.query("INSERT INTO enrollments(period_id,student_id,classroom_id) SELECT $1,id,classroom_id FROM users WHERE role='student' AND active",[p.id]);
  const count=Number((await db.query('SELECT count(*) n FROM enrollments WHERE period_id=$1',[p.id])).rows[0].n);
  if(!count) reject('Cadastre estudantes antes de abrir');
  const weeks=(daysBetween(p.start,p.finish)+1)/7,provision=count*weeks*4;
  const capacity=usableCdu(p.budget_cents,p.reserve_percent,p.cdu_cents,provision);
  if(capacity<count*weeks*22) reject('Orçamento não cobre a emissão máxima da matriz e a provisão ELO');
  const r=(await db.query("UPDATE periods SET state='open',elo_provision_cdu=$2 WHERE id=$1 RETURNING *",[p.id,provision])).rows[0];
  await audit(db,req.actor.id,'open','period',{id:p.id,students:count,provision});return r;
 });res.json(row);
}));
admin.post('/rules',wrap(async(req,res)=>{
 const b=req.body,period=textField(b.period_id,30),code=textField(b.code,60).toLowerCase();
 if(!/^[a-z0-9-]+$/.test(code)) reject('Código: letras minúsculas, números e hífen',400);
 if(code==='streak') reject('Sequência diária terá módulo de fechamento semanal próprio',400);
 if(!['consistencia','superacao','destaque'].includes(b.pillar)||!['teacher','manager'].includes(b.owner_role)) reject('Pilar ou responsável inválido',400);
 const cdu=integer(b.cdu,0,14),xp=integer(b.xp,0,35),limit=integer(b.weekly_limit,1,35);
 if(!cdu&&!xp) reject('Informe CDU ou XP',400);
 const row=await transaction(async db=>{
  const p=(await db.query("SELECT * FROM periods WHERE id=$1 FOR UPDATE",[period])).rows[0];
  if(!p||p.state==='closed') reject('Período indisponível');
  const old=(await db.query('SELECT * FROM rule_versions WHERE period_id=$1 AND code=$2 ORDER BY version DESC LIMIT 1',[period,code])).rows[0];
  if(old&&old.owner_role!==b.owner_role) reject('O responsável de uma família de regras não pode mudar');
  await db.query('UPDATE rule_versions SET enabled=false WHERE period_id=$1 AND code=$2 AND enabled',[period,code]);
  const r=(await db.query('INSERT INTO rule_versions(period_id,code,version,title,pillar,evidence,owner_role,cdu,xp,weekly_limit,created_by) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *',[period,code,(old?.version||0)+1,textField(b.title),b.pillar,textField(b.evidence,500),b.owner_role,cdu,xp,limit,req.actor.id])).rows[0];
  await audit(db,req.actor.id,'publish','rule',{id:r.id,code,version:r.version});return r;
 });res.status(201).json(row);
}));
admin.post('/rules/:id/suspend',wrap(async(req,res)=>{
 await transaction(async db=>{
  const r=(await db.query('SELECT period_id FROM rule_versions WHERE id=$1',[req.params.id])).rows[0];
  if(!r) reject('Regra inexistente',404);
  await db.query('SELECT id FROM periods WHERE id=$1 FOR UPDATE',[r.period_id]);
  await db.query('UPDATE rule_versions SET enabled=false WHERE id=$1',[req.params.id]);
  await audit(db,req.actor.id,'suspend','rule',{id:req.params.id});
 });res.json({ok:true});
}));
admin.post('/quotas',wrap(async(req,res)=>{
 const b=req.body,period=textField(b.period_id,30),user=textField(b.user_id,30),classroom=textField(b.classroom_id,30),block=integer(b.block_no,0,1),cdu=integer(b.cdu_limit,0,1000000),xp=integer(b.xp_limit,0,1000000);
 await transaction(async db=>{
  const p=(await db.query('SELECT *, starts_on::text AS start, ends_on::text AS finish FROM periods WHERE id=$1 FOR UPDATE',[period])).rows[0];
  if(!p||p.state==='closed'||(block===1&&daysBetween(p.start,p.finish)<28)) reject('Período ou janela inválida');
  const u=(await db.query('SELECT role FROM users WHERE id=$1 AND active',[user])).rows[0];if(!u||!['teacher','manager'].includes(u.role))reject('Servidor inválido');
  const count=Number((await db.query(p.state==='open'?'SELECT count(*) n FROM enrollments WHERE period_id=$1 AND classroom_id=$2':"SELECT count(*) n FROM users WHERE $1::bigint IS NOT NULL AND classroom_id=$2 AND role='student' AND active",[period,classroom])).rows[0].n);
  const used=(await db.query('SELECT coalesce(sum(cdu),0)::int cdu,coalesce(sum(xp),0)::int xp FROM ledger WHERE period_id=$1 AND actor_id=$2 AND classroom_id=$3 AND block_no=$4',[period,user,classroom,block])).rows[0];
  if(cdu<used.cdu||xp<used.xp)reject('Cota não pode ficar abaixo do já emitido');
  const others=(await db.query('SELECT coalesce(sum(q.cdu_limit),0)::int cdu,coalesce(sum(q.xp_limit),0)::int xp FROM quotas q JOIN users u ON u.id=q.user_id WHERE q.period_id=$1 AND q.classroom_id=$2 AND q.block_no=$3 AND u.role=$4 AND q.user_id<>$5',[period,classroom,block,u.role,user])).rows[0];
  const limit=u.role==='teacher'?[56,140]:[32,60];
  if(others.cdu+cdu>count*limit[0]||others.xp+xp>count*limit[1])reject('Soma de cotas supera o teto da turma');
  await db.query('INSERT INTO quotas(period_id,user_id,classroom_id,block_no,cdu_limit,xp_limit) VALUES($1,$2,$3,$4,$5,$6) ON CONFLICT(period_id,user_id,classroom_id,block_no) DO UPDATE SET cdu_limit=excluded.cdu_limit,xp_limit=excluded.xp_limit',[period,user,classroom,block,cdu,xp]);
  await audit(db,req.actor.id,'allocate','quota',{period,user,classroom,block,cdu,xp});
 });res.json({ok:true});
}));
