import { randomBytes, scrypt as scryptCallback, timingSafeEqual, createHash } from 'node:crypto';
import { promisify } from 'node:util';
import { pool } from './db.js';
const scrypt=promisify(scryptCallback);
export const hashToken=t=>createHash('sha256').update(t).digest('hex');
export async function hashPassword(password) {
 if (typeof password!=='string'||password.length<12||password.length>128) throw Object.assign(new Error('Senha deve ter de 12 a 128 caracteres'),{status:400});
 const salt=randomBytes(16).toString('hex'); const key=await scrypt(password,salt,64);
 return salt+':'+key.toString('hex');
}
export async function verifyPassword(password,hash) {
 if(typeof password!=='string'||password.length>128) return false;
 const [salt,hex]=hash.split(':'); const target=Buffer.from(hex,'hex');
 const key=await scrypt(password,salt,64); return target.length===key.length&&timingSafeEqual(target,key);
}
export const publicUser=u=>({id:u.id,login:u.login,name:u.name,role:u.role,classroom_id:u.classroom_id,must_change:u.must_change});
export const cookieName=process.env.NODE_ENV==='production'?'__Host-banesc':'banesc';
export const cookieOptions={httpOnly:true,sameSite:'strict',secure:process.env.NODE_ENV==='production',path:'/',maxAge:8*60*60*1000};
export async function authenticate(req,res,next) {
 try {
  const value=(req.headers.cookie||'').split(';').map(v=>v.trim()).find(v=>v.startsWith(cookieName+'='))?.slice(cookieName.length+1);
  if(!value||!/^[a-f0-9]{64}$/.test(value)) return res.status(401).json({error:'Sessão necessária'});
  const {rows}=await pool.query('SELECT u.* FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=$1 AND s.expires_at>now() AND u.active',[hashToken(value)]);
  if(!rows.length) return res.status(401).json({error:'Sessão inválida'});
  req.actor=rows[0]; req.tokenHash=hashToken(value); next();
 } catch(e){next(e);}
}
export const requireRole=(...roles)=>(req,res,next)=>{
 if(req.actor.must_change) return res.status(403).json({error:'Altere a senha inicial'});
 if(!roles.includes(req.actor.role)) return res.status(403).json({error:'Permissão insuficiente'});
 next();
};
export const newToken=()=>randomBytes(32).toString('hex');
