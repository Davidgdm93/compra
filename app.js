(()=>{
'use strict';
const VERSION='1.0.2';
const SEC=[
 {k:'carne',n:'Carne y pescado'},{k:'fruver',n:'Frutas y verduras'},{k:'legum',n:'Legumbres'},
 {k:'huevos',n:'Huevos y lácteos'},{k:'cereal',n:'Cereales y pan'},{k:'secos',n:'Frutos secos y semillas'},
 {k:'conserva',n:'Conservas de pescado'},{k:'despensa',n:'Despensa y especias'},{k:'otros',n:'Otros'}];
const ICON={
 carne:'<path d="M2 12c3.5-4.5 9-5.5 13.5-2.5L20 6v12l-4.5-3.5C11 17.5 5.5 16.5 2 12z"/><circle cx="7" cy="11" r="1" fill="currentColor"/>',
 fruver:'<path d="M5 19C5 10 11 5 20 4c-1 9-6 15-15 15z"/><path d="M5 19l8-8"/>',
 legum:'<path d="M7 5c3-2 6 0 7 2s4 2 5 5-2 7-6 7-6-3-7-5-3-7 1-9z"/><path d="M10 10c1 2 3 3 5 3"/>',
 huevos:'<path d="M12 3c4 0 7 6 7 11a7 7 0 0 1-14 0c0-5 3-11 7-11z"/>',
 cereal:'<path d="M12 21V8"/><path d="M12 9C9 9 8 6 8 4c3 0 4 2 4 5zm0 0c3 0 4-3 4-5-3 0-4 2-4 5zm0 6c-3 0-4-3-4-5 3 0 4 2 4 5zm0 0c3 0 4-3 4-5-3 0-4 2-4 5z"/>',
 secos:'<path d="M12 3c5 0 8 4 8 9s-3 9-8 9-8-4-8-9 3-9 8-9z"/><path d="M12 3v18M8 8c1 1 1 3 0 4M16 12c-1 1-1 3 0 4"/>',
 conserva:'<rect x="4" y="7" width="16" height="12" rx="3"/><path d="M4 11h16M8 4h8"/>',
 despensa:'<path d="M10 2h4v4l2 3v11a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V9l2-3z"/><path d="M8 13h8"/>',
 otros:'<path d="M5 19c8 1 13-6 13-12 0-1-1-2-2-1-1 4-5 9-11 10-2 1-1 3 0 3z"/><path d="M16 6c0-2 1-3 3-3"/>'};
const svgI=(k)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON[k]||ICON.otros}</svg>`;
const I={
 check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5L20 7"/></svg>',
 x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
 plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
 cart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h2l2.5 11h11L21 8H6.2"/><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/></svg>',
 back:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
 eat:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
 star:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z"/></svg>',
 redo:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 3-6.2"/><path d="M4 4v5h5"/></svg>'};
const KIND={comida:'Comida',merienda:'Merienda',cena:'Cena',extra:'Para el finde'};
let ui={city:'',sub:'lista',q:'',sec:'',rf:'',rk:'',rq:'',extra:'',off:{},ai:null,aiBusy:false,aiErr:''};
ui.col={};
try{const u=JSON.parse(localStorage.getItem('compra.ui')||'null');if(u){ui.city=u.city||ui.city;ui.sub=u.sub==='tenemos'?'tenemos':'lista';ui.col=u.col||{}}}catch(e){}
const isOpen=(k,def)=>k in ui.col?ui.col[k]:def;
const secH=(k,open,ico,title,small,col)=>`<button class="sec tg ${open?'op':''}" style="--c:${col}" data-act="tg" data-id="${k}" aria-expanded="${open}"><span class="ico">${ico}</span>${title}<small>${small}</small><i class="chev"></i></button>`;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* ---------- utilidades y almacenamiento ---------- */
const $=id=>document.getElementById(id);
const store={get(k,f){try{const v=localStorage.getItem('compra.'+k);return v==null?f:JSON.parse(v)}catch(e){return f}},set(k,v){try{localStorage.setItem('compra.'+k,JSON.stringify(v));return true}catch(e){return false}},del(k){try{localStorage.removeItem('compra.'+k)}catch(e){}}};
const standalone=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;

/* ---------- claves: ECDH para abrir el catálogo publicado; de la misma clave salen la sala y el cifrado de las listas ---------- */
const enc=new TextEncoder(),dec=new TextDecoder();
const b64=u=>{let s='';for(const c of u)s+=String.fromCharCode(c);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const unb64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const PUBP='COMPRA-PUBLICO-',SECP='COMPRA-CLAVE-',EC={name:'ECDH',namedCurve:'P-256'},sub=crypto.subtle;
const pubCode=k=>PUBP+k.x+'.'+k.y,secCode=k=>SECP+k.d+'.'+k.x+'.'+k.y;
const importKey=k=>sub.importKey('jwk',{kty:'EC',crv:'P-256',ext:true,key_ops:['deriveBits'],d:k.d,x:k.x,y:k.y},EC,false,['deriveBits']);
async function newKey(){const k=await sub.generateKey(EC,true,['deriveBits']),j=await sub.exportKey('jwk',k.privateKey);return{d:j.d,x:j.x,y:j.y}}
async function readSecret(t){t=String(t||'').replace(/\s+/g,'');const i=t.indexOf(SECP);if(i<0)throw 0;const[d,x,y]=t.slice(i+SECP.length).split('.'),k={d,x,y};await importKey(k);return k}
async function decryptBox(b,k){
 const epk=await sub.importKey('raw',unb64(b.epk),EC,false,[]),bits=await sub.deriveBits({name:'ECDH',public:epk},await importKey(k),256);
 const hk=await sub.importKey('raw',bits,'HKDF',false,['deriveKey']);
 const aes=await sub.deriveKey({name:'HKDF',hash:'SHA-256',salt:unb64(b.epk),info:enc.encode('compra-v1')},hk,{name:'AES-GCM',length:256},false,['decrypt']);
 return JSON.parse(dec.decode(await sub.decrypt({name:'AES-GCM',iv:unb64(b.iv)},aes,unb64(b.ct))));
}
let K=null;/* {room,aes,mac} */
async function deriveSync(k){
 const m=await sub.importKey('raw',unb64(k.d),'HKDF',false,['deriveBits','deriveKey']),h=info=>({name:'HKDF',hash:'SHA-256',salt:enc.encode('compra-sync-v1'),info:enc.encode(info)});
 return{room:b64(new Uint8Array(await sub.deriveBits(h('sala'),m,256))),
  aes:await sub.deriveKey(h('datos'),m,{name:'AES-GCM',length:256},false,['encrypt','decrypt']),
  mac:await sub.deriveKey(h('ids'),m,{name:'HMAC',hash:'SHA-256',length:256},false,['sign'])};
}
const recId=async key=>b64(new Uint8Array(await sub.sign('HMAC',K.mac,enc.encode(key)))).slice(0,27);
async function seal(o){const iv=crypto.getRandomValues(new Uint8Array(12)),ct=await sub.encrypt({name:'AES-GCM',iv},K.aes,enc.encode(JSON.stringify(o)));return b64(iv)+'.'+b64(new Uint8Array(ct))}
async function unseal(s){const[a,b]=s.split('.');return JSON.parse(dec.decode(await sub.decrypt({name:'AES-GCM',iv:unb64(a)},K.aes,unb64(b))))}
const rulesText=()=>JSON.stringify({rules:{s:{[K.room]:{'.read':true,'.write':true,'$id':{'.validate':'newData.isString() && newData.val().length < 4000'}}}}},null,2);

/* ---------- registros: cada producto de cada lista es uno; gana el cambio más reciente ---------- */
let recs=store.get('recs',{}),out=store.get('out',{}),FOODS=[],RECIPES=[],MENUS=[],CITIES=[],R={},F={},nota='';
let dev=store.get('dev',null);if(!dev){dev=b64(crypto.getRandomValues(new Uint8Array(6)));store.set('dev',dev)}
let clock=Object.values(recs).reduce((a,r)=>Math.max(a,r.t),0);
const tick=()=>clock=Math.max(Date.now(),clock+1);
const J=JSON.stringify;
function flatten(s){const o={};for(const c in s.c){const x=s.c[c];for(const k in x.l)o['c/'+c+'/l/'+k]=x.l[k];for(const k in x.t)o['c/'+c+'/t/'+k]=x.t[k];for(const k of x.f)o['c/'+c+'/f/'+k]=1}
 for(const k of s.fav)o['fav/'+k]=1;for(const x of s.x)o['x/'+x.id]={n:x.n,s:x.s,p:x.p,u:x.u};return JSON.parse(J(o))}/* copia: act() modifica S en el sitio */
function derive(){const s={c:{},x:[],fav:[]};for(const c of CITIES)s.c[c.k]={l:{},t:{},f:[]};
 for(const k of Object.keys(recs).sort()){const v=recs[k].v;if(v==null)continue;const p=k.split('/');
  if(p[0]==='c'&&s.c[p[1]]){if(p[2]==='f')s.c[p[1]].f.push(p[3]);else if(p[2]==='l'||p[2]==='t')s.c[p[1]][p[2]][p[3]]=JSON.parse(J(v))}
  else if(p[0]==='fav')s.fav.push(p[1]);else if(p[0]==='x')s.x.push({id:p[1],...v})}
 return s}
let S={c:{},x:[],fav:[]};
const saveRecs=()=>{if(!store.set('recs',recs)||!store.set('out',out))setNote('No se puede guardar en este móvil')};
function commit(ch){for(const k in ch){recs[k]={v:ch[k],t:tick(),b:dev};out[k]=1}saveRecs();S=derive();rebuildF();flush()}
function seed(est){if(!est||store.get('seeded',false))return;const f=flatten(est);for(const k in f)if(!recs[k]){recs[k]={v:f[k],t:1,b:''};out[k]=1}store.set('seeded',true);saveRecs()}

/* ---------- sincronización con la base de datos (todo viaja cifrado) ---------- */
const net={es:null,last:0,ok:false,deny:false,busy:false,wait:2000,timer:null,chain:Promise.resolve(),seen:{}};
const syncOn=()=>!!(pub&&pub.db&&K);
const roomUrl=()=>pub.db.replace(/\/+$/,'')+'/s/'+K.room+'.json';
const newer=(a,b)=>a.t>b.t||(a.t===b.t&&a.b>b.b);
async function mergeIn(map,full){
 let ch=false;const got={};
 for(const id in map){const s=map[id];if(typeof s!=='string')continue;
  let r;if(net.seen[id]&&net.seen[id].s===s)r=net.seen[id].r;else{try{r=await unseal(s)}catch(e){continue}
   if(!r||typeof r.k!=='string'||typeof r.t!=='number'||await recId(r.k)!==id)continue;net.seen[id]={s,r}}
  got[r.k]=1;clock=Math.max(clock,Math.min(r.t,Date.now()+864e5));
  const mine=recs[r.k],n={v:r.v,t:r.t,b:r.b};
  if(!mine||newer(n,mine)){recs[r.k]=n;delete out[r.k];ch=true}
  else if(newer(mine,n))out[r.k]=1;else delete out[r.k]}
 if(full)for(const k in recs)if(!got[k])out[k]=1;
 saveRecs();if(ch){S=derive();rebuildF();softRender()}
 flush();
}
async function flush(){
 if(!syncOn()||net.busy||!navigator.onLine||!net.ok)return showSync();
 const ks=Object.keys(out);if(!ks.length)return showSync();
 net.busy=true;showSync();
 try{const body={},sent={};for(const k of ks){const r=recs[k];if(!r){delete out[k];continue}sent[k]=r;const id=await recId(k),o={k,v:r.v,t:r.t,b:r.b},s=await seal(o);body[id]=s;net.seen[id]={s,r:o}}
  const res=await fetch(roomUrl()+'?print=silent',{method:'PATCH',body:J(body)});
  if(res.status===401||res.status===403){net.deny=true;net.ok=false;throw 0}if(!res.ok)throw 0;
  for(const k in sent)if(recs[k]===sent[k])delete out[k];saveRecs();net.wait=2000;net.busy=false;
  if(Object.keys(out).length)return flush();
 }catch(e){net.busy=false;clearTimeout(net.timer);net.timer=setTimeout(flush,net.wait);net.wait=Math.min(net.wait*2,60000)}
 showSync();
}
function connect(){
 if(net.es){net.es.close();net.es=null}net.ok=false;if(!syncOn()||!navigator.onLine)return showSync();
 const es=net.es=new EventSource(roomUrl());net.last=Date.now();
 const onData=type=>e=>{if(net.es!==es)return;net.last=Date.now();let m;try{m=JSON.parse(e.data)}catch(x){return}if(!m)return;
  const full=type==='put'&&m.path==='/',map=m.path==='/'?(m.data||{}):{[m.path.slice(1)]:m.data};
  net.deny=false;net.ok=true;net.chain=net.chain.then(()=>mergeIn(map,full)).catch(()=>{});showSync()};
 es.addEventListener('put',onData('put'));es.addEventListener('patch',onData('patch'));
 es.addEventListener('keep-alive',()=>{net.last=Date.now()});
 es.addEventListener('cancel',()=>{net.deny=true;net.ok=false;es.close();showSync()});
 es.onerror=async()=>{if(net.es!==es)return;net.ok=false;showSync();if(es.readyState===2){net.es=null;
   try{const r=await fetch(roomUrl()+'?shallow=true');net.deny=r.status===401||r.status===403}catch(e){}showSync();clearTimeout(net.rt);net.rt=setTimeout(()=>{if(!net.es)connect()},net.deny?15000:8000)}};
}
setInterval(()=>{if(document.visibilityState==='visible'&&syncOn()&&navigator.onLine&&(!net.es||Date.now()-net.last>70000))connect()},20000);
function setNote(t){const e=$('sync');if(e)e.textContent=t}
function showSync(){
 const n=Object.keys(out).length,p=n?` · ${n} cambio${n===1?'':'s'} por enviar`:'';
 setNote(!pub?'':!pub.db?'Guardado solo en este móvil':!navigator.onLine?'Sin conexión'+(p||' · la lista funciona igual'):net.deny?'Falta activar la sincronización':net.ok?(n?'Enviando cambios…':'Sincronizado'):'Conectando…'+p);
 const b=$('rules');if(b)b.hidden=!(pub&&pub.db&&net.deny);
 if($('dSync'))$('dSync').textContent=$('sync').textContent||'—';
}

/* ---------- catálogo publicado ---------- */
let pub=null,box=store.get('box',null),key=store.get('key',null);
const w={paste:false,anyway:false,msg:'',lock:'',loading:false,last:0,err:false};
const rebuildF=()=>{F={};for(const f of FOODS)F[f.id]=f;for(const f of S.x)F[f.id]=f};
async function unlock(){
 const had=pub&&pub.db;pub=null;w.lock='';
 if(key){if(!box||!box.ct)w.lock='none';else try{pub=await decryptBox(box,key)}catch(e){w.lock='bad'}}
 if(!pub)return;
 if(!K)K=await deriveSync(key);
 FOODS=pub.alimentos;RECIPES=pub.recetas;MENUS=pub.menus;CITIES=pub.ciudades;nota=pub.nota||'';R={};for(const r of RECIPES)R[r.id]=r;
 if(!CITIES.some(c=>c.k===ui.city))ui.city=CITIES[0].k;
 seed(pub.estado);S=derive();rebuildF();
 if(had!==pub.db)connect();
}
async function refresh(force){
 if(w.loading||(!force&&Date.now()-w.last<60000)||!navigator.onLine)return;
 w.last=Date.now();w.loading=true;if(!pub)render();const c=new AbortController(),t=setTimeout(()=>c.abort(),12000);let ch=false;
 try{const r=await fetch('data/datos.json?t='+Date.now(),{cache:'no-store',signal:c.signal});if(!r.ok||r.redirected)throw 0;const b=await r.json();if(!b||b.v!==1)throw 0;w.err=false;
  if((b.ct||!box)&&(!box||b.ct!==box.ct)){box=b;store.set('box',b);await unlock();ch=true}}catch(e){w.err=true}
 clearTimeout(t);w.loading=false;if(ch)softRender();else if(!pub)render();
}
let late=false;
function softRender(){const a=document.activeElement;if(pub&&a&&/^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName)){late=true;return}late=false;render()}
document.addEventListener('focusout',()=>setTimeout(()=>{if(late)softRender()},60));

/* ---------- bienvenida, clave y ajustes ---------- */
function vWelcome(){
 const err=w.msg?`<p class="kerr">${esc(w.msg)}</p>`:'',code=key?`<div class="code">${esc(pubCode(key))}</div><button class="btn" data-k="copyPub">Copiar código público</button>`:'';
 if(!key&&!standalone&&!w.anyway)return `<section class="wel"><h2>Instala la app</h2><ol><li>Abre esta página en Safari y pulsa el botón de compartir.</li><li>Elige «Añadir a pantalla de inicio».</li><li>Ábrela desde su icono y activa allí tu clave.</li></ol><button class="btn ghost" data-k="anyway">Seguir en el navegador</button></section>`;
 if(!key)return w.paste?`<section class="wel"><h2>Pega la clave</h2><p>La que se copia en Ajustes desde el otro móvil.</p><textarea id="secIn" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Clave"></textarea>${err}<button class="btn" data-k="use">Activar</button><button class="btn ghost" data-k="back">Volver</button></section>`
  :`<section class="wel"><h2>Activa tu lista</h2><p>Las listas y las recetas están cifradas. Solo se abren con vuestra clave, que se guarda en este móvil.</p>${err}<button class="btn" data-k="new">Crear clave nueva</button><button class="btn ghost" data-k="paste">Ya tengo una clave</button></section>`;
 return w.lock==='bad'?`<section class="wel"><h2>Esta clave no abre la lista</h2><p>Se publicó con otra clave. Usa la buena o pásale este código a Claude para volver a publicarla.</p>${code}<button class="btn ghost" data-k="reset">Usar otra clave</button></section>`
  :`<section class="wel"><h2>Un último paso</h2><p>Pásale este código a Claude en el chat para que publique vuestras recetas y listas. No es secreto: sirve para cerrarlas, no para abrirlas.</p>${code}<button class="btn ghost" data-k="look">${w.loading?'Buscando…':'Ya está, buscar mis datos'}</button></section>`;
}
async function setKey(k){if(!store.set('key',k)){w.msg='Este móvil no deja guardar la clave. Comprueba que no estés en navegación privada.';return render()}
 key=k;K=null;w.msg='';w.paste=false;try{navigator.storage.persist()}catch(e){}await unlock();render();refresh(true)}
