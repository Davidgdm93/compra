// Uso: node preparar.mjs <pagina.html> <hogar.jsonl | -> <url de la base de datos> <codigo publico | -> <carpeta data>
// La página es la del artefacto de la lista de la compra: de ahí salen alimentos, recetas, menús y ciudades.
// hogar.jsonl (db_list con as_file) solo en la primera publicación. Después, siempre "-": las listas viven en la base de datos.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {webcrypto as c} from 'node:crypto';
import vm from 'node:vm';
const [,,html,hf,db,pub,out]=process.argv;mkdirSync(out,{recursive:true});
if(pub==='-'){writeFileSync(out+'/datos.json','{"v":1}\n');process.exit()}
const page=readFileSync(html,'utf8'),cut=(a,b)=>{const i=page.indexOf('const '+a+'='),j=page.indexOf(b,i);if(i<0||j<0)throw new Error('No encuentro '+a);return page.slice(i,j)};
const src=cut('FOODS','const SEC=')+cut('CITIES','const KIND=')+cut('RECIPES','/* ---------- estado');
const o=JSON.parse(vm.runInNewContext(src+';JSON.stringify({alimentos:FOODS,ciudades:CITIES,recetas:RECIPES,menus:MENUS})',{},{timeout:2000}));
o.nota=(/<p class="note">(Precios de la tienda[^<]*)/.exec(page)||[])[1]||'';
if(!/^https:\/\/[a-z0-9.-]+\.(firebasedatabase\.app|firebaseio\.com)\/?$|^http:\/\/localhost/.test(db))throw new Error('URL de base de datos rara');o.db=db;
if(hf!=='-'){const e=readFileSync(hf,'utf8').split('\n').filter(l=>l.trim().startsWith('{')).map(l=>JSON.parse(l)).find(r=>r.id==='estado').data;o.estado={c:e.c,fav:e.fav||[],x:e.x||[]}}
const bz=/^const BUZON=(\{"id":"[\w-]+","sal":"[\w-]+"\});$/m.exec(page);if(!bz)throw new Error('No encuentro BUZON: sin él, el widget deja de funcionar');o.buzon=JSON.parse(bz[1]);
o.v=1;o.updated=new Date().toISOString();
const [x,y]=pub.trim().replace('COMPRA-PUBLICO-','').split('.'),b64=u=>Buffer.from(u).toString('base64url'),EC={name:'ECDH',namedCurve:'P-256'};
const P=await c.subtle.importKey('jwk',{kty:'EC',crv:'P-256',x,y},EC,false,[]),e=await c.subtle.generateKey(EC,true,['deriveBits']),epk=new Uint8Array(await c.subtle.exportKey('raw',e.publicKey));
const hk=await c.subtle.importKey('raw',await c.subtle.deriveBits({name:'ECDH',public:P},e.privateKey,256),'HKDF',false,['deriveKey']);
const aes=await c.subtle.deriveKey({name:'HKDF',hash:'SHA-256',salt:epk,info:new TextEncoder().encode('compra-v1')},hk,{name:'AES-GCM',length:256},false,['encrypt']);
const iv=c.getRandomValues(new Uint8Array(12)),ct=new Uint8Array(await c.subtle.encrypt({name:'AES-GCM',iv},aes,new TextEncoder().encode(JSON.stringify(o))));
writeFileSync(out+'/datos.json',JSON.stringify({v:1,epk:b64(epk),iv:b64(iv),ct:b64(ct)})+'\n');
