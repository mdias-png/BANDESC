import { useState } from 'react';

export function Field({ label,name,type='text',options,defaultValue='',required=true,min,max,step,children }) {
 return <label className="op-field"><span>{label}</span>{options?
  <select name={name} defaultValue={defaultValue} required={required}><option value="">Selecione</option>{options.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}</select>:
  <input name={name} type={type} defaultValue={defaultValue} required={required} min={min} max={max} step={step} autoComplete={type==='password'?'new-password':undefined}/>}
  {children&&<small>{children}</small>}</label>;
}
export const choices=(items,label='name')=>items.map(i=>({value:String(i.id),label:i[label]}));
export const option=(value,label)=>({value,label});
export const formValues=e=>Object.fromEntries(new FormData(e.currentTarget));
export function ActionForm({title,description,children,onSubmit,submitLabel='Salvar',numberFields=[],reset=true}) {
 const [busy,setBusy]=useState(false),[notice,setNotice]=useState(null);
 async function submit(e) {
  e.preventDefault();const form=e.currentTarget,body=formValues(e);
  for(const field of numberFields)body[field]=Number(body[field]);
  setBusy(true);setNotice(null);
  try{await onSubmit(body);if(reset)form.reset();setNotice({ok:true,text:'Operação registrada.'});}
  catch(err){setNotice({ok:false,text:err.message});}
  finally{setBusy(false);}
 }
 return <form className="op-card" onSubmit={submit}><h2>{title}</h2>{description&&<p>{description}</p>}<div className="op-fields">{children}</div><button disabled={busy} type="submit">{busy?'Salvando…':submitLabel}</button>{notice&&<p role={notice.ok?'status':'alert'} className={notice.ok?'op-ok':'op-error'}>{notice.text}</p>}</form>;
}
