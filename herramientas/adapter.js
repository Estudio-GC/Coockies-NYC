/* ---------- conexión a Supabase (versión GitHub Pages) ---------- */
let SB=null,USER=null;
function loginForm(msg){
  return new Promise(res=>{
    $('#status').textContent='Sin sesión';
    $('#main').innerHTML=`<div class="panel tint" style="max-width:420px;margin:24px auto"><h1>Ingresar</h1><p class="sub">Usá el correo y la contraseña que creaste en Supabase.</p>
    <form id="lg"><label for="lg-e">Correo</label><input id="lg-e" type="email" autocomplete="username" required>
    <label for="lg-p">Contraseña</label><input id="lg-p" type="password" autocomplete="current-password" required>
    <div class="acts"><button class="b">Ingresar</button></div><div id="lg-m">${msg?`<div class="err">${esc(msg)}</div>`:''}</div></form></div>`;
    $('#lg').onsubmit=async e=>{e.preventDefault();$('#lg-m').innerHTML='<p class="note">Ingresando…</p>';
      const {data,error}=await SB.auth.signInWithPassword({email:$('#lg-e').value.trim(),password:$('#lg-p').value});
      if(error){$('#lg-m').innerHTML=`<div class="err">No se pudo ingresar: ${esc(error.message==='Invalid login credentials'?'correo o contraseña incorrectos':error.message)}</div>`;return}
      res(data.user)};
  });
}
async function openDb(){
  const C=window.COOKIES_CONFIG||{};
  if(!window.supabase||!C.supabaseUrl||!C.supabaseKey||/PEGAR/.test(C.supabaseUrl+C.supabaseKey)){
    $('#main').innerHTML='<div class="err">Falta configurar la conexión a la base de datos (archivo config.js).</div>';return null}
  SB=window.supabase.createClient(C.supabaseUrl,C.supabaseKey);
  const {data:{session}}=await SB.auth.getSession();
  USER=session?.user||await loginForm();
  $('#status').textContent='Cargando datos…';
  const cache={},subs={},docSubs={};
  const m=c=>cache[c]||(cache[c]=new Map());
  const snap=c=>({docs:[...m(c).entries()].map(([id,d])=>({id,data:()=>d})),metadata:{fromCache:false}});
  const emit=c=>{(subs[c]||[]).forEach(f=>f(snap(c)));for(const k in docSubs)if(k.startsWith(c+'/')){const d=m(c).get(k.slice(c.length+1));docSubs[k].forEach(f=>f({exists:!!d,data:()=>d}))}};
  const apply=(c,id,d)=>{d?m(c).set(id,d):m(c).delete(id);emit(c)};
  for(let from=0;;from+=1000){
    const {data,error}=await SB.from('docs').select('col,id,data').order('col').order('id').range(from,from+999);
    if(error){const sinPermiso=/permission|policy|JWT/i.test(error.message);$('#main').innerHTML=`<div class="err">${sinPermiso?'Tu usuario no tiene permiso para ver los datos. Revisá que tu correo esté en la tabla usuarios_permitidos.':'No se pudieron leer los datos: '+esc(error.message)}</div>`;return null}
    data.forEach(r=>m(r.col).set(r.id,r.data));if(data.length<1000)break}
  SB.channel('docs-live').on('postgres_changes',{event:'*',schema:'public',table:'docs'},p=>{
    if(p.eventType==='DELETE'){if(p.old?.col)apply(p.old.col,p.old.id,null)}else apply(p.new.col,p.new.id,p.new.data)}).subscribe();
  const genId=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36);
  const ref=(c,id)=>{
    const set=async d=>{const prev=m(c).get(id);apply(c,id,d);const {error}=await SB.from('docs').upsert({col:c,id,data:d});if(error){apply(c,id,prev);throw error}};
    return{id,set,
      update:async p=>{const prev=m(c).get(id);if(!prev)throw new Error('El registro ya no existe');await set({...prev,...p})},
      delete:async()=>{const prev=m(c).get(id);apply(c,id,null);const {error}=await SB.from('docs').delete().eq('col',c).eq('id',id);if(error){apply(c,id,prev);throw error}},
      onSnapshot:(f)=>{const k=c+'/'+id;(docSubs[k]=docSubs[k]||[]).push(f);const d=m(c).get(id);f({exists:!!d,data:()=>d})}};
  };
  return{
    collection:c=>({doc:id=>ref(c,id||genId()),onSnapshot:f=>{(subs[c]=subs[c]||[]).push(f);f(snap(c))}}),
    doc:p=>{const [c,id]=p.split('/');return ref(c,id)},
    all:()=>{const o={};for(const c in cache){o[c]={};cache[c].forEach((d,id)=>o[c][id]=d)}return o}
  };
}
const browserDl={save:async({filename,data})=>{const a=document.createElement('a');a.href=URL.createObjectURL(data);a.download=filename;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000)}};
async function exportarRespaldo(){
  const o={app:'cookies-nyc',version:1,exportado:new Date().toISOString(),colecciones:db.all()};
  await browserDl.save({filename:'respaldo-cookies-nyc-'+today()+'.json',data:new Blob([JSON.stringify(o)],{type:'application/json'})});
}
async function importarRespaldo(file,msgEl){
  try{
    const j=JSON.parse(await file.text());
    if(j.app!=='cookies-nyc'||!j.colecciones)throw new Error('el archivo no es un respaldo de esta app');
    const rows=[];for(const c in j.colecciones)for(const id in j.colecciones[c])rows.push({col:c,id,data:j.colecciones[c][id]});
    for(let k=0;k<rows.length;k+=500){flash(msgEl,`Importando ${Math.min(k+500,rows.length)} de ${rows.length}…`);const {error}=await SB.from('docs').upsert(rows.slice(k,k+500));if(error)throw error}
    flash(msgEl,`Listo: se importaron ${rows.length} registros. Recargando…`);setTimeout(()=>location.reload(),1500);
  }catch(e){fail(e,msgEl)}
}
