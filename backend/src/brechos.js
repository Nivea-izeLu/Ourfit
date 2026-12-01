const UA = () => process.env.OSM_USER_AGENT || 'Ourfit-TCC/2.0 (academic wardrobe project)';
const headers = () => ({'User-Agent':UA(),Accept:'application/json'});
const rad = Math.PI/180;
export const distanciaKm=(a,b)=>6371*2*Math.asin(Math.sqrt(Math.min(1,Math.sin((b.latitude-a.latitude)*rad/2)**2+Math.cos(a.latitude*rad)*Math.cos(b.latitude*rad)*Math.sin((b.longitude-a.longitude)*rad/2)**2)));
const valid=p=>Number.isFinite(p.latitude)&&Number.isFinite(p.longitude)&&Math.abs(p.latitude)<=90&&Math.abs(p.longitude)<=180;
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const isThrift=(name,key,val)=> (key==='shop'&&val==='second_hand') || /\b(brecho|thrift|second hand|roupas usadas|bazar beneficente)\b/.test(norm(name));
function record(center,id,nome,end,latitude,longitude) {
 const p={id,nome:nome||'Brechó sem nome cadastrado',end:end||'Endereço não informado no mapa',latitude,longitude};
 if(!valid(p))return null;
 p.distancia=distanciaKm(center,p);
 return p.distancia<=10? p:null;
}
export function fromPhoton(data,center){
 if(!Array.isArray(data.features)) throw new Error('Photon: resposta inválida');
 return data.features.flatMap(f=>{
  const p=f.properties||{}; const c=f.geometry?.coordinates;
  if(!Array.isArray(c)||!isThrift(p.name,p.osm_key,p.osm_value))return [];
  const item=record(center,`${p.osm_type||'N'}${p.osm_id||c.join(',')}`,p.name,[p.street,p.housenumber,p.district||p.locality,p.city].filter(Boolean).join(', '),Number(c[1]),Number(c[0]));return item?[item]:[];
 });
}
export function fromOverpass(data,center){
 if(data.remark||!Array.isArray(data.elements))throw new Error('Overpass: resposta incompleta');
 return data.elements.flatMap(p=>{const t=p.tags||{};
  const item=record(center,`${p.type}/${p.id}`,t.name,[t['addr:street'],t['addr:housenumber'],t['addr:suburb'],t['addr:city']].filter(Boolean).join(', '),Number(p.lat??p.center?.lat),Number(p.lon??p.center?.lon));return item?[item]:[];
 });
}
function unique(items){const seen=new Set();return items.sort((a,b)=>a.distancia-b.distancia).filter(p=>{const k=norm(p.nome)+'|'+p.latitude.toFixed(4)+'|'+p.longitude.toFixed(4);if(seen.has(k))return false;seen.add(k);return true;}).slice(0,40);}
async function json(fetcher,url,options={},ms=6500){
 const response=await fetcher(url,{headers:headers(),signal:AbortSignal.timeout(ms),...options});
 if(!response.ok)throw new Error(`HTTP ${response.status}`);
 return response.json();
}
export async function pesquisarLocais(center,fetcher=fetch){
 const lat=center.latitude,lon=center.longitude,dy=10/111,dx=dy/Math.max(.1,Math.cos(lat*rad));
 const bbox=[lon-dx,lat-dy,lon+dx,lat+dy].join(',');
 let photonOk=false;
 // Busca nominal, limitada e apenas após ação explícita do usuário.
 try {
  const p=await json(fetcher,'https://photon.komoot.io/api/?'+new URLSearchParams({q:'brechó',lat:String(lat),lon:String(lon),bbox,limit:'30'}));
  const items=fromPhoton(p,center);photonOk=true;
  if(items.length) return {locais:unique(items),fonte:'Photon / OpenStreetMap',parcial:false};
 } catch(e){console.warn('[Brechós] Photon:',e.message);}
 // A consulta por tags cobre lojas cujo nome não contém a palavra brechó.
 const around=`around:10000,${lat},${lon}`;
 const query=`[out:json][timeout:12];(nwr["shop"="second_hand"](${around});nwr["shop"="clothes"]["second_hand"~"^(yes|only)$"](${around});nwr["shop"~"^(clothes|charity)$"]["name"~"brech[oó]|thrift|roupas usadas",i](${around}););out center;`;
 try{
  const endpoint=process.env.OVERPASS_URL||'https://overpass.private.coffee/api/interpreter';
  const data=await json(fetcher,endpoint,{method:'POST',headers:{...headers(),'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({data:query})},15000);
  return {locais:unique(fromOverpass(data,center)),fonte:'OpenStreetMap / Overpass',parcial:false};
 }catch(e){console.warn('[Brechós] Overpass:',e.message);return {locais:[],fonte:photonOk?'Photon / OpenStreetMap':'OpenStreetMap',parcial:true};}
}
const cepCache=new Map(),pending=new Map(),geoCache=new Map();let geoQueue=Promise.resolve(),lastGeo=0;
async function geocode(q,fetcher){
 const existing=geoCache.get(q);if(existing&&Date.now()-existing.time<86400000)return existing.data;
 const task=geoQueue.then(async()=>{
  await new Promise(r=>setTimeout(r,Math.max(0,1100-(Date.now()-lastGeo))));lastGeo=Date.now();
  const data=await json(fetcher,'https://nominatim.openstreetmap.org/search?'+new URLSearchParams({format:'jsonv2',countrycodes:'br',limit:'1',q}),{},6000);
  if(!Array.isArray(data))throw new Error('Nominatim: resposta inválida');
  if(data.length){if(geoCache.size>=100)geoCache.delete(geoCache.keys().next().value);geoCache.set(q,{time:Date.now(),data});}return data;
 });geoQueue=task.catch(()=>{});return task;
}
export async function buscarCep(cep,fetcher=fetch){
 const endereco=await json(fetcher,`https://viacep.com.br/ws/${cep}/json/`,{},5000);
 if(endereco.erro===true||endereco.erro==='true')return null;
 const localidade=[endereco.logradouro,endereco.bairro,endereco.localidade,endereco.uf].filter(Boolean).join(', ');
 let aproximado=!endereco.logradouro;
 let geo=await geocode([endereco.logradouro,endereco.bairro,endereco.localidade,endereco.uf,'Brasil'].filter(Boolean).join(', '),fetcher);
 if(!geo.length&&endereco.logradouro){aproximado=true;geo=await geocode([endereco.bairro,endereco.localidade,endereco.uf,'Brasil'].filter(Boolean).join(', '),fetcher);}
 if(!geo.length)return null;
 const center={latitude:Number(geo[0].lat),longitude:Number(geo[0].lon)};if(!valid(center))return null;
 return {localidade,center,aproximado,...await pesquisarLocais(center,fetcher)};
}
export function instalarBrechos(app){app.get('/api/brechos',async(req,res)=>{
 const raw=String(req.query.cep||'').trim();if(!/^\d{5}-?\d{3}$/.test(raw))return res.status(400).json({error:'Informe um CEP de 8 dígitos.'});const cep=raw.replace('-','');
 try{
  const old=cepCache.get(cep);if(old&&Date.now()-old.time<3600000)return res.json(old.value);
  if(!pending.has(cep)){if(pending.size>=3)return res.status(429).json({error:'Busca ocupada. Tente novamente em instantes.'});pending.set(cep,buscarCep(cep).finally(()=>pending.delete(cep)));}
  const value=await pending.get(cep);if(!value)return res.status(404).json({error:'CEP não encontrado no mapa.'});
  if(!value.parcial){if(cepCache.size>=100)cepCache.delete(cepCache.keys().next().value);cepCache.set(cep,{time:Date.now(),value});} // nunca guardar falhas como resultados vazios
  return res.json(value);
 }catch(e){console.warn('[Brechós] CEP:',e.message);return res.status(502).json({error:'Não foi possível localizar o CEP. Tente novamente em instantes.'});}
});}