function copy(t,b){const o=b.textContent;try{navigator.clipboard.writeText(t).then(()=>{b.textContent='Copiado';setTimeout(()=>{b.textContent=o},1600)},()=>toast('No se ha podido copiar'))}catch(e){toast('No se ha podido copiar')}}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-k]');if(!b)return;const a=b.dataset.k;
 if(a==='anyway'){w.anyway=true;render()}
 else if(a==='paste'){w.paste=true;w.msg='';render()}else if(a==='back'){w.paste=false;w.msg='';render()}
 else if(a==='new'){b.disabled=true;try{await setKey(await newKey())}catch(x){w.msg='No se ha podido crear la clave en este móvil.';render()}}
 else if(a==='use'){const v=$('secIn').value;try{await setKey(await readSecret(v))}catch(x){w.msg=v.includes(PUBP)?'Ese es el código público. Necesitas la clave.':'Esa clave no es válida. Cópiala entera.';render()}}
 else if(a==='reset'){store.del('key');key=null;K=null;await unlock();render()}
 else if(a==='copyPub')copy(pubCode(key),b);else if(a==='copySec')copy(secCode(key),b);else if(a==='copyRules')copy(rulesText(),b);
 else if(a==='retry'){net.deny=false;connect()}
 else if(a==='look'||a==='refresh')refresh(true).then(()=>{if(pub&&a==='refresh'){connect();toast(w.err||!navigator.onLine?'Sin conexión: ves lo último guardado':'Tienes lo último')}})
 else if(a==='set'){if(!pub)return;$('ver').textContent='Versión '+VERSION;showSync();$('dSet').showModal()}
 else if(a==='close')$('dSet').close();
});

