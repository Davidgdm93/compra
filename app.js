(()=>{
'use strict';
const VERSION='2.1.0';
const SEC=[
 {k:'carne',n:'Carne y pescado',e:'🐟'},{k:'fruver',n:'Frutas y verduras',e:'🥦'},{k:'legum',n:'Legumbres',e:'🫘'},
 {k:'huevos',n:'Huevos y lácteos',e:'🥚'},{k:'cereal',n:'Cereales y pan',e:'🍞'},{k:'secos',n:'Frutos secos y semillas',e:'🥜'},
 {k:'conserva',n:'Conservas de pescado',e:'🥫'},{k:'despensa',n:'Despensa y especias',e:'🧂'},{k:'otros',n:'Otros',e:'🛍️'}];
/* Dibujo de cada alimento según su nombre (sin tildes). Gana la primera línea que encaje */
const EMO=[
 [/caldo/,'🍲'],[/huevo/,'🥚'],[/mejillon|almeja/,'🦪'],[/calamar|pulpo|sepia/,'🦑'],[/langostino|gamba/,'🦐'],
 [/melva|caballa|atun|anchoa|sardinilla|tomate triturado/,'🥫'],[/bacaladilla|sardina|boqueron|salmon|merluza|dorada|lubina|bacalao|pescado/,'🐟'],
 [/pollo|pavo|contramuslo/,'🍗'],[/anojo|ternera|cerdo|\bcarne\b/,'🥩'],[/patata/,'🥔'],[/boniato|batata/,'🍠'],[/tomate/,'🍅'],
 [/lechuga|canonigo|rucula|espinaca/,'🥬'],[/champi|\bsetas?\b/,'🍄'],[/brocoli|coliflor/,'🥦'],[/cebolla/,'🧅'],[/ajo y perejil|perejil|oregano|laurel|albahaca/,'🌿'],[/\bajos?\b/,'🧄'],
 [/zanahoria/,'🥕'],[/picante|cayena|guindilla|jalapeno/,'🌶️'],[/pimiento/,'🫑'],[/calabacin|pepino/,'🥒'],[/berenjena/,'🍆'],[/aguacate/,'🥑'],[/jengibre/,'🫚'],
 [/judia|guisante/,'🫛'],[/limon/,'🍋'],[/kiwi/,'🥝'],[/platano/,'🍌'],[/naranja|mandarina/,'🍊'],[/manzana/,'🍎'],[/\bperas?\b/,'🍐'],[/arandano/,'🫐'],[/frutos rojos|fresa/,'🍓'],[/granada/,'🍒'],[/uva/,'🍇'],
 [/lenteja|garbanzo|alubia/,'🫘'],[/yogur|kefir|queso fresco batido/,'🥣'],[/leche/,'🥛'],[/queso/,'🧀'],[/arroz/,'🍚'],[/avena|quinoa/,'🌾'],[/barra de pan/,'🥖'],[/\bpan\b/,'🍞'],[/espagueti|pasta|macarron/,'🍝'],
 [/nuez|nueces|almendra|avellana|pistacho|cacahuete/,'🥜'],[/pipas|semillas/,'🌻'],[/aceite|aceituna/,'🫒'],[/\bmiel\b/,'🍯'],[/chocolate/,'🍫'],[/\bte\b|infusion/,'🍵'],
 [/\bagua\b/,'💧'],[/cerveza/,'🍺'],[/\bvino\b/,'🍷'],[/papel|servilleta/,'🧻'],[/detergente|jabon|gel|champu|lejia/,'🧴'],[/ensalada/,'🥗'],[/verdura/,'🥦']];
const s0=(p,w=1.9)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const I={check:s0('<path d="M6 12.5l4 4 8-9"/>',2.8),x:s0('<path d="M7 7l10 10M17 7L7 17"/>',2.4),plus:s0('<path d="M12 5v14M5 12h14"/>',2.2),
 cart:s0('<path d="M3 4.5h2.2l2.3 10.4h10.3l2-7.4H6"/><circle cx="9" cy="19" r="1.3"/><circle cx="16.6" cy="19" r="1.3"/>'),
 back:s0('<path d="M15 5l-7 7 7 7"/>',2.4),go:s0('<path d="M9.5 6l6 6-6 6"/>',2.2),dots:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5.5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="18.5" cy="12" r="1.9"/></svg>',down:s0('<path d="M7 10l5 5 5-5"/>',2.4)};
const KIND={comida:'Comida',merienda:'Merienda',cena:'Cena',extra:'Finde'};
let ui={city:'',q:'',rf:'',rk:'',rq:'',extra:'',off:{},col:{},ho:false};
try{const u=JSON.parse(localStorage.getItem('compra.ui')||'null');if(u){ui.city=u.city||ui.city;ui.col=u.col||{}}}catch(e){}
const isOpen=(k,def)=>k in ui.col?ui.col[k]:def;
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
const rulesText=()=>JSON.stringify({rules:{s:{[K.room]:{'.read':true,'.write':true,'$id':{'.validate':'newData.isString() && newData.val().length < 4000'}}},
 ...(pub.buzon?{b:{[pub.buzon.id]:{'.read':true,'.write':true,'$id':{'.validate':"newData.hasChildren(['c','p','t','v']) && newData.child('t').isNumber() && newData.child('v').isNumber()",c:CODE,p:CODE,t:{'.validate':true},v:{'.validate':true},'$otro':{'.validate':false}}}}}:{})}},null,2);
const CODE={'.validate':'newData.isString() && newData.val().length < 20'};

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
  net.deny=false;net.ok=true;net.chain=net.chain.then(()=>mergeIn(map,full)).catch(()=>{});if(full)net.chain.then(collect);showSync()};
 es.addEventListener('put',onData('put'));es.addEventListener('patch',onData('patch'));
 es.addEventListener('keep-alive',()=>{net.last=Date.now()});
 es.addEventListener('cancel',()=>{net.deny=true;net.ok=false;es.close();showSync()});
 es.onerror=async()=>{if(net.es!==es)return;net.ok=false;showSync();if(es.readyState===2){net.es=null;
   try{const r=await fetch(roomUrl()+'?shallow=true');net.deny=r.status===401||r.status===403}catch(e){}showSync();clearTimeout(net.rt);net.rt=setTimeout(()=>{if(!net.es)connect()},net.deny?15000:8000)}};
}
setInterval(()=>{if(document.visibilityState==='visible'&&syncOn()&&navigator.onLine&&(!net.es||Date.now()-net.last>70000))connect();else if(document.visibilityState==='visible')collect()},20000);
/* ---------- buzón del widget: cada toque deja {c:ciudad,p:producto,t:hora,v:1 añadir|0 quitar} con códigos en vez de nombres ---------- */
const mail={deny:false,busy:false};
const boxUrl=k=>pub.db.replace(/\/+$/,'')+'/b/'+pub.buzon.id+(k?'/'+k:'')+'.json';
async function codes(){
 const k=await sub.importKey('raw',enc.encode(pub.buzon.sal),{name:'HMAC',hash:'SHA-256'},false,['sign']),o={};
 const add=async(s,v)=>{o[b64(new Uint8Array(await sub.sign('HMAC',k,enc.encode(s)))).slice(0,8)]=v};
 for(const c of CITIES)await add('ciudad:'+c.k,'c/'+c.k);for(const f of FOODS)await add(f.id,f.id);
 return o;
}
async function collect(){
 if(!syncOn()||!pub.buzon||!net.ok||mail.busy||!navigator.onLine)return;
 mail.busy=true;
 try{
  const r=await fetch(boxUrl(),{cache:'no-store'}),was=mail.deny;mail.deny=r.status===401||r.status===403;if(was!==mail.deny)showSync();
  if(!r.ok)throw 0;const m=await r.json();
  if(m){
   const code=await codes(),es=Object.values(m).filter(e=>e&&typeof e.t==='number').sort((a,b)=>a.t-b.t);let ch=false;
   const put=(k,v,t)=>{recs[k]={v,t,b:'widget'};out[k]=1;ch=true};
   for(const e of es){
    const c=code[e.c],id=code[e.p],t=Math.min(e.t,Date.now());if(!c||!c.startsWith('c/')||!F[id])continue;
    const kl=c+'/l/'+id,kt=c+'/t/'+id,l=recs[kl],h=recs[kt];
    if(l&&l.t>=t)continue;/* después se cambió a mano: manda lo último */
    if(e.v){if(l&&l.v!=null)continue;put(kl,{q:1},t);if(h&&h.v!=null&&h.t<t)put(kt,null,t)}
    else if(l&&l.v!=null&&l.b==='widget')put(kl,null,t);/* solo deshace lo que puso el widget */
   }
   if(ch){saveRecs();S=derive();rebuildF();softRender();flush()}
   const del={};for(const k in m)del[k]=null;await fetch(boxUrl()+'?print=silent',{method:'PATCH',body:J(del)});
  }
 }catch(e){}
 mail.busy=false;
}
/* El aviso de sincronización solo se ve si hay algo que contar; 'slow': solo si dura */
function setNote(t,cl=''){const e=$('sync');if(e){e.textContent=t;if(e.className!=='sync '+cl)e.className='sync '+cl}}
function showSync(){
 const n=Object.keys(out).length,p=n?` · ${n} cambio${n===1?'':'s'} por enviar`:'';
 if(!pub)setNote('','quiet');
 else if(!pub.db)setNote('Guardado solo en este móvil');
 else if(!navigator.onLine)setNote('Sin conexión'+p);
 else if(net.deny)setNote('Falta activar la sincronización');
 else if(net.ok)n?setNote('Enviando cambios…','slow'):setNote('Sincronizado','quiet');
 else setNote('Conectando…'+p,'slow');
 const b=$('rules');if(b)b.hidden=!(pub&&pub.db&&(net.deny||mail.deny));
 if($('rulesT'))$('rulesT').textContent=net.deny?'Falta el último paso de la sincronización':'Falta un paso para usar el widget';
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
 if(!key&&!standalone&&!w.anyway)return `<section class="wel"><img src="icons/icon-192.png" alt="" width="84" height="84"><h2>Instala la app</h2><ol><li>Abre esta página en Safari y pulsa el botón de compartir.</li><li>Elige «Añadir a pantalla de inicio».</li><li>Ábrela desde su icono y activa allí tu clave.</li></ol><button class="btn ghost" data-k="anyway">Seguir en el navegador</button></section>`;
 if(!key)return w.paste?`<section class="wel"><img src="icons/icon-192.png" alt="" width="84" height="84"><h2>Pega la clave</h2><p>La que se copia en Ajustes desde el otro móvil.</p><textarea id="secIn" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Clave"></textarea>${err}<button class="btn" data-k="use">Activar</button><button class="btn ghost" data-k="back">Volver</button></section>`
  :`<section class="wel"><img src="icons/icon-192.png" alt="" width="84" height="84"><h2>Activa tu lista</h2><p>Las listas y las recetas están cifradas. Solo se abren con vuestra clave, que se guarda en este móvil.</p>${err}<button class="btn" data-k="new">Crear clave nueva</button><button class="btn ghost" data-k="paste">Ya tengo una clave</button></section>`;
 return w.lock==='bad'?`<section class="wel"><img src="icons/icon-192.png" alt="" width="84" height="84"><h2>Esta clave no abre la lista</h2><p>Se publicó con otra clave. Usa la buena o pásale este código a Claude para volver a publicarla.</p>${code}<button class="btn ghost" data-k="reset">Usar otra clave</button></section>`
  :`<section class="wel"><img src="icons/icon-192.png" alt="" width="84" height="84"><h2>Un último paso</h2><p>Pásale este código a Claude en el chat para que publique vuestras recetas y listas. No es secreto: sirve para cerrarlas, no para abrirlas.</p>${code}<button class="btn ghost" data-k="look">${w.loading?'Buscando…':'Ya está, buscar mis datos'}</button></section>`;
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
 else if(a==='retry'){net.deny=mail.deny=false;connect()}
 else if(a==='look'||a==='refresh')refresh(true).then(()=>{if(pub&&a==='refresh'){connect();toast(w.err||!navigator.onLine?'Sin conexión: ves lo último guardado':'Tienes lo último')}})
 else if(a==='set'){if(!pub)return;$('sheet').close();$('ver').textContent='Versión '+VERSION;$('dNota').textContent=nota;showSync();$('dSet').showModal()}
 else if(a==='close')$('dSet').close();
});


