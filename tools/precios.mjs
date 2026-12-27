// Uso: node precios.mjs <pagina.html> <salida.html>
// Consulta en Mercadona (almacén mad1, Madrid) el precio de cada alimento de la página que tenga ID de Mercadona (campo "m")
// y escribe una copia de la página con precios, peso aproximado y fecha al día. Los alimentos sin "m" no se tocan.
// Imprime un resumen en JSON. "avisar": subidas de al menos un 15 % y 0,20 €, comparadas por kilo si el peso es aproximado.
import {readFileSync,writeFileSync} from 'node:fs';
const [,,html,out]=process.argv,ALM='mad1',PCT=.15,EUR=.2;
const page=readFileSync(html,'utf8'),i=page.indexOf('const FOODS=['),j=page.indexOf('const SEC=',i);
if(i<0||j<0)throw new Error('No encuentro FOODS');
const a=i+'const FOODS='.length,z=page.lastIndexOf(']',j)+1,foods=JSON.parse(page.slice(a,z));
const espera=ms=>new Promise(r=>setTimeout(r,ms)),num=s=>parseFloat(s.replace(',','.')),r2=n=>Math.round(n*100)/100;
const PESO=/(\d+(?:,\d+)?) (kg|g)\b/;
const kilos=u=>{const m=PESO.exec(u);return m?num(m[1])*(m[2]==='g'?.001:1):null};
const conPeso=(u,kg)=>u.replace(PESO,(_,n,ud)=>ud==='g'&&kg<1?Math.round(kg*1000)+' g':String(r2(kg)).replace('.',',')+' kg');
async function pide(id){
  for(let n=0;;n++){
    try{
      const r=await fetch(`https://tienda.mercadona.es/api/products/${id}/?lang=es&wh=${ALM}`,{signal:AbortSignal.timeout(20000)});
      if(r.status===404||r.status===410)return null;
      if(!r.ok)throw new Error('HTTP '+r.status);
      return await r.json();
    }catch(e){if(n===3)throw new Error(`Mercadona no responde (${id}): ${e.message}`);await espera(2000*(n+1))}
  }
}
const res={consultados:0,cambios:[],avisar:[],retirados:[],formato:[],sinId:foods.filter(f=>!f.m).map(f=>f.n)};
for(const f of foods){
  if(!f.m)continue;
  const d=await pide(f.m);await espera(100);
  if(!d||!d.published){res.retirados.push(f.n);continue}
  const x=d.price_instructions,p=Number(x.unit_price),kg=x.size_format==='kg'?x.unit_size:null,antes=kilos(f.u),aprox=x.approx_size&&kg&&antes;
  if(!(p>0))throw new Error('Precio raro en '+f.n);
  res.consultados++;
  // Envase fijo con otro tamaño: no es el mismo precio, hay que revisarlo a mano.
  if(!aprox&&kg&&antes&&!/~/.test(f.u)&&Math.abs(kg-antes)>.006){res.formato.push({n:f.n,u:f.u,ahora:kg+' kg',p});continue}
  const sube=aprox?(p/kg)/(f.p/antes)-1:p/f.p-1,extra=aprox?p-f.p*kg/antes:p-f.p,u=aprox?conPeso(f.u,kg):f.u;
  if(p!==f.p||u!==f.u){
    const c={n:f.n,antes:f.p,ahora:p,pct:Math.round(sube*100),...(u!==f.u?{u}:{})};res.cambios.push(c);
    if(sube>=PCT&&extra>=EUR-1e-9)res.avisar.push(c);
    f.p=p;f.u=u;
  }
}
if(!res.consultados)throw new Error('Ningún alimento tiene ID de Mercadona');
const hoy=new Intl.DateTimeFormat('es-ES',{timeZone:'Europe/Madrid',day:'2-digit',month:'2-digit',year:'numeric'}).format(new Date());
const nota=/(Precios de la tienda[^<]*? a )\d{1,2}\/\d{1,2}\/\d{4}/;
let nueva=page.slice(0,a)+JSON.stringify(foods)+page.slice(z);
if(!nota.test(nueva))throw new Error('No encuentro la fecha de los precios');
nueva=nueva.replace(nota,(_,t)=>t+hoy);
writeFileSync(out,nueva);console.log(JSON.stringify(res,null,1));
