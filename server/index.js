import express from 'express';
import { fileURLToPath } from 'node:url';
import { pool, transaction } from './db.js';
import { authenticate, cookieName, cookieOptions, hashPassword, verifyPassword, hashToken, newToken, publicUser } from './security.js';
import { admin, wrap, audit } from './admin.js';
import { recognition } from './recognition.js';
import { textField, reject } from './rules.js';
const app=express(),origin=process.env.APP_ORIGIN;
if(!origin||new URL(origin).origin!==origin||(process.env.NODE_ENV==='production'&&!origin.startsWith('https://'))) throw new Error('APP_ORIGIN deve conter a origem exata (HTTPS em produção)');
app.disable('x-powered-by');
app.use((req,res,next)=>{
 res.set({'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY'});
 if(req.path.startsWith('/api/'))res.set('Cache-Control','no-store');
 if(!['GET','HEAD','OPTIONS'].includes(req.method)&&req.get('origin')!==origin)return res.status(403).json({error:'Origem inválida'});
 next();
});
app.use(express.json({limit:'32kb'}));
app.post('/api/login',wrap(async(req,res)=>{
 const login=textField(req.body.login,80).toLowerCase();
 if(typeof req.body.password!=='string'||req.body.password.length>128)reject('Credenciais inválidas',401);
 const allowed=await transaction(async db=>{
  const r=(await db.query("INSERT INTO login_attempts(login,window_start,attempts) VALUES($1,now(),1) ON CONFLICT(login) DO UPDATE SET attempts=CASE WHEN login_attempts.window_start<now()-interval '15 minutes' THEN 1 ELSE login_attempts.attempts+1 END,window_start=CASE WHEN login_attempts.window_start<now()-interval '15 minutes' THEN now() ELSE login_attempts.window_start END RETURNING attempts",[login])).rows[0];
  return r.attempts<=10;
 });if(!allowed)reject('Muitas tentativas; tente novamente mais tarde',429);
 const u=(await pool.query('SELECT * FROM users WHERE login=$1 AND active',[login])).rows[0];
 const dummy='00000000000000000000000000000000:'+ '00'.repeat(64);
 const valid=await verifyPassword(req.body.password,u?.password_hash||dummy);
 if(!u||!valid)reject('Credenciais inválidas',401);
 const token=newToken();
 await transaction(async db=>{
  await db.query("DELETE FROM sessions WHERE expires_at<=now() OR user_id=$1",[u.id]);
  await db.query("INSERT INTO sessions(token_hash,user_id,expires_at) VALUES($1,$2,now()+interval '8 hours')",[hashToken(token),u.id]);
  await db.query('DELETE FROM login_attempts WHERE login=$1',[login]);
 });
 res.cookie(cookieName,token,cookieOptions).json(publicUser(u));
}));
app.get('/api/health',wrap(async(req,res)=>{await pool.query('SELECT 1');res.json({ok:true});}));
app.use('/api',authenticate);
app.get('/api/me',(req,res)=>res.json(publicUser(req.actor)));
app.post('/api/logout',wrap(async(req,res)=>{await pool.query('DELETE FROM sessions WHERE token_hash=$1',[req.tokenHash]);res.clearCookie(cookieName,{...cookieOptions,maxAge:undefined}).json({ok:true});}));
app.post('/api/password',wrap(async(req,res)=>{
 if(!await verifyPassword(req.body.current,req.actor.password_hash))reject('Senha atual inválida',400);
 if(req.body.current===req.body.password)reject('Escolha uma senha diferente',400);
 const hash=await hashPassword(req.body.password);
 await transaction(async db=>{
  await db.query('UPDATE users SET password_hash=$2,must_change=false WHERE id=$1',[req.actor.id,hash]);
  await db.query('DELETE FROM sessions WHERE user_id=$1 AND token_hash<>$2',[req.actor.id,req.tokenHash]);
  await audit(db,req.actor.id,'change-password','user');
 });res.json({ok:true});
}));
app.use('/api/admin',admin);
app.use('/api/recognition',recognition);
app.use('/api',(req,res)=>res.status(404).json({error:'Operação ainda não disponível'}));
app.use(express.static(fileURLToPath(new URL('../dist-operacional/',import.meta.url))));
app.use((err,req,res,next)=>{
 if(res.headersSent)return next(err);
 if(err.code==='23505')return res.status(409).json({error:'Registro duplicado'});
 if(['23503','23514','22P02'].includes(err.code))return res.status(400).json({error:'Dados inválidos ou referência inexistente'});
 if(!err.status)console.error('Falha de operação',err.code||err.name);
 res.status(err.status||500).json({error:err.status?err.message:'Falha interna'});
});
app.listen(Number(process.env.PORT||3000),'0.0.0.0',()=>console.log('BANESC operacional iniciado'));
