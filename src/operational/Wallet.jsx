import { useEffect, useState } from 'react';
import { api } from './api.js';
export default function Wallet(){
 const [data,setData]=useState(null),[error,setError]=useState('');
 useEffect(()=>{api('/recognition/wallet').then(setData).catch(e=>setError(e.message));},[]);
 if(!data)return <p role={error?'alert':'status'}>{error||'Carregando carteira…'}</p>;
 return <section><h1>Minha carteira</h1><p>Créditos e XP registrados pelo servidor. Resgates ainda não habilitados.</p>
 <div className="op-grid"><article className="op-card"><small>CDU acumulado</small><h2>{data.summary.cdu} CDU</h2></article><article className="op-card"><small>XP no período aberto</small><h2>{data.summary.xp} XP</h2></article></div>
 <section className="op-card"><h2>Extrato de reconhecimento</h2>{data.entries.length?data.entries.map(e=><article className="op-record" key={e.id}><b>{e.title}</b><p>{e.happened_on} · +{e.cdu} CDU · +{e.xp} XP</p></article>):<p>Nenhum lançamento registrado.</p>}</section></section>;
}