const isFav=id=>S.fav.includes(id);
const home=(c,id)=>!!(c.t[id]||(c.f||[]).includes(id));
const tIds=c=>Object.keys(c.t).filter(id=>F[id]&&!(c.f||[]).includes(id));
const eur=n=>n.toLocaleString('es-ES',{minimumFractionDigits:2,maximumFractionDigits:2})+' €';
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const C=()=>S.c[ui.city];
const cityN=()=>CITIES.find(c=>c.k===ui.city).n;
const secOf=k=>SEC.find(s=>s.k===k)||SEC[SEC.length-1];
const listTotal=c=>Object.entries(c.l).reduce((a,[id,v])=>a+((F[id]?.p||0)*(v.q||1)),0);
const recCost=r=>r.ing.reduce((a,[id,q])=>a+(F[id]?.s==='despensa'?0:(F[id]?.p||0)*q),0);
/* ---------- acciones con deshacer ---------- */
let undo=null,toastT=null;
function act(msg,fn){
 const a=flatten(S);fn();const b=flatten(S),ch={},inv={};
 for(const k in b)if(J(a[k])!==J(b[k])){ch[k]=b[k];inv[k]=k in a?a[k]:null}
 for(const k in a)if(!(k in b)){ch[k]=null;inv[k]=a[k]}
 commit(ch);render();undo=inv;toast(msg,true);
}
function toast(msg,canUndo){
 const t=document.getElementById('toast');
 t.innerHTML=`<div class="toast" role="status"><span>${esc(msg)}</span>${canUndo?'<button data-act="undo">Deshacer</button>':''}</div>`;
 clearTimeout(toastT);toastT=setTimeout(()=>{t.innerHTML='';undo=null},5000);
}
function addList(id,q=1,rec){
 const c=C();if(c.t[id]&&!rec){delete c.t[id]}
 const e=c.l[id]||{q:0};e.q=Math.max(e.q,q)||1;
 if(rec){e.r=e.r||[];if(!e.r.includes(rec))e.r.push(rec)}
 c.l[id]=e;
}
function addRecipe(rid,city){
 const r=R[rid],c=S.c[city||ui.city];let n=0,had=0;
 for(const[id,q] of r.ing){
  if(!F[id])continue;
  if(home(c,id)){had++;continue}
  const e=c.l[id]||{q:0};e.q=Math.max(e.q||0,q);e.r=e.r||[];if(!e.r.includes(rid))e.r.push(rid);c.l[id]=e;n++;
 }
 return [n,had];
}

