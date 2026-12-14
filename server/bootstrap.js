// Execução administrativa fora da aplicação; não exponha a senha em argumentos.
import { pool, transaction } from './db.js';
import { hashPassword } from './security.js';
try {
 const login=process.env.BANESC_ADMIN_LOGIN?.trim().toLowerCase(), name=process.env.BANESC_ADMIN_NAME?.trim();
 if(!login||!name) throw new Error('Defina BANESC_ADMIN_LOGIN e BANESC_ADMIN_NAME');
 const hash=await hashPassword(process.env.BANESC_ADMIN_PASSWORD);
 await transaction(async db=>{
  await db.query('SELECT pg_advisory_xact_lock(20270122)');
  if((await db.query("SELECT 1 FROM users WHERE role='manager'")).rowCount) throw new Error('Já existe um gestor; bootstrap bloqueado');
  await db.query("INSERT INTO users(login,name,password_hash,role) VALUES($1,$2,$3,'manager')",[login,name,hash]);
 });
 console.log('Gestor inicial criado; troca de senha exigida.');
} finally {await pool.end();}