const isFav=id=>S.fav.includes(id);
const home=(c,id)=>!!(c.t[id]||(c.f||[]).includes(id));
const tIds=c=>Object.keys(c.t).filter(id=>F[id]&&!(c.f||[]).includes(id));
const eur=n=>n.toLocaleString('es-ES',{minimumFractionDigits:2,maximumFractionDigits:2})+' €';
const eur0=n=>'~'+Math.round(n)+' €';
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const C=()=>S.c[ui.city];
const cityN=()=>CITIES.find(c=>c.k===ui.city).n;
const listTotal=c=>Object.entries(c.l).reduce((a,[id,v])=>a+((F[id]?.p||0)*(v.q||1)),0);
const recCost=r=>r.ing.reduce((a,[id,q])=>a+(F[id]?.s==='despensa'?0:(F[id]?.p||0)*q),0);
const nrm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const byName=(a,b)=>a.n.localeCompare(b.n,'es');
const plural=(n,a,b)=>n+' '+(n===1?a:b);
const allFoods=()=>[...FOODS,...S.x];
const emoOf=f=>{const n=nrm(f.n);for(const[re,e] of EMO)if(re.test(n))return e;return(SEC.find(s=>s.k===f.s)||SEC[8]).e};
/* Una receta enseña lo que dice su título y, si falta, sus ingredientes principales */
function recEmo(r,max=3){
 const t=nrm(r.t),hit=EMO.map(([re,e])=>[t.search(re),e]).filter(x=>x[0]>=0).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
 const ing=r.ing.map(([id])=>F[id]).filter(f=>f&&f.s!=='despensa').map(emoOf);
 return [...new Set([...hit,...ing].map(e=>e==='🥫'?'🐟':e))].slice(0,max);
}
/* «Mejillón (congelado)»: lo del paréntesis va en gris */
const nameH=f=>{const m=/^(.*?)\s*\((.+)\)$/.exec(f.n);return m?`${esc(m[1])} <i>${esc(m[2])}</i>`:esc(f.n)};
/* ---------- acciones con deshacer ---------- */
let undo=null,toastT=null,animT=null;
function act(msg,fn,o={}){
 const a=flatten(S);fn();const b=flatten(S),ch={},inv={};
 for(const k in b)if(J(a[k])!==J(b[k])){ch[k]=b[k];inv[k]=k in a?a[k]:null}
 for(const k in a)if(!(k in b)){ch[k]=null;inv[k]=a[k]}
 commit(ch);clearTimeout(animT);if(o.wait)animT=setTimeout(render,o.wait);else render();
 if(!o.quiet){undo=inv;toast(msg,true)}
}
function toast(msg,canUndo){
 const t=$('toast');
 t.innerHTML=`<div class="toast" role="status"><span>${esc(msg)}</span>${canUndo?'<button data-act="undo">Deshacer</button>':''}</div>`;
 clearTimeout(toastT);toastT=setTimeout(()=>{t.innerHTML='';undo=null},5000);
}
function addList(id,q=1){const c=C();delete c.t[id];const e=c.l[id]||{q:0};e.q=Math.max(e.q,q)||1;c.l[id]=e}
function addRecipe(rid){
 const c=C();
 for(const[id,q] of R[rid].ing){
  if(!F[id]||home(c,id))continue;
  const e=c.l[id]||{q:0};e.q=Math.max(e.q||0,q);e.r=e.r||[];if(!e.r.includes(rid))e.r.push(rid);c.l[id]=e;
 }
}
const missing=ids=>{const c=C();return new Set(ids.flatMap(x=>R[x].ing.map(i=>i[0])).filter(id=>F[id]&&!home(c,id)&&!c.l[id])).size};