/* ---------- render ---------- */
function route(){return (location.hash||'#compra').slice(1)}
function render(){
 $("gear").hidden=$("nav").hidden=!pub;
 if(!pub){$("hdr").innerHTML="";$("main").innerHTML=vWelcome();showSync();return}
 const rt=route();
 document.querySelectorAll('#nav a').forEach(a=>a.classList.toggle('on',rt===a.dataset.r||(rt.startsWith('receta-')&&a.dataset.r==='recetas')));
 const hdr=document.getElementById('hdr'),m=document.getElementById('main');
 if(rt==='menus'){hdr.innerHTML='';m.innerHTML=vMenus()}
 else if(rt==='recetas'){hdr.innerHTML='';m.innerHTML=vRecipes()}
 else if(rt.startsWith('receta-')&&R[rt.slice(7)]){hdr.innerHTML='';m.innerHTML=vRecipe(R[rt.slice(7)])}
 else if(rt==='que-cocino'){hdr.innerHTML=hCity();m.innerHTML=vCook()}
 else{hdr.innerHTML=hCity(true);m.innerHTML=vShop()}
 try{localStorage.setItem('compra.ui',JSON.stringify({city:ui.city,sub:ui.sub,col:ui.col}))}catch(e){}
}
function hCity(sum){
 const c=C(),n=Object.keys(c.l).length,tot=listTotal(c);
 return `<div class="cities" role="tablist" aria-label="Ciudad">${CITIES.map(x=>`<button role="tab" aria-selected="${x.k===ui.city}" class="${x.k===ui.city?'on':''}" data-act="city" data-id="${x.k}">${x.n}<span class="n">${Object.keys(S.c[x.k].l).length}</span></button>`).join('')}</div>`+
 (sum?`<div class="sum"><div class="big">${eur(tot)}</div><p>Factura estimada en ${cityN()}<br>${n} producto${n===1?'':'s'} por comprar · ${tIds(c).length} en casa</p></div>`:'');
}
function rowRec(e){
 const rs=(e.r||[]).filter(x=>R[x]);
 return {rs,rc:rs.length?R[rs[0]].c:''};
}
function vShop(){
 const c=C(),nl=Object.keys(c.l).length,nt=tIds(c).length;
 let h=`<div class="sub" role="tablist">
  <button class="red ${ui.sub!=='tenemos'?'on':''}" data-act="sub" data-id="lista">Lista de la compra<b>${nl}</b></button>
  <button class="grn ${ui.sub==='tenemos'?'on':''}" data-act="sub" data-id="tenemos">Tenemos en casa<b>${nt}</b></button></div>`;
 if(ui.sub==='tenemos')return h+vHave();
 if(ui.sub==='catalogo')return h+`<div class="cathead"><button class="btn ghost" data-act="sub" data-id="lista">${I.back}Volver a la lista</button></div>`+vCat();
 return h+vList();
}
function groupBy(ids){
 const g={};for(const id of ids){const f=F[id];if(!f)continue;(g[f.s]=g[f.s]||[]).push(id)}
 for(const k in g)g[k].sort((a,b)=>F[a].n.localeCompare(F[b].n,'es'));
 return SEC.filter(s=>g[s.k]).map(s=>[s,g[s.k]]);
}
function vList(){
 const c=C(),ids=Object.keys(c.l).filter(id=>F[id]);
 if(!ids.length)return `<div class="empty"><h3>Lista vacía en ${cityN()}</h3><p>Añade productos desde el catálogo o carga un menú o una receta con un toque.</p><div class="tools" style="justify-content:center"><button class="btn" data-act="sub" data-id="catalogo">${I.plus}Añadir productos</button><a class="btn ghost" href="#menus">Ver menús</a></div></div>`;
 const recs=[...new Set(ids.flatMap(id=>c.l[id].r||[]))].filter(x=>R[x]);
 let h=`<button class="btn addbtn" data-act="sub" data-id="catalogo">${I.plus}Añadir productos</button>`;
 if(recs.length)h+=`<div class="filter sc" aria-label="Filtrar por receta"><button class="${ui.rf?'':'on'}" data-act="rf" data-id="">Todo</button>${recs.map(x=>`<button class="r ${ui.rf===x?'on':''}" style="--rc:${R[x].c}" data-act="rf" data-id="${x}">${esc(R[x].t)}</button>`).join('')}</div>`;
 h+=`<p class="note">Toca el círculo al echarlo al carro y pasa a «Tenemos en casa».</p>`;
 for(const[s,arr] of groupBy(ids)){
  const sub=arr.reduce((a,id)=>a+F[id].p*(c.l[id].q||1),0);
  const op=isOpen('l:'+s.k,true);h+=secH('l:'+s.k,op,svgI(s.k),s.n,`${arr.length} · ${eur(sub)}`,`var(--${s.k})`);
  if(op)for(const id of arr){
   const f=F[id],e=c.l[id],{rs,rc}=rowRec(e),dim=ui.rf&&!rs.includes(ui.rf);
   h+=`<div class="row ${rc?'rc':''} ${dim?'dim':''}" style="--c:var(--${f.s});${rc?`--rc:${rc}`:''}">
    <button class="ck" data-act="buy" data-id="${esc(id)}" aria-label="Comprado: ${esc(f.n)}"><i>${I.check}</i></button>
    <div class="info"><b>${isFav(id)?'<span class="star">★</span>':''}${esc(f.n)}</b><small><span class="mp">${eur(f.p*(e.q||1))} · </span>${esc(f.u)} · ${eur(f.p)}</small>${rs.length?`<div class="chips">${rs.map(x=>`<a class="chip" style="--rc:${R[x].c}" href="#receta-${x}">${esc(R[x].t)}</a>`).join('')}</div>`:''}</div>
    <div class="qty"><button data-act="qm" data-id="${esc(id)}" aria-label="Menos">−</button><span>${e.q||1}</span><button data-act="qp" data-id="${esc(id)}" aria-label="Más">+</button></div>
    <div class="pr">${eur(f.p*(e.q||1))}</div>
    <button class="x" data-act="unlist" data-id="${esc(id)}" aria-label="Quitar de la lista">${I.x}</button></div>`;
  }
 }
 h+=`<div class="totalbar red"><span>${ids.length} productos</span><button class="btn ghost" style="background:#ffffff22;color:#fff" data-act="buyall">${I.check}Lo compré todo</button><button class="btn ghost" style="background:#ffffff22;color:#fff" data-act="clear">Vaciar</button><span class="t">${eur(listTotal(c))}</span></div>`;
 h+=`<p class="note">${esc(nota)}</p>`;
 return h;
}
function ago(d){if(!d)return'';const t=new Date(today()+'T00:00'),x=new Date(d+'T00:00'),n=Math.round((t-x)/864e5);return n<=0?'desde hoy':n===1?'desde ayer':`desde hace ${n} días`}
function vHave(){
 const c=C(),ids=tIds(c),fj=c.f.filter(id=>F[id]).sort((a,b)=>F[a].n.localeCompare(F[b].n,'es'));
 let h=`<details class="fijos" id="fijos"${ui.fo?' open':''}><summary><span class="ico" style="--c:var(--despensa)">${svgI('despensa')}</span>Siempre en casa<small>${fj.length}</small></summary>
  ${fj.map(id=>{const f=F[id];return `<div class="row" style="--c:var(--${f.s})"><span class="ico">${svgI(f.s)}</span><div class="info"><b>${esc(f.n)}</b><small>${esc(f.u)}${c.l[id]?' · en la lista':''}</small></div>
   <button class="ib" data-act="fijolist" data-id="${esc(id)}" title="Añadir a la lista" aria-label="Añadir a la lista: ${esc(f.n)}">${I.cart}</button>
   <button class="ib" data-act="unfijo" data-id="${esc(id)}" title="Quitar de Siempre en casa" aria-label="Quitar de Siempre en casa: ${esc(f.n)}">${I.x}</button></div>`}).join('')}
  <select id="addfijo" aria-label="Añadir a Siempre en casa"><option value="">+ Añadir a «Siempre en casa»…</option>${SEC.map(s=>`<optgroup label="${s.n.split(':')[0]}">${[...FOODS,...S.x].filter(f=>f.s===s.k&&!c.f.includes(f.id)).sort((a,b)=>a.n.localeCompare(b.n,'es')).map(f=>`<option value="${esc(f.id)}">${esc(f.n)}</option>`).join('')}</optgroup>`).join('')}</select>
  <p class="note">Lo básico que siempre hay en casa: cuenta como «lo tienes» en recetas y menús. El carrito lo apunta en la lista cuando quede poco, sin quitarlo de aquí.</p></details>`;
 if(!ids.length)return h+`<div class="empty"><h3>Nada más en casa todavía</h3><p>Lo que marques como comprado en la lista aparece aquí. Cuando se acabe, pulsa la papelera.</p></div>`;
 h+=`<p class="note">Lo que hay en casa en ${cityN()}. A la derecha: el carrito lo vuelve a poner en la lista y la papelera lo quita cuando se acaba.</p>`;
 for(const[s,arr] of groupBy(ids)){
  const op=isOpen('t:'+s.k,true);h+=secH('t:'+s.k,op,svgI(s.k),s.n,arr.length,`var(--${s.k})`);
  if(op)for(const id of arr){const f=F[id],e=c.t[id];
   h+=`<div class="row" style="--c:var(--${f.s})"><span class="ico" style="--c:var(--${f.s})">${svgI(f.s)}</span>
    <div class="info"><b>${isFav(id)?'<span class="star">★</span>':''}${esc(f.n)}</b><small>${esc(ago(e.d))}</small></div>
    <button class="ib" data-act="restock" data-id="${esc(id)}" title="Añadir a la lista" aria-label="Añadir a la lista: ${esc(f.n)}">${I.cart}</button>
    <button class="ib tom" data-act="eat" data-id="${esc(id)}" title="Gastado" aria-label="Gastado: ${esc(f.n)}">${I.eat}</button></div>`}
 }
 return h;
}
const nrm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function vCat(){
 const c=C(),q=nrm(ui.q);
 let all=[...FOODS,...S.x].filter(f=>(!ui.sec||ui.sec==='fav'||f.s===ui.sec)&&(!q||nrm(f.n).includes(q)));
 const favs=all.filter(f=>isFav(f.id)).sort((a,b)=>a.n.localeCompare(b.n,'es'));
 const item=f=>{const inL=c.l[f.id],inT=home(c,f.id);
   return `<div class="it" style="--c:var(--${f.s})"><button class="fav ${isFav(f.id)?'on':''}" data-act="fav" data-id="${esc(f.id)}" aria-pressed="${isFav(f.id)}" aria-label="Favorito: ${esc(f.n)}">${I.star}</button><div class="info"><b>${esc(f.n)}</b><small>${esc(f.u)} · ${eur(f.p)}</small></div>${inL?'<span class="tag l">En lista</span>':inT?'<span class="tag h">En casa</span>':''}<button class="add" data-act="add" data-id="${esc(f.id)}" aria-label="Añadir ${esc(f.n)} a la lista">${inL?I.check:I.plus}</button></div>`};
 let h=`<div class="tools"><input type="search" id="q" placeholder="Buscar en ${FOODS.length+S.x.length} alimentos…" value="${esc(ui.q)}" aria-label="Buscar alimento"></div>
 <div class="filter sc"><button class="${ui.sec?'':'on'}" data-act="sec" data-id="">Todo</button><button class="f ${ui.sec==='fav'?'on':''}" data-act="sec" data-id="fav">★ Favoritos <span>${S.fav.length}</span></button>${SEC.map(s=>`<button class="${ui.sec===s.k?'on':''}" data-act="sec" data-id="${s.k}">${s.n.split(':')[0]}</button>`).join('')}</div>`;
 if(favs.length||ui.sec==='fav'){
  const op=q||ui.sec==='fav'||isOpen('c:fav',true);h+=secH('c:fav',op,I.star,'Favoritos',favs.length,'var(--gold)');
  if(op)h+=favs.length?`<div class="grid">${favs.map(item).join('')}</div>`:`<p class="note">Aún no tienes favoritos: toca la estrella de cualquier alimento.</p>`;
 }
 if(ui.sec!=='fav')for(const s of SEC){
  const arr=all.filter(f=>f.s===s.k).sort((a,b)=>a.n.localeCompare(b.n,'es'));if(!arr.length)continue;
  const op=q||ui.sec===s.k||isOpen('c:'+s.k,false);h+=secH('c:'+s.k,op,svgI(s.k),s.n,arr.length,`var(--${s.k})`);
  if(op)h+=`<div class="grid">${arr.map(item).join('')}</div>`;
 }
 if(!all.length)h+=`<div class="empty"><h3>No está en el catálogo</h3><p>Añádelo abajo con su precio.</p></div>`;
 h+=`<details class="more"${!all.length?' open':''}><summary>Añadir un producto que no está</summary>
  <form id="newf" class="addform"><input type="text" id="nn" placeholder="Nombre" required value="${esc(!all.length?ui.q:'')}"><select id="ns" aria-label="Sección">${SEC.map(s=>`<option value="${s.k}">${s.n.split(':')[0]}</option>`).join('')}</select><input type="number" id="np" placeholder="Precio €" step="0.01" min="0" inputmode="decimal"><button class="btn" type="submit">${I.plus}Añadir</button></form>
  ${S.x.length?`<p class="note">Tus productos: ${S.x.map(f=>`${esc(f.n)} <button class="tag" data-act="delx" data-id="${esc(f.id)}">quitar</button>`).join(' · ')}</p>`:''}</details>`;
 return h;
}
function plate(r,big){
 const ing=r.ing.slice(0,5).map(([id])=>F[id]?.s).filter(Boolean);
 const col={carne:'#f6d6cf',fruver:'#9fd88f',legum:'#e2b46a',huevos:'#ffd84d',cereal:'#e8c79c',secos:'#b88457',conserva:'#9cc6e8',despensa:'#d9e77c',otros:'#c7a6ee'};
 const pos=[[50,38],[34,58],[66,58],[42,44],[58,44]];
 return `<svg viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="86" rx="38" ry="6" fill="#0002"/><circle cx="50" cy="50" r="40" fill="#fff"/><circle cx="50" cy="50" r="31" fill="#f1f1ec"/>${ing.map((s,i)=>`<circle cx="${pos[i][0]}" cy="${pos[i][1]}" r="${i===0?15:10}" fill="${col[s]}" stroke="#0000001a"/>`).join('')}<path d="M24 34a32 32 0 0 1 20-16" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/></svg>`;
}
function vMenus(){
 return `<div class="page-h"><h2>6 menús equilibrados</h2><p>Cada uno es un día completo para dos: comida, merienda y cena. Para tus 3 días de cocina, elige tres. Pescado en casi todos, legumbre, frutos secos a diario y verdura en cada plato.</p></div>
 <div class="menus">${MENUS.map((mn,i)=>{const cost=mn.m.reduce((a,x)=>a+recCost(R[x]),0),tm=mn.m.reduce((a,x)=>a+R[x].min,0);
  return `<article class="menu" style="--mc:${mn.c}"><div class="mh"><small>Menú ${i+1}</small><h3>${mn.n}</h3><p>${mn.d}</p></div>
  ${mn.m.map(x=>`<a class="meal" href="#receta-${x}"><span class="k">${KIND[R[x].k]}</span><span class="d">${esc(R[x].t)}</span><span class="m">${R[x].min} min</span></a>`).join('')}
  <div class="mf"><button class="btn" data-act="addmenu" data-id="${i}">${I.cart}Añadir a la lista</button><span class="p">~${eur(cost)} · ${tm} min</span></div></article>`}).join('')}</div>
 <p class="note">El coste suma los productos frescos que hay que comprar; lo de despensa (aceite, especias) no cuenta porque dura semanas. Al añadir, lo que ya tienes en «Tenemos en casa» no se repite.</p>`;
}
function vRecipes(){
 const q=nrm(ui.rq);
 const list=RECIPES.filter(r=>(!ui.rk||r.k===ui.rk)&&(!q||nrm(r.t+' '+r.ing.map(([id])=>F[id]?.n||'').join(' ')).includes(q)));
 return `<div class="page-h"><h2>Recetas</h2><p>Sanas, sencillas y con sartén, olla o airfryer. Toca una para ver los pasos, el tiempo y los trucos del chef.</p></div>
 <div class="tools"><input type="search" id="rq" placeholder="Buscar receta o ingrediente…" value="${esc(ui.rq)}" aria-label="Buscar receta"></div>
 <div class="filter"><button class="${ui.rk?'':'on'}" data-act="rk" data-id="">Todas</button>${Object.entries(KIND).map(([k,v])=>`<button class="${ui.rk===k?'on':''}" data-act="rk" data-id="${k}">${v}</button>`).join('')}</div>
 <div class="rgrid">${list.map(r=>`<a class="rc-card" href="#receta-${r.id}" style="--rc:${r.c}"><div class="plate">${plate(r)}</div><div class="b"><h3>${esc(r.t)}</h3><div class="meta"><span class="tag">${KIND[r.k]}</span><span class="tag">${r.min} min</span><span class="tag">~${eur(recCost(r))}</span></div></div></a>`).join('')||'<div class="empty"><h3>Sin resultados</h3></div>'}</div>`;
}
function vRecipe(r){
 const c=C();
 const st=id=>home(c,id)?'<span class="tag h">Lo tienes</span>':c.l[id]?'<span class="tag l">En lista</span>':'';
 const miss=r.ing.filter(([id])=>!home(c,id)&&!c.l[id]).length;
 const inMenu=MENUS.findIndex(m=>m.m.includes(r.id));
 return `<a class="back" href="${inMenu>=0?'#menus':'#recetas'}">${I.back}${inMenu>=0?'Menús':'Recetas'}</a>
 <div class="hero" style="--rc:${r.c}">${plate(r)}<div><small>${KIND[r.k]}${inMenu>=0?` · Menú ${inMenu+1}`:''}</small><h2>${esc(r.t)}</h2>
 <div class="stats"><div><b>${r.min} min</b>tiempo total</div><div><b>2</b>raciones</div><div><b>~${eur(recCost(r))}</b>de compra</div></div></div></div>
 <div class="detail" style="--rc:${r.c}"><div>
  <h3 class="h">Ingredientes</h3>
  <ul class="ing">${r.ing.map(([id,q,a])=>{const f=F[id];return f?`<li style="--c:var(--${f.s})"><span class="dot"></span><span>${esc(f.n)}</span>${st(id)}<span class="a">${esc(a)}</span></li>`:''}).join('')}</ul>
  <div class="tools" style="margin-top:12px"><select id="rcity" aria-label="Ciudad" style="width:auto">${CITIES.map(x=>`<option value="${x.k}"${x.k===ui.city?' selected':''}>${x.n}</option>`).join('')}</select>
  <button class="btn tom" data-act="addrec" data-id="${r.id}">${I.cart}${miss?`Añadir lo que falta (${miss})`:'Añadir a la lista'}</button></div>
  <p class="note">Lo añadido sale en la lista con el color de esta receta. Lo que ya tienes en casa no se repite.</p>
  <div class="why"><h3>Por qué es sano</h3><p style="margin:0">${esc(r.why)}</p></div>
 </div><div>
  <h3 class="h">Paso a paso</h3>
  <ol class="steps">${r.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>
  <div class="tip"><h3>Sugerencias del chef</h3><ul>${r.tips.map(s=>`<li>${esc(s)}</li>`).join('')}</ul></div>
 </div></div>`;
}
function vCook(){
 const c=C(),have=[...tIds(c),...c.f.filter(id=>F[id])];
 const extra=ui.extra.split(',').map(s=>nrm(s.trim())).filter(Boolean);
 const on=new Set(have.filter(id=>!ui.off[id]));
 for(const w of extra)for(const f of [...FOODS,...S.x])if(nrm(f.n).includes(w))on.add(f.id);
 const scored=RECIPES.map(r=>{const need=r.ing.filter(([id])=>F[id]&&F[id].s!=='despensa'),got=need.filter(([id])=>on.has(id));return{r,need,got,miss:need.filter(([id])=>!on.has(id))}}).sort((a,b)=>(b.got.length/b.need.length)-(a.got.length/a.need.length)||a.miss.length-b.miss.length);
 const top=scored.filter(x=>x.got.length).slice(0,8);
 return `<div class="page-h"><h2>¿Qué cocino con lo que tengo?</h2><p>Parto de lo que hay en «Tenemos en casa» en ${cityN()}. Desmarca lo que no quieras usar y escribe lo que tengas que no esté apuntado.</p></div>
 <div class="havebox">${have.map(id=>`<button class="hv ${ui.off[id]?'':'on'}" style="--c:var(--${F[id].s})" data-act="hv" data-id="${esc(id)}">${esc(F[id].n)}</button>`).join('')||'<span class="note">«Tenemos en casa» está vacío: escribe abajo lo que tienes.</span>'}</div>
 <div class="tools"><input type="text" id="extra" placeholder="Otros ingredientes, separados por comas: pasta, atún, calabacín…" value="${esc(ui.extra)}" aria-label="Otros ingredientes"></div>
 <h3 class="h">Recetas que te salen</h3>
 ${top.length?top.map(x=>`<div class="res" style="--rc:${x.r.c}"><span class="ico" style="--c:${x.r.c}">${svgI(F[x.r.ing[0][0]]?.s)}</span><div class="info"><b>${esc(x.r.t)}</b><small>Tienes ${x.got.length} de ${x.need.length}${x.miss.length?' · falta: '+x.miss.map(([id])=>esc(F[id].n)).join(', '):' · ¡lo tienes todo!'}</small></div><div class="act"><div class="meter" aria-hidden="true"><i style="width:${Math.round(100*x.got.length/x.need.length)}%"></i></div><a class="btn ghost" href="#receta-${x.r.id}">Ver receta</a>${x.miss.length?`<button class="btn" data-act="addrec" data-id="${x.r.id}">${I.cart}Lo que falta</button>`:''}</div></div>`).join(''):'<div class="empty"><h3>Marca o escribe algunos ingredientes</h3><p>Te diré qué recetas encajan.</p></div>'}
<p class="note">¿Quieres ideas fuera del recetario? Pídeselas a Claude en el chat y las añade a las recetas.</p>`;
}

