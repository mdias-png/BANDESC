import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';
import { ActionForm, Field, choices, option } from './fields.jsx';
const roles=[option('student','Estudante'),option('teacher','Docente'),option('manager','Gestão'),option('operator','Operação'),option('auditor','Auditoria')];
const pillars=[option('consistencia','Consistência'),option('superacao','Superação'),option('destaque','Destaque')];
export default function Manager(){
 const [data,setData]=useState(null),[error,setError]=useState(''),[tab,setTab]=useState('cadastros'),[notice,setNotice]=useState('');
 const load=useCallback(async()=>{setError('');try{setData(await api('/admin/configuration'));}catch(e){setError(e.message);}},[]);
 useEffect(()=>{load();},[load]);
 const save=path=>async body=>{await api('/admin/'+path,body);await load();};
 const action=async(path,label)=>{setNotice('');try{await api('/admin/'+path,{});await load();setNotice(label);}catch(e){setNotice(e.message);}};
 if(!data)return <p role={error?'alert':'status'}>{error||'Carregando cadastros…'}</p>;
 const periods=choices(data.periods,'title'),classes=choices(data.classes);
 const staff=choices(data.users.filter(u=>['teacher','manager'].includes(u.role)&&u.active));
 const editablePeriods=choices(data.periods.filter(p=>p.state!=='closed'),'title');
 return <section>
  <h1>Central de gestão</h1><p>Organize o período e as regras. Cada lançamento é validado no servidor. Somente ambiente de teste até homologação.</p>
  <nav className="op-tabs" aria-label="Gestão">{[['cadastros','Cadastros'],['periodos','Períodos e cotas'],['regras','Moldes de reconhecimento']].map(([key,label])=><button type="button" key={key} aria-pressed={tab===key} onClick={()=>setTab(key)}>{label}</button>)}</nav>
  {error&&<p role="alert">{error}</p>}{notice&&<p role="status">{notice}</p>}
  {tab==='cadastros'&&<div className="op-grid">
   <ActionForm title="Nova turma" onSubmit={save('classes')}><Field name="name" label="Nome da turma"/></ActionForm>
   <ActionForm title="Nova conta" description="Senha inicial temporária; troca obrigatória no primeiro acesso." onSubmit={save('users')}>
    <Field name="name" label="Nome"/><Field name="login" label="Identificador de acesso"/><Field name="role" label="Perfil" options={roles}/><Field name="classroom_id" label="Turma (obrigatória para estudante)" options={classes} required={false}/><Field name="password" label="Senha inicial (12 ou mais caracteres)" type="password"/>
   </ActionForm>
   <section className="op-card"><h2>Turmas cadastradas</h2>{data.classes.length?data.classes.map(c=><p key={c.id}>{c.name}</p>):<p>Nenhuma turma.</p>}</section>
   <section className="op-card"><h2>Contas cadastradas</h2>{data.users.map(u=><p key={u.id}>{u.name} · {roles.find(r=>r.value===u.role)?.label} · {u.active?'Ativa':'Inativa'}</p>)}</section>
  </div>}
  {tab==='periodos'&&<div className="op-grid">
   <ActionForm title="Criar período" description="Nesta etapa: primeiro período de 4 ou 8 semanas completas. Orçamento em centavos." onSubmit={save('periods')} numberFields={['budget_cents','cdu_cents','reserve_percent']}>
    <Field name="title" label="Nome"/><Field name="starts_on" label="Início" type="date"/><Field name="ends_on" label="Fim (inclusive)" type="date"/>
    <Field name="budget_cents" label="Orçamento total (centavos)" type="number" min="0" step="1">Ex.: R$ 585,00 = 58500.</Field>
    <Field name="cdu_cents" label="Cobertura por CDU (centavos)" type="number" min="1" defaultValue="5"/>
    <Field name="reserve_percent" label="Reserva (%)" type="number" min="20" max="99" defaultValue="20"/>
   </ActionForm>
   <ActionForm title="Distribuir cota" description="Cotas compartilhadas entre servidores da turma. Não podem exceder o teto ou ficar abaixo do já emitido." onSubmit={save('quotas')} numberFields={['block_no','cdu_limit','xp_limit']}>
    <Field name="period_id" label="Período" options={editablePeriods}/><Field name="user_id" label="Servidor" options={staff}/><Field name="classroom_id" label="Turma" options={classes}/><Field name="block_no" label="Janela de quatro semanas" options={[option('0','Primeira'),option('1','Segunda')]}/><Field name="cdu_limit" label="Teto CDU" type="number" min="0"/><Field name="xp_limit" label="Teto XP" type="number" min="0"/>
   </ActionForm>
   <section className="op-card"><h2>Períodos</h2>{data.periods.map(p=><article key={p.id} className="op-record"><b>{p.title}</b><p>{p.starts_on} a {p.ends_on} · {p.state==='draft'?'Rascunho':p.state==='open'?'Aberto':'Encerrado'}</p><p>{(p.budget_cents/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})} · reserva {p.reserve_percent}%</p>{p.state==='draft'&&<button type="button" onClick={()=>{if(window.confirm('Abrir período? O público elegível será fixado.'))action('periods/'+p.id+'/open','Período aberto.');}}>Abrir período</button>}</article>)}{!data.periods.length&&<p>Nenhum período.</p>}</section>
   <section className="op-card"><h2>Cotas registradas</h2>{data.quotas.map(q=><p key={[q.period_id,q.user_id,q.classroom_id,q.block_no].join('-')}>{data.users.find(u=>u.id===q.user_id)?.name} · {data.classes.find(c=>c.id===q.classroom_id)?.name} · janela {q.block_no+1}: {q.cdu_limit} CDU / {q.xp_limit} XP</p>)}{!data.quotas.length&&<p>Nenhuma cota.</p>}</section>
  </div>}
  {tab==='regras'&&<div className="op-grid">
   <ActionForm title="Molde de atividade" description="Novo código cria uma família; repetir o mesmo código publica uma versão nova e preserva o histórico. Sequência diária ainda exige módulo específico." onSubmit={save('rules')} numberFields={['cdu','xp','weekly_limit']} submitLabel="Publicar versão">
    <Field name="period_id" label="Período" options={editablePeriods}/><Field name="code" label="Código estável (ex.: visto)"/><Field name="title" label="Nome da atividade"/><Field name="pillar" label="Pilar" options={pillars}/><Field name="owner_role" label="Responsável" options={roles.filter(r=>['teacher','manager'].includes(r.value))}/><Field name="evidence" label="Evidência exigida"/><Field name="cdu" label="CDU por ocorrência" type="number" min="0" max="14" defaultValue="3"/><Field name="xp" label="XP por ocorrência" type="number" min="0" max="35" defaultValue="5"/><Field name="weekly_limit" label="Limite semanal por aluno" type="number" min="1" max="35" defaultValue="2"/>
   </ActionForm>
   <section className="op-card"><h2>Biblioteca de regras</h2>{data.rules.map(r=><article className="op-record" key={r.id}><b>{r.title} · v{r.version}</b><p>{r.code} · {r.cdu} CDU / {r.xp} XP · {r.weekly_limit}/semana</p><p>{r.enabled?'Ativa':'Inativa'} · {r.evidence}</p>{r.enabled&&<button type="button" onClick={()=>action('rules/'+r.id+'/suspend','Regra suspensa.')}>Suspender</button>}</article>)}{!data.rules.length&&<p>Crie seu primeiro molde.</p>}</section>
  </div>}
 </section>;
}
