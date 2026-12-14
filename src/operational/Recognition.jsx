import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';
import { ActionForm, Field, choices } from './fields.jsx';
export default function Recognition(){
 const [data,setData]=useState(null),[error,setError]=useState(''),[ruleId,setRuleId]=useState('');
 const load=useCallback(async()=>{try{setData(await api('/recognition/options'));setError('');}catch(e){setError(e.message);}},[]);
 useEffect(()=>{load();},[load]);
 if(!data)return <p role={error?'alert':'status'}>{error||'Carregando…'}</p>;
 const rule=data.rules.find(r=>r.id===ruleId);
 return <section><h1>Reconhecimento</h1><p>Somente alunos de turmas com cota e regras publicadas estão disponíveis. O servidor verifica todos os limites novamente no momento do lançamento.</p>
 {!data.rules.length||!data.students.length?<p className="op-card">Não há regras ativas ou estudantes elegíveis. Solicite a configuração à gestão.</p>:<ActionForm title="Registrar atividade" submitLabel="Validar e emitir" reset={false} onSubmit={async body=>{if(!rule)throw new Error('Selecione a regra');await api('/recognition/issue',{...body,period_id:rule.period_id,rule_id:rule.id});await load();}}>
 <label className="op-field"><span>Molde publicado</span><select value={ruleId} onChange={e=>setRuleId(e.target.value)} required><option value="">Selecione</option>{data.rules.map(r=><option key={r.id} value={r.id}>{r.title} · {r.cdu} CDU / {r.xp} XP</option>)}</select></label>
 <Field name="student_id" label="Estudante" options={choices(data.students.filter(s=>!rule||s.period_id===rule.period_id))}/>
 <Field name="happened_on" label="Data da atividade" type="date"/><Field name="event_key" label="Identificador único da atividade">Use a mesma identificação para uma mesma ocorrência; não gere outra para repetir um lançamento.</Field><Field name="evidence" label="Referência da evidência">{rule?.evidence||'Selecione um molde.'}</Field>
 </ActionForm>}
 <section className="op-card"><h2>Minhas cotas autorizadas</h2>{data.quotas.map(q=><p key={[q.period_id,q.classroom_id,q.block_no].join('-')}>{q.classroom} · janela {q.block_no+1}: {q.cdu_limit} CDU / {q.xp_limit} XP</p>)}</section></section>;
}