/* ---------- eventos ---------- */
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]');if(!b)return;
 const a=b.dataset.act,id=b.dataset.id,c=C();
 if(a==='undo'){if(undo){commit(undo);undo=null;render();document.getElementById('toast').innerHTML=''}return}
 if(a==='city'){ui.city=id;render();return}
 if(a==='tg'){const el=b;ui.col[id]=el.getAttribute('aria-expanded')!=='true';render();return}
 if(a==='sub'){ui.sub=id;ui.q='';render();if(id==='catalogo'||id==='lista')scrollTo(0,0);return}
 if(a==='sec'){ui.sec=id;render();return}
 if(a==='rf'){ui.rf=id;render();return}
 if(a==='rk'){ui.rk=id;render();return}
 if(a==='hv'){ui.off[id]=!ui.off[id];render();return}
 const f=F[id];
 if(a==='fav')return act(isFav(id)?`${f.n} quitado de favoritos`:`${f.n} añadido a favoritos`,()=>{S.fav=isFav(id)?S.fav.filter(x=>x!==id):[...S.fav,id]});
 if(a==='buy')return act(`${f.n} → Tenemos en casa`,()=>{delete c.l[id];c.t[id]={d:today()}});
 if(a==='unlist')return act(`${f.n} quitado de la lista`,()=>{delete c.l[id]});
 if(a==='qp')return act(`${f.n}: ${(c.l[id].q||1)+1}`,()=>{c.l[id].q=(c.l[id].q||1)+1});
 if(a==='qm'){if((c.l[id].q||1)<=1)return act(`${f.n} quitado de la lista`,()=>{delete c.l[id]});return act(`${f.n}: ${c.l[id].q-1}`,()=>{c.l[id].q--})}
 if(a==='fijolist'){if(c.l[id])return toast(`${f.n} ya está en la lista`);return act(`${f.n} añadido a la lista`,()=>{const e={q:1};c.l[id]=e})}
 if(a==='unfijo')return act(`${f.n} quitado de Siempre en casa`,()=>{c.f=c.f.filter(x=>x!==id)});
 if(a==='eat')return act(`${f.n} gastado`,()=>{delete c.t[id]});
 if(a==='restock')return act(`${f.n} → Lista de la compra`,()=>{delete c.t[id];addList(id,1)});
 if(a==='add'){if(c.l[id])return toast(`${f.n} ya está en la lista`);return act(`${f.n} añadido a la lista de ${cityN()}`,()=>addList(id,1))}
 if(a==='buyall')return act('Todo pasado a Tenemos en casa',()=>{for(const k of Object.keys(c.l)){c.t[k]={d:today()};delete c.l[k]}});
 if(a==='clear')return act('Lista vaciada',()=>{c.l={}});
 if(a==='delx')return act('Producto quitado del catálogo',()=>{S.x=S.x.filter(x=>x.id!==id);S.fav=S.fav.filter(x=>x!==id);for(const k in S.c){delete S.c[k].l[id];delete S.c[k].t[id]}});
 if(a==='addmenu'){const mn=MENUS[+id];return act(`Menú ${+id+1} añadido a la lista de ${cityN()}`,()=>{for(const x of mn.m)addRecipe(x)})}
 if(a==='addrec'){const sel=document.getElementById('rcity');const city=sel?sel.value:ui.city;const r=R[id];
  return act(`${r.t}: añadido a la lista de ${CITIES.find(x=>x.k===city).n}`,()=>{addRecipe(id,city)})}
});
document.addEventListener('input',e=>{
 const t=e.target;
 if(t.id==='q'||t.id==='rq'||t.id==='extra'){
  ui[t.id]=t.value;const pos=t.selectionStart;render();const n=document.getElementById(t.id);if(n){n.focus();try{n.setSelectionRange(pos,pos)}catch(_){}}
 }
});
document.addEventListener('change',e=>{
 if(e.target.id!=='addfijo'||!e.target.value)return;const id=e.target.value,c=C();
 act(`${F[id].n} añadido a Siempre en casa`,()=>{if(!c.f.includes(id))c.f.push(id);delete c.t[id]});
});
document.addEventListener('click',e=>{if(e.target.closest('#fijos > summary'))ui.fo=!document.getElementById('fijos').open},true);
document.addEventListener('submit',e=>{
 if(e.target.id!=='newf')return;e.preventDefault();
 const n=document.getElementById('nn').value.trim(),s=document.getElementById('ns').value,p=parseFloat(String(document.getElementById('np').value).replace(',','.'))||0;
 if(!n)return;
 const id='x-'+Date.now().toString(36);
 act(`${n} añadido al catálogo y a la lista`,()=>{S.x.push({id,n,s,p:Math.round(p*100)/100,u:'Producto propio'});rebuildF();addList(id,1)});
});
addEventListener('hashchange',()=>{render();scrollTo(0,0)});
/* ---------- pantalla de carga de iOS y arranque ---------- */
function splash(){
 if(standalone||!/iP(hone|ad)/.test(navigator.userAgent))return;
 try{const r=devicePixelRatio,W=screen.width*r,H=screen.height*r,c=document.createElement('canvas'),x=c.getContext('2d'),im=new Image();c.width=W;c.height=H;
  im.onload=()=>{x.fillStyle='#2f7d4e';x.fillRect(0,0,W,H);const s=W*.3,l=(W-s)/2,t=H*.38;x.save();x.beginPath();x.roundRect(l,t,s,s,s*.225);x.clip();x.drawImage(im,l,t,s,s);x.restore();const k=document.createElement('link');k.rel='apple-touch-startup-image';k.href=c.toDataURL('image/png');document.head.append(k)};
  im.src='icons/icon-512.png'}catch(e){}
}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='visible')return;if(syncOn()&&(!net.es||Date.now()-net.last>35000))connect();else flush();refresh();if(pub)softRender()});
addEventListener('online',()=>{connect();refresh(true)});addEventListener('offline',()=>{net.ok=false;showSync()});
(async()=>{
 try{await unlock()}catch(e){}
 render();showSync();refresh(true);splash();
 if('serviceWorker' in navigator){const had=!!navigator.serviceWorker.controller;let done=false;
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&!done&&!w.paste&&!/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement?.tagName||'')){done=true;location.reload()}});
  navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(()=>{})}
})();

})();
