import { useEffect, useState } from 'react';
import { api } from './api.js';
import { ActionForm, Field } from './fields.jsx';
import Manager from './Manager.jsx';
import Recognition from './Recognition.jsx';
import Wallet from './Wallet.jsx';
import './operational.css';
export default function OperationalApp(){
 const [user,setUser]=useState(undefined),[page,setPage]=useState('manage'),[error,setError]=useState('');
 useEffect(()=>{api('/me').then(setUser).catch(e=>{setUser(null);if(e.status!==401)setError(e.message);});},[]);
 async function logout(){try{await api('/logout',{});setUser(null);}catch(e){setError(e.message);}}
 return <div className="op-shell"><header className="op-header"><div><strong>BANESC</strong><small>Banco Escolar Digital · Operacional em homologação</small></div>{user&&<button type="button" onClick={logout}>Sair</button>}</header>
 <main className="op-main">
 <aside className="op-warning">Ambiente experimental conectado ao servidor. Use somente dados fictícios até autorização institucional e testes completos. Mercado, ELO e fechamento ainda não habilitados.</aside>
 {error&&<p role="alert" className="op-error">{error}</p>}
 {user===undefined?<p role="status">Verificando sessão…</p>:!user?<div className="op-login"><ActionForm title="Entrar" description="Use a conta provisionada pela gestão. Não há perfis de demonstração pré-cadastrados." reset={false} submitLabel="Entrar" onSubmit={async b=>{const u=await api('/login',b);setPage('manage');setUser(u);setError('');}}><Field name="login" label="Identificador de acesso"/><Field name="password" label="Senha" type="password"/></ActionForm></div>:user.must_change?<div className="op-login"><ActionForm title="Trocar senha inicial" description="Escolha uma senha pessoal com pelo menos 12 caracteres." submitLabel="Alterar senha" onSubmit={async b=>{await api('/password',b);setUser(await api('/me'));}}><Field name="current" label="Senha atual" type="password"/><Field name="password" label="Nova senha" type="password"/></ActionForm></div>:<>
 <p>Olá, {user.name}.</p>
 {user.role==='manager'?<><nav className="op-tabs" aria-label="Áreas"><button type="button" aria-pressed={page==='manage'} onClick={()=>setPage('manage')}>Gestão</button><button type="button" aria-pressed={page==='recognize'} onClick={()=>setPage('recognize')}>Reconhecimento</button></nav>{page==='manage'?<Manager/>:<Recognition/>}</>:user.role==='teacher'?<Recognition/>:user.role==='student'?<Wallet/>:<p className="op-card">Este perfil está provisionado; sua área operacional ainda está em desenvolvimento.</p>}
 </>}
 </main></div>;
}