/* ---------- pantallas ---------- */
const TAB={compra:'compra',anadir:'compra',casa:'casa','que-cocino':'casa',menus:'menus',menu:'menus',recetas:'recetas',receta:'recetas'};
const from={},pos={};/* de dónde se llegó a cada pantalla de detalle y por dónde iba el scroll */
function route(){
 const h=decodeURIComponent((location.hash||'#compra').slice(1));let m;
 if((m=/^receta-(.+)$/.exec(h))&&R[m[1]])return{h,v:'receta',id:m[1],up:from[h]||'recetas'};
 if((m=/^menu-(\d+)$/.exec(h))&&MENUS[m[1]])return{h,v:'menu',id:+m[1],up:'menus'};
 if((m=/^anadir\/(\w+)$/.exec(h))&&SEC.some(s=>s.k===m[1]))return{h,v:'anadir',id:m[1],up:'anadir'};
 if(h==='anadir')return{h,v:h,id:'',up:from[h]||'compra'};
 if(h==='que-cocino')return{h,v:h,up:'casa'};
 return{h:TAB[h]&&h!=='menu'&&h!=='receta'?h:'compra',v:TAB[h]&&h!=='menu'&&h!=='receta'?h:'compra',up:''};
}
const upName=u=>u.startsWith('menu-')?MENUS[+u.slice(5)].n:({compra:'Compra',casa:'En casa',menus:'Menús',recetas:'Recetas',anadir:'Añadir','que-cocino':'¿Qué cocino?'})[u]||'Atrás';
const ORDER=['valencia','madrid','santander'],rank=c=>(ORDER.indexOf(c.k)+1)||9;
const cityH=()=>[...CITIES].sort((a,b)=>rank(a)-rank(b)).map(x=>`<button class="${x.k===ui.city?'on':''}" aria-pressed="${x.k===ui.city}" data-act="city" data-id="${x.k}">${esc(x.n)}</button>`).join('');
let shown='',drawn='';
function render(){
 clearTimeout(animT);$('nav').hidden=$('bar').hidden=!pub;
 if(!pub){$('main').innerHTML=vWelcome();shown='';showSync();return}
 const r=route(),m=$('main'),a=document.activeElement;
 /* Si se está escribiendo en un buscador solo cambian los resultados: así no se cierra el teclado */
 if(shown===r.h&&a&&a.tagName==='INPUT'&&m.contains(a)&&$('res')){$('res').innerHTML=RES[r.v](r);return drawSheet(true)}
 const foc=a&&a.dataset&&a.dataset.act&&m.contains(a)?[a.dataset.act,a.dataset.id]:null;
 const v=VIEW[r.v](r);
 $('nav').classList.toggle('noadd',r.v==='anadir');
 document.querySelectorAll('#nav a[data-r]').forEach(x=>{const on=TAB[r.v]===x.dataset.r;x.classList.toggle('on',on);on?x.setAttribute('aria-current','page'):x.removeAttribute('aria-current')});
 $('lead').innerHTML=r.up?`<a class="rnd" href="#${esc(r.up)}" aria-label="Volver a ${esc(upName(r.up))}">${I.back}</a>`:'';
 $('trail').innerHTML=r.up?'':`<button class="rnd" data-act="more" aria-label="Más opciones">${I.dots}</button>`;
 /* Solo se rehace al cambiar de ciudad, para no perder el foco ni la animación */
 if(drawn!==ui.city){drawn=ui.city;const had=$('cities').contains(a);$('cities').innerHTML=cityH();if(had)$('cities').querySelector('.on').focus()}
 m.innerHTML=(v.t&&!v.own?`<div class="hd"><h1>${esc(v.t)}</h1>${v.s?`<p>${v.s}</p>`:''}</div>`:'')+v.h;
 if(shown!==r.h){m.classList.remove('in');void m.offsetWidth;m.classList.add('in')}
 shown=r.h;onScroll();drawSheet(true);
 if(foc)for(const x of m.querySelectorAll('[data-act]'))if(x.dataset.act===foc[0]&&x.dataset.id===foc[1]){x.focus({preventScroll:true});break}
 try{localStorage.setItem('compra.ui',J({city:ui.city,col:ui.col}))}catch(e){}
}
const onScroll=()=>$('bar').classList.toggle('up',scrollY>46);
addEventListener('scroll',onScroll,{passive:true});
function groupBy(ids){
 const g={};for(const id of ids){const f=F[id];if(f)(g[f.s]=g[f.s]||[]).push(id)}
 for(const k in g)g[k].sort((a,b)=>byName(F[a],F[b]));
 return SEC.filter(s=>g[s.k]).map(s=>[s,g[s.k]]);
}
const secH=(k,open,title,n)=>`<h2 class="sec"><button data-act="tg" data-id="${k}" aria-expanded="${open}">${esc(title)}<span>${open?'':n}${I.down}</span></button></h2>`;
const empty=(e,t,p,b='')=>`<div class="empty"><div class="big" aria-hidden="true">${e}</div><h2>${t}</h2><p>${p}</p>${b}</div>`;
const foodB=(id,extra='')=>{const f=F[id];return `<button class="rb" data-act="open" data-id="${esc(id)}"><span class="em" aria-hidden="true">${emoOf(f)}</span><span class="nm">${nameH(f)}${extra}</span></button>`};

