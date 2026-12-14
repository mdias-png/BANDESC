export async function api(path, body) {
  const response=await fetch('/api'+path,{
    method:body===undefined?'GET':'POST',
    credentials:'same-origin',
    headers:body===undefined?{}:{'Content-Type':'application/json'},
    ...(body===undefined?{}:{body:JSON.stringify(body)})
  });
  const payload=await response.json().catch(()=>({error:'Servidor indisponível ou resposta inválida'}));
  if(!response.ok)throw Object.assign(new Error(payload.error||'Falha na operação'),{status:response.status});
  return payload;
}
