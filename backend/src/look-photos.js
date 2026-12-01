// Um único pedido de texto ao Gemini. O Pexels complementa a resposta com fotos reais.
const normalizar = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export function pedidoVisual(texto) {
  const s = normalizar(texto);
  return /\b(look|looks|outfit|outfits|roupas?|combinacao|combinacoes)\b/.test(s) && /mont|cri|ger|suger|sugir|recomend|mostr|imagem|foto|visual|fac[ae]|faz|quero|ideia|pode|preciso|ajud/.test(s);
}
export const instrucaoVisual = `Para este pedido, monte uma combinação imediatamente, sem fazer perguntas adicionais. Use as preferências do histórico da conversa. Pode sugerir peças que a pessoa não possui. Dê uma breve descrição em português. No final, acrescente de 3 a 5 linhas no formato exato FOTO: nome da peça em português | busca específica em inglês para uma fotografia da peça no Pexels. Exemplo: FOTO: Camiseta preta | black plain t shirt clothing. Não use JSON nem blocos de código. As linhas FOTO serão usadas pelo aplicativo, não exibidas ao usuário.`;
const styles = [
  [/gotic|goth|alternativ|emo|punk|rock|metal/, [['Camiseta preta','black graphic t shirt'],['Calça preta','black cargo pants'],['Botas','black leather boots'],['Jaqueta preta','black leather jacket']]],
  [/formal|elegant|social|trabalho|entrevista|casamento/, [['Camisa','white dress shirt'],['Calça de alfaiataria','tailored trousers fashion'],['Sapato social','black dress shoes']]],
  [/praia|verao|calor|tropical/, [['Camiseta leve','white linen shirt'],['Bermuda','beige summer shorts'],['Sandálias','summer sandals fashion']]],
  [/frio|inverno|outono/, [['Suéter','knit sweater'],['Calça jeans','blue denim jeans'],['Casaco','wool coat fashion'],['Botas','leather boots']]],
  [/esport|academia|treino/, [['Camiseta esportiva','sports t shirt'],['Calça esportiva','jogger pants'],['Tênis','running sneakers']]],
  [/street|urbano|oversized|hip hop|trap/, [['Camiseta oversized','oversized t shirt streetwear'],['Calça cargo','cargo pants streetwear'],['Tênis','streetwear sneakers']]],
  [/festa|balada|show/, [['Camisa','black shirt fashion'],['Calça','black trousers fashion'],['Calçado','black shoes fashion']]]
];
const catalog = [
  [/camiseta|t-shirt|t shirt|cropped|regata/, 'Camiseta', 't shirt fashion'], [/\bcamisa\b|blusa/, 'Camisa', 'shirt fashion'], [/calca cargo/, 'Calça cargo', 'cargo pants'], [/jeans|denim/, 'Jeans', 'denim jeans'], [/calca|trousers/, 'Calça', 'trousers fashion'], [/bermuda|shorts?/, 'Shorts', 'shorts fashion'], [/saia/, 'Saia', 'skirt fashion'], [/vestido/, 'Vestido', 'dress fashion'], [/jaqueta|couro/, 'Jaqueta', 'leather jacket fashion'], [/casaco|sobretudo|blazer/, 'Casaco', 'coat fashion'], [/sueter|moletom/, 'Suéter', 'sweater fashion'], [/botas?|coturno/, 'Botas', 'leather boots'], [/tenis|sneaker/, 'Tênis', 'sneakers fashion'], [/sapato|sapatilha|salto/, 'Sapatos', 'shoes fashion'], [/sandalia/, 'Sandálias', 'sandals fashion'], [/bolsa/, 'Bolsa', 'fashion handbag'], [/colar|corrente/, 'Colar', 'necklace jewelry']
];
const defaults = [['Camiseta básica','white basic t shirt'],['Calça jeans','blue denim jeans'],['Tênis','white casual sneakers']];
export function extrairFotos(reply, context) {
  const lines = String(reply || '').split(/\r?\n/);
  const pecas = [];
  const seen = new Set();
  for (const line of lines) {
    const m = line.match(/^\s*(?:[-*]\s*)?\*{0,2}FOTO\s*:\*{0,2}\s*(.+?)\s*\|\s*(.+?)\s*$/i);
    if (!m) continue;
    const nome = m[1].replace(/\*+/g, '').trim().slice(0,80);
    const busca = m[2].replace(/\*+/g, '').trim().slice(0,100);
    if (nome && busca && !seen.has(normalizar(busca))) { seen.add(normalizar(busca)); pecas.push({nome,busca}); }
  }
  const text = lines.filter(l => !/^\s*(?:[-*]\s*)?\*{0,2}FOTO\s*:/i.test(l)).join('\n').trim();
  if (pecas.length >= 2) return {reply:text || 'Aqui está a combinação sugerida.',pecas:pecas.slice(0,5),automatico:false};
  // Caso o modelo ignore o formato, extraímos as peças da resposta, sem outra chamada.
  const n = normalizar(text);
  const extracted = [];
  for(const [re,nome,busca] of catalog){
    if(!re.test(n))continue;
    if(nome==='Calça' && extracted.some(p=>['Calça cargo','Jeans'].includes(p.nome)))continue;
    extracted.push({nome,busca});if(extracted.length===5)break;
  }
  if (extracted.length >= 2) return {reply:text,pecas:extracted,automatico:true};
  const chosen = styles.find(([re])=>re.test(normalizar(context)))?.[1] || defaults;
  return {reply:text ? text+'\n\nReferências visuais sugeridas:' : 'Sugestão automática de combinação (o Gemini não respondeu desta vez).',pecas:chosen.map(([nome,busca])=>({nome,busca})),automatico:true};
}
const photoCache = new Map();
const inflight = new Map();
async function pesquisar(busca, key, fetcher) {
  const cached=photoCache.get(busca); if(cached && Date.now()-cached.time<3600000) return cached.photos;
  if(inflight.has(busca)) return inflight.get(busca);
  const task=(async()=>{
    const params=new URLSearchParams({query:busca,per_page:'8',locale:'en-US'});
    const response=await fetcher('https://api.pexels.com/v1/search?'+params,{headers:{Authorization:key,Accept:'application/json'},signal:AbortSignal.timeout(8000)});
    if(!response.ok) throw new Error('Pexels HTTP '+response.status);
    const data=await response.json();
    if(!Array.isArray(data.photos)) throw new Error('Resposta Pexels inválida');
    const photos=data.photos.filter(p=>typeof p.src?.medium==='string' && typeof p.url==='string' && p.src.medium.startsWith('https://images.pexels.com/') && p.url.startsWith('https://www.pexels.com/'));
    if(photoCache.size>=200) photoCache.delete(photoCache.keys().next().value);
    if(photos.length) photoCache.set(busca,{time:Date.now(),photos});
    return photos;
  })().finally(()=>inflight.delete(busca));
  inflight.set(busca,task); return task;
}
export async function fotosParaLook(look,key,fetcher=fetch) {
  if(!key) return {...look, avisoFotos:'PEXELS_API_KEY não configurada no backend.'};
  const results=await Promise.allSettled(look.pecas.map(p=>pesquisar(p.busca,key,fetcher)));
  const used=new Set();
  const pecas=look.pecas.map((p,i)=>{
    const r=results[i];
    if(r.status==='rejected') {console.warn('[Pexels look]',r.reason?.message);return p;}
    const photo=r.value.find(f=>!used.has(f.id??f.src.medium));
    if(!photo)return p;
    used.add(photo.id??photo.src.medium);
    return {...p,foto:photo.src.medium,link:photo.url,autor:photo.photographer||'Pexels'};
  });
  const count=pecas.filter(p=>p.foto).length;
  return {...look,pecas,...(count<pecas.length?{avisoFotos:count?'Algumas referências não foram encontradas no Pexels.':'Não foi possível carregar as fotos do Pexels. Tente novamente.'}:{})};
}