function vShop(){
 const c=C(),all=Object.keys(c.l).filter(id=>F[id]);
 if(!all.length)return{t:'Lista de la compra',h:empty('🛒','Nada por comprar','Añade productos sueltos o elige un menú y se apunta todo solo.','<a class="btn" href="#anadir">Añadir productos</a><a class="lnk" href="#menus">Ver menús</a>')};
 if(ui.rf&&!all.some(id=>(c.l[id].r||[]).includes(ui.rf)))ui.rf='';
 const ids=ui.rf?all.filter(id=>(c.l[id].r||[]).includes(ui.rf)):all;
 const tot=ids.reduce((a,id)=>a+F[id].p*(c.l[id].q||1),0);
 let h=ui.rf?`<button class="pill" data-act="rf" data-id=""><i class="dot" style="--rc:${R[ui.rf].c}"></i><span>${esc(R[ui.rf].t)}</span>${I.x}</button>`:'';
 for(const[s,arr] of groupBy(ids)){
  const op=isOpen('l:'+s.k,true);h+=secH('l:'+s.k,op,s.n,arr.length);if(!op)continue;
  h+=`<ul class="list">${arr.map(id=>{const f=F[id],e=c.l[id],q=e.q||1,rs=(e.r||[]).filter(x=>R[x]);
   return `<li class="row" data-sw="unlist" data-id="${esc(id)}" data-lab="Quitar"><div class="ri"><button class="ck" data-act="buy" data-id="${esc(id)}" aria-label="Comprado: ${esc(f.n)}"><i>${I.check}</i></button>${foodB(id,(q>1?` <b class="q">×${q}</b>`:'')+(rs.length?`<span class="dots" aria-label="${esc('Para '+rs.map(x=>R[x].t).join(', '))}">${rs.slice(0,3).map(x=>`<i class="dot" style="--rc:${R[x].c}"></i>`).join('')}</span>`:''))}<span class="pr">${eur(f.p*q)}</span></div></li>`}).join('')}</ul>`;
 }
 return{t:'Lista de la compra',s:`${plural(ids.length,'producto','productos')} · <b>${eur(tot)}</b>`,h};
}
function ago(d){if(!d)return'';const n=Math.round((new Date(today()+'T00:00')-new Date(d+'T00:00'))/864e5);return n<=0?'En casa desde hoy':n===1?'En casa desde ayer':`En casa desde hace ${n} días`}
function vHome(){
 const c=C(),ids=tIds(c),fj=c.f.filter(id=>F[id]).sort((a,b)=>byName(F[a],F[b])),top=cook().list,full=top.filter(x=>!x.miss.length).length;
 const row=(id,sw,lab)=>`<li class="row" data-sw="${sw}" data-id="${esc(id)}" data-lab="${lab}"><div class="ri">${foodB(id)}${c.l[id]?'<span class="st">En la lista</span>':`<button class="ic" data-act="${sw==='eat'?'restock':'fijolist'}" data-id="${esc(id)}" aria-label="Volver a comprar: ${esc(F[id].n)}">${I.cart}</button>`}</div></li>`;
 let h=ids.length?`<a class="cook" href="#que-cocino"><span class="em" aria-hidden="true">🍳</span><span><b>¿Qué cocino?</b><small>${full?`Lo tienes todo para ${plural(full,'receta','recetas')}`:'Recetas con lo que tienes'}</small></span>${I.go}</a>`:empty('🏠','Aún no hay nada','Lo que marques como comprado aparece aquí.');
 for(const[s,arr] of groupBy(ids)){const op=isOpen('t:'+s.k,true);h+=secH('t:'+s.k,op,s.n,arr.length);if(op)h+=`<ul class="list">${arr.map(id=>row(id,'eat','Se acabó')).join('')}</ul>`}
 const op=isOpen('t:fijos',false);h+=secH('t:fijos',op,'Siempre en casa',fj.length);
 if(op)h+=`<ul class="list">${fj.map(id=>row(id,'unfijo','Quitar')).join('')}</ul><label class="addrow">${I.plus}Añadir un básico<select id="addfijo" aria-label="Añadir a Siempre en casa"><option value="">Elige un producto</option>${SEC.map(s=>`<optgroup label="${s.n}">${allFoods().filter(f=>f.s===s.k&&!c.f.includes(f.id)).sort(byName).map(f=>`<option value="${esc(f.id)}">${esc(f.n)}</option>`).join('')}</optgroup>`).join('')}</select></label>`;
 return{t:'Tenemos en casa',s:ids.length?plural(ids.length,'producto','productos'):'',h};
}
/* ---------- añadir productos ---------- */
function catRow(f){
 const c=C(),on=!!c.l[f.id];
 return `<li class="row"><div class="ri">${foodB(f.id)}<span class="pr">${!on&&home(c,f.id)?'En casa':eur(f.p)}</span><button class="add ${on?'on':''}" data-act="add" data-id="${esc(f.id)}" aria-pressed="${on}" aria-label="${on?'Quitar de la lista':'Añadir a la lista'}: ${esc(f.n)}">${on?I.check:I.plus}</button></div></li>`;
}
const catList=a=>`<ul class="list">${a.map(catRow).join('')}</ul>`;
function resAdd(){
 const q=nrm(ui.q.trim());
 if(q){const a=allFoods().filter(f=>nrm(f.n).includes(q)).sort((a,b)=>nrm(b.n).startsWith(q)-nrm(a.n).startsWith(q)||byName(a,b));
  return (a.length?catList(a):'')+`<button class="addrow" data-act="new">${I.plus}Crear «${esc(ui.q.trim())}»</button>`}
 const fav=S.fav.map(id=>F[id]).filter(Boolean).sort(byName);
 return (fav.length?`<h2 class="sec"><span>Favoritos</span></h2>${catList(fav)}`:'')+
  `<h2 class="sec"><span>Categorías</span></h2><div class="tiles c3">${SEC.map(s=>`<a class="tile" href="#anadir/${s.k}"><span class="em" aria-hidden="true">${s.e}</span><b>${s.n}</b></a>`).join('')}</div><button class="addrow" data-act="new">${I.plus}Crear un producto</button>`;
}
function vAdd(r){
 if(r.id){const s=SEC.find(x=>x.k===r.id);return{t:s.n,h:catList(allFoods().filter(f=>f.s===s.k).sort(byName))}}
 return{t:'Añadir',h:`<input type="search" id="q" enterkeyhint="search" autocomplete="off" placeholder="Buscar alimentos" value="${esc(ui.q)}" aria-label="Buscar alimentos"><div id="res">${resAdd()}</div>`};
}
/* ---------- menús y recetas ---------- */
const thumb=(r,cl='')=>`<span class="th ${cl}" style="--rc:${r.c}" aria-hidden="true">${recEmo(r,1)[0]||'🍽️'}</span>`;
const recRow=(r,sub,end='')=>`<li><a class="rec" href="#receta-${r.id}">${thumb(r)}<span class="nm"><b>${esc(r.t)}</b><small>${sub}</small></span>${end||I.go}</a></li>`;
const mMin=m=>m.m.reduce((a,x)=>a+R[x].min,0);
function addBtn(ids,a,id){const n=missing(ids);return n?`<button class="btn wide" data-act="${a}" data-id="${id}">Añadir a la lista<small>${plural(n,'ingrediente','ingredientes')}</small></button>`:`<p class="okay">${I.check}Ya lo tienes en casa o en la lista</p>`}
function vMenus(){
 return{t:'Menús',s:'Comida, merienda y cena para dos',h:`<div class="tiles c2">${MENUS.map((m,i)=>`<a class="tile menu" style="--rc:${m.c}" href="#menu-${i}"><span class="ems" aria-hidden="true">${m.m.map(x=>recEmo(R[x],1)[0]).map(e=>`<span>${e}</span>`).join('')}</span><b>${esc(m.n)}</b><small>${mMin(m)} min · ${eur0(m.m.reduce((a,x)=>a+recCost(R[x]),0))}</small></a>`).join('')}</div>`};
}
function vMenu(r){const m=MENUS[r.id];
 return{t:m.n,s:esc(m.d),h:`<ul class="list recs">${m.m.map(x=>recRow(R[x],`${KIND[R[x].k]} · ${R[x].min} min`)).join('')}</ul>${addBtn(m.m,'addmenu',r.id)}`};
}
function resRec(){
 const q=nrm(ui.rq.trim()),a=RECIPES.filter(r=>(!ui.rk||r.k===ui.rk)&&(!q||nrm(r.t+' '+r.ing.map(([id])=>F[id]?.n||'').join(' ')).includes(q)));
 return a.length?`<ul class="list recs">${a.map(r=>recRow(r,`${ui.rk?'':KIND[r.k]+' · '}${r.min} min`)).join('')}</ul>`:empty('🔍','Sin resultados','Prueba con otro ingrediente.');
}
function vRecipes(){
 return{t:'Recetas',h:`<input type="search" id="rq" enterkeyhint="search" autocomplete="off" placeholder="Receta o ingrediente" value="${esc(ui.rq)}" aria-label="Buscar receta"><div class="seg" role="group" aria-label="Tipo de comida">${[['','Todas'],...Object.entries(KIND)].map(([k,v])=>`<button class="${ui.rk===k?'on':''}" aria-pressed="${ui.rk===k}" data-act="rk" data-id="${k}">${v}</button>`).join('')}</div><div id="res">${resRec()}</div>`};
}
function vRecipe(o){
 const r=R[o.id],c=C();
 return{t:r.t,own:true,h:`<div class="hero" style="--rc:${r.c}" aria-hidden="true">${recEmo(r).map(e=>`<span>${e}</span>`).join('')}</div>
 <div class="hd rt"><h1>${esc(r.t)}</h1><p>${KIND[r.k]} · ${r.min} min · 2 raciones · ${eur0(recCost(r))}</p></div>
 ${addBtn([r.id],'addrec',r.id)}
 <h2 class="sec"><span>Ingredientes</span></h2><ul class="list ing">${r.ing.map(([id,q,a])=>{const f=F[id];if(!f)return'';const st=home(c,id)?'En casa':c.l[id]?'En la lista':'';
  return `<li><span class="em" aria-hidden="true">${emoOf(f)}</span><span class="nm">${nameH(f)}<small>${esc(a)}</small></span>${st?`<span class="st">${st}</span>`:''}</li>`}).join('')}</ul>
 <h2 class="sec"><span>Preparación</span></h2><ol class="steps">${r.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>
 <details class="more"><summary>Consejos del chef${I.down}</summary><ul>${r.tips.map(s=>`<li>${esc(s)}</li>`).join('')}</ul></details>
 <details class="more"><summary>Por qué es sano${I.down}</summary><p>${esc(r.why)}</p></details>`};
}
/* ---------- ¿qué cocino? ---------- */
function cook(){
 const c=C(),have=[...tIds(c),...c.f.filter(id=>F[id])],on=new Set(have.filter(id=>!ui.off[id]));
 for(const w of ui.extra.split(',').map(s=>nrm(s.trim())).filter(Boolean))for(const f of allFoods())if(nrm(f.n).includes(w))on.add(f.id);
 const list=RECIPES.map(r=>{const need=r.ing.map(i=>i[0]).filter(id=>F[id]&&F[id].s!=='despensa'),miss=need.filter(id=>!on.has(id));return{r,need,miss,got:need.length-miss.length}})
  .filter(x=>x.got).sort((a,b)=>b.got/b.need.length-a.got/a.need.length||a.miss.length-b.miss.length).slice(0,8);
 return{have,on,list};
}
const lack=a=>{const n=a.map(id=>{const t=F[id].n.replace(/\s*\(.*/,'');return esc(t[0].toLowerCase()+t.slice(1))});return n.length>3?`Faltan ${n.length} productos`:'Falta: '+n.join(', ')};
function resCook(){
 const{list}=cook();
 return list.length?`<ul class="list recs">${list.map(x=>recRow(x.r,x.miss.length?lack(x.miss):'<em>Lo tienes todo</em>',`<span class="ring" style="--v:${Math.round(100*x.got/x.need.length)}" role="img" aria-label="Tienes ${x.got} de ${x.need.length}">${x.miss.length?`${x.got}/${x.need.length}`:I.check}</span>`)).join('')}</ul>`:empty('🍳','¿Qué tienes a mano?','Escribe arriba algún ingrediente.');
}
function vCook(){
 const{have}=cook(),n=have.filter(id=>!ui.off[id]).length;
 return{t:'¿Qué cocino?',h:`<input type="text" id="extra" autocomplete="off" placeholder="También tengo: pasta, atún…" value="${esc(ui.extra)}" aria-label="Otros ingredientes, separados por comas">
 ${have.length?`<details class="more" id="hv"${ui.ho?' open':''}><summary>Con ${plural(n,'producto','productos')} de casa${I.down}</summary><div class="chips">${have.map(id=>`<button class="${ui.off[id]?'':'on'}" aria-pressed="${!ui.off[id]}" data-act="hv" data-id="${esc(id)}">${emoOf(F[id])} ${esc(F[id].n.replace(/\s*\(.*/,''))}</button>`).join('')}</div></details>`:''}<div id="res">${resCook()}</div>`};
}
const VIEW={compra:vShop,casa:vHome,anadir:vAdd,menus:vMenus,menu:vMenu,recetas:vRecipes,receta:vRecipe,'que-cocino':vCook};
const RES={anadir:resAdd,recetas:resRec,'que-cocino':resCook};

/* ---------- hoja inferior: ficha de un producto, opciones y producto nuevo ---------- */
let sh=null;
const sw=(a,id,on,t)=>`<button class="opt" role="switch" aria-checked="${on}" data-act="${a}" data-id="${esc(id)}">${t}<i class="tog"></i></button>`;
const opt=(a,id,t,cl='')=>`<button class="opt ${cl}" data-act="${a}" data-id="${esc(id)}">${t}</button>`;
function shFood(id){
 const f=F[id],c=C(),e=c.l[id],t=c.t[id],fj=c.f.includes(id),rs=e?(e.r||[]).filter(x=>R[x]):[];
 return `<div class="fh"><span class="em" aria-hidden="true">${emoOf(f)}</span><h2>${esc(f.n)}</h2><p>${esc(f.u)} · ${eur(f.p)}</p>${t&&!fj?`<p>${ago(t.d)}</p>`:''}</div>
 ${e?`<div class="step"><button data-act="qm" data-id="${esc(id)}" aria-label="Menos"${(e.q||1)<=1?' disabled':''}>−</button><b aria-live="polite">${e.q||1}</b><button data-act="qp" data-id="${esc(id)}" aria-label="Más">+</button></div>`
  :`<button class="btn wide" data-act="${fj?'fijolist':t?'restock':'add'}" data-id="${esc(id)}">${t||fj?'Volver a comprar':'Añadir a la lista'}</button>`}
 ${rs.length?`<div class="opts">${rs.map(x=>`<a class="opt" href="#receta-${x}"><i class="dot" style="--rc:${R[x].c}"></i><span>${esc(R[x].t)}</span>${I.go}</a>`).join('')}</div>`:''}
 <div class="opts">${sw('fav',id,isFav(id),'Favorito')}${sw('fijo',id,fj,'Siempre en casa')}</div>
 ${e||(t&&!fj)||S.x.some(x=>x.id===id)?`<div class="opts">${e?opt('unlist',id,'Quitar de la lista','red'):''}${t&&!fj?opt('eat',id,'Se ha acabado','red'):''}${S.x.some(x=>x.id===id)?opt('delx',id,'Eliminar producto','red'):''}</div>`:''}`;
}
function shMore(){
 const c=C(),ids=Object.keys(c.l).filter(id=>F[id]),rs=[...new Set(ids.flatMap(id=>c.l[id].r||[]))].filter(x=>R[x]),shop=route().v==='compra'&&ids.length;
 return `<h2>${shop?esc(cityN()):'Opciones'}</h2>${shop&&rs.length?`<h3>Mostrar</h3><div class="opts">${[['','Toda la lista',''],...rs.map(x=>[x,R[x].t,R[x].c])].map(([k,n,col])=>`<button class="opt" data-act="rf" data-id="${k}" aria-pressed="${ui.rf===k}">${col?`<i class="dot" style="--rc:${col}"></i>`:''}<span>${esc(n)}</span>${ui.rf===k?I.check:''}</button>`).join('')}</div>`:''}
 ${shop?`<div class="opts">${opt('buyall','','Lo compré todo')}${opt('clear','','Vaciar la lista','red')}</div>`:''}<div class="opts"><button class="opt" data-k="set"><span>Ajustes</span>${I.go}</button></div>`;
}
const shNew=n=>`<h2>Producto nuevo</h2><form id="newf"><input type="text" id="nn" autocomplete="off" placeholder="Nombre" required value="${esc(n)}" aria-label="Nombre"><select id="ns" aria-label="Categoría">${SEC.map(s=>`<option value="${s.k}"${s.k===(route().id||'otros')?' selected':''}>${s.n}</option>`).join('')}</select><input type="text" id="np" inputmode="decimal" autocomplete="off" placeholder="Precio aproximado (opcional)" aria-label="Precio en euros"><button class="btn wide" type="submit">Añadir a la lista</button></form>`;
function drawSheet(soft){
 if(!sh)return;if(soft&&sh.t==='new')return;if(sh.t==='food'&&!F[sh.id])return $('sheet').close();
 $('shb').innerHTML=sh.t==='food'?shFood(sh.id):sh.t==='more'?shMore():shNew(sh.n);
}
function openSheet(o){sh=o;drawSheet();const d=$('sheet');if(!d.open)d.showModal();d.scrollTop=0}
$('sheet').addEventListener('close',()=>{sh=null;$('shb').innerHTML=''});
for(const d of [$('sheet'),$('dSet')])d.addEventListener('click',e=>{if(e.target===d)d.close()});

/* ---------- eventos ---------- */
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
function leave(row,cl){if(!row||calm())return 0;row.style.height=row.offsetHeight+'px';row.classList.add(cl);void row.offsetWidth;row.classList.add('out');return cl==='done'?520:260}
document.addEventListener('click',e=>{
 const lk=e.target.closest('#sheet a');if(lk)$('sheet').close();
 const b=e.target.closest('[data-act]');if(!b||!pub)return;
 doAct(b.dataset.act,b.dataset.id,b);
});
function doAct(a,id,b){
 const c=C(),d=$('sheet');
 if(a==='undo'){if(undo){commit(undo);undo=null;render();$('toast').innerHTML=''}return}
 if(a==='tg'){ui.col[id]=b.getAttribute('aria-expanded')!=='true';return render()}
 if(a==='city'){if(id!==ui.city){ui.city=id;ui.rf='';ui.off={};render()}return}
 if(a==='rf'){ui.rf=id;d.close();render();return scrollTo(0,0)}
 if(a==='rk'){ui.rk=id;return render()}
 if(a==='hv'){ui.off[id]=!ui.off[id];return render()}
 if(a==='open')return openSheet({t:'food',id});
 if(a==='more')return openSheet({t:'more'});
 if(a==='new')return openSheet({t:'new',n:ui.q.trim()});
 const f=F[id],row=b&&b.closest('.row');
 if(a==='buyall'){d.close();return act('Todo comprado',()=>{for(const k of Object.keys(c.l)){c.t[k]={d:today()};delete c.l[k]}})}
 if(a==='clear'){d.close();return act('Lista vaciada',()=>{c.l={}})}
 if(a==='addmenu')return act(`${MENUS[+id].n}, en la lista de ${cityN()}`,()=>{for(const x of MENUS[+id].m)addRecipe(x)});
 if(a==='addrec')return act(`Añadido a la lista de ${cityN()}`,()=>addRecipe(id));
 if(!f)return;const n=f.n.replace(/\s*\(.*/,'');
 if(a==='fav')return act('',()=>{S.fav=isFav(id)?S.fav.filter(x=>x!==id):[...S.fav,id]},{quiet:1});
 if(a==='fijo')return act('',()=>{if(c.f.includes(id))c.f=c.f.filter(x=>x!==id);else{c.f.push(id);delete c.t[id]}},{quiet:1});
 if(a==='qp'&&c.l[id])return act('',()=>{c.l[id].q=(c.l[id].q||1)+1},{quiet:1});
 if(a==='qm'&&c.l[id]&&c.l[id].q>1)return act('',()=>{c.l[id].q--},{quiet:1});
 if(a==='buy'){if(!c.l[id])return;return act(`${n}, en casa`,()=>{delete c.l[id];c.t[id]={d:today()}},{wait:leave(row,'done')})}
 if(a==='add'&&c.l[id])a='unlist';
 if(a==='add')return act(`${n}, en la lista`,()=>addList(id));
 if(a==='fijolist'){if(!c.l[id])act(`${n}, en la lista`,()=>{c.l[id]={q:1}});return}
 const w=b&&b.classList.contains('row')?leave(b,'gone'):0;if(!w)d.close();
 if(a==='unlist')return act(`${n}, fuera de la lista`,()=>{delete c.l[id]},{wait:w});
 if(a==='unfijo')return act(`${n}, fuera de Siempre en casa`,()=>{c.f=c.f.filter(x=>x!==id)},{wait:w});
 if(a==='eat')return act(`${n}, gastado`,()=>{delete c.t[id]},{wait:w});
 if(a==='restock')return act(`${n}, en la lista`,()=>addList(id));
 if(a==='delx')return act('Producto eliminado',()=>{S.x=S.x.filter(x=>x.id!==id);S.fav=S.fav.filter(x=>x!==id);for(const k in S.c){delete S.c[k].l[id];delete S.c[k].t[id];S.c[k].f=S.c[k].f.filter(x=>x!==id)}});
}
/* Deslizar una fila a la izquierda: quitar de la lista o marcar como gastado */
let sp=null;
document.addEventListener('touchstart',e=>{const r=e.target.closest('.row[data-sw]');sp=r&&e.touches.length===1&&!r.classList.contains('out')?{r,i:r.firstElementChild,x:e.touches[0].clientX,y:e.touches[0].clientY,d:0,on:false}:null},{passive:true});
document.addEventListener('touchmove',e=>{if(!sp)return;const x=e.touches[0].clientX-sp.x,y=e.touches[0].clientY-sp.y;
 if(!sp.on){if(Math.abs(y)>10||x>10){sp=null;return}if(x>-10)return;sp.on=true;sp.r.classList.add('sw')}
 sp.d=Math.min(0,x);sp.i.style.transform=`translateX(${sp.d}px)`;sp.r.classList.toggle('arm',sp.d<-96)},{passive:true});
const swEnd=ok=>{if(!sp)return;const{r,i,d,on}=sp;sp=null;if(!on)return;
 if(ok&&d<-96){i.style.transition='transform .2s';i.style.transform='translateX(-100%)';doAct(r.dataset.sw,r.dataset.id,r)}
 else{i.style.transition='transform .2s';i.style.transform='';setTimeout(()=>{r.classList.remove('sw','arm');i.style.transition=''},200)}};
document.addEventListener('touchend',()=>swEnd(true));document.addEventListener('touchcancel',()=>swEnd(false));
document.addEventListener('input',e=>{const t=e.target;if(t.id==='q'||t.id==='rq'||t.id==='extra'){ui[t.id]=t.value;const r=route();if($('res'))$('res').innerHTML=RES[r.v](r)}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&/^(q|rq|extra)$/.test(e.target.id))e.target.blur()});
document.addEventListener('change',e=>{const t=e.target,v=t.value;
 if(t.id==='addfijo'&&v){t.blur();const c=C();act(`${F[v].n}, siempre en casa`,()=>{if(!c.f.includes(v))c.f.push(v);delete c.t[v]})}
});
document.addEventListener('toggle',e=>{if(e.target.id==='hv')ui.ho=e.target.open},true);
document.addEventListener('submit',e=>{
 if(e.target.id!=='newf')return;e.preventDefault();
 const n=$('nn').value.trim(),s=$('ns').value,p=parseFloat($('np').value.replace(',','.'))||0;if(!n)return;
 const id='x-'+Date.now().toString(36);ui.q='';$('sheet').close();if($('q'))$('q').value='';
 act(`${n}, en la lista`,()=>{S.x.push({id,n,s,p:Math.max(0,Math.round(p*100)/100),u:'Producto propio'});rebuildF();addList(id)});
});
if('scrollRestoration' in history)history.scrollRestoration='manual';
addEventListener('hashchange',()=>{
 if(!pub)return;const old=shown,oldUp=upOf(old);pos[old]=scrollY;$('sheet').close();
 const h=route().h;
 if((h.startsWith('receta-')||h==='anadir')&&old&&old!==h&&!old.startsWith('receta-')&&!old.startsWith('anadir'))from[h]=old;
 render();scrollTo(0,oldUp===h?pos[h]||0:0);
});
const upOf=h=>h.startsWith('receta-')||h==='anadir'?from[h]||(h==='anadir'?'compra':'recetas'):h.startsWith('menu-')?'menus':h.startsWith('anadir/')?'anadir':h==='que-cocino'?'casa':'';
/* ---------- pantalla de carga de iOS y arranque ---------- */
function splash(){
 if(standalone||!/iP(hone|ad)/.test(navigator.userAgent))return;
 try{const r=devicePixelRatio,W=screen.width*r,H=screen.height*r,c=document.createElement('canvas'),x=c.getContext('2d'),im=new Image();c.width=W;c.height=H;
  im.onload=()=>{x.fillStyle=matchMedia('(prefers-color-scheme:dark)').matches?'#000':'#fff';x.fillRect(0,0,W,H);const s=W*.3,l=(W-s)/2,t=H*.38;x.save();x.beginPath();x.roundRect(l,t,s,s,s*.225);x.clip();x.drawImage(im,l,t,s,s);x.restore();const k=document.createElement('link');k.rel='apple-touch-startup-image';k.href=c.toDataURL('image/png');document.head.append(k)};
  im.src='icons/icon-512.png'}catch(e){}
}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='visible')return;if(syncOn()&&(!net.es||Date.now()-net.last>35000))connect();else{flush();collect()}refresh();if(pub)softRender()});
addEventListener('online',()=>{connect();refresh(true)});addEventListener('offline',()=>{net.ok=false;showSync()});
(async()=>{
 try{await unlock()}catch(e){}
 render();showSync();refresh(true);splash();
 if('serviceWorker' in navigator){const had=!!navigator.serviceWorker.controller;let done=false;
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&!done&&!w.paste&&!/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement?.tagName||'')){done=true;location.reload()}});
  navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(()=>{})}
})();

})();
