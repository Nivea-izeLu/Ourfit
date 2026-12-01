export interface PecaLook { nome:string; busca?:string; foto?:string; link?:string; autor?:string; }
export interface RespostaChat { reply:string; pecas?:PecaLook[]; avisoFotos?:string; automatico?:boolean; }
export interface MensagemChat {role:'user'|'assistant'; content:string; pecas?:PecaLook[]; avisoFotos?:string; automatico?:boolean; baixando?:boolean; avisoDownload?:string;}
export function pedidoLook(texto:string):boolean {
  const s=texto.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  return /\b(look|looks|outfit|outfits|roupas?|combinacao|combinacoes)\b/.test(s) && /mont|cri|ger|suger|sugir|recomend|mostr|imagem|foto|visual|fac[ae]|faz|quero|ideia|pode|preciso|ajud/.test(s);
}
export function temFotos(m:MensagemChat):boolean {return !!m.pecas?.some(p=>!!p.foto);}
function carregarImagem(url:string):Promise<HTMLImageElement>{
  return new Promise((resolve,reject)=>{
    const img=new Image();img.crossOrigin='anonymous';
    const timer=setTimeout(()=>reject(new Error('Tempo limite da imagem')),8000);
    img.onload=()=>{clearTimeout(timer);resolve(img);};img.onerror=()=>{clearTimeout(timer);reject(new Error('Imagem indisponível'));};img.src=url;
  });
}
export async function baixarMontagem(m:MensagemChat):Promise<void>{
  const pecas=(m.pecas||[]).filter(p=>p.foto);
  if(!pecas.length)throw new Error('Nenhuma foto disponível');
  const images=await Promise.all(pecas.map(p=>carregarImagem(p.foto!)));
  const c=document.createElement('canvas');c.width=1000;c.height=145+Math.ceil(pecas.length/2)*365;
  const x=c.getContext('2d');if(!x)throw new Error('Canvas indisponível');
  x.fillStyle='#f5effb';x.fillRect(0,0,c.width,c.height);x.fillStyle='#38205c';x.font='bold 34px sans-serif';x.fillText('OURFIT  /  LOOKBOOK',32,50);x.font='18px sans-serif';x.fillText('Referências de estilo · fotografias do Pexels',32,86);
  pecas.forEach((p,i)=>{
    const left=30+(i%2)*475,top=112+Math.floor(i/2)*365, w=465,h=265;
    const img=images[i];const scale=Math.min(w/img.naturalWidth,h/img.naturalHeight);const iw=img.naturalWidth*scale,ih=img.naturalHeight*scale;
    x.fillStyle='#fff';x.fillRect(left,top,w,345);x.drawImage(img,left+(w-iw)/2,top+(h-ih)/2,iw,ih);
    x.fillStyle='#38205c';x.font='bold 22px sans-serif';x.fillText(p.nome,left+15,top+300,w-30);x.font='15px sans-serif';x.fillText(`Foto: ${p.autor||'Pexels'} / Pexels`,left+15,top+325,w-30);
  });
  const blob=await new Promise<Blob>((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(new Error('PNG indisponível')),'image/png'));
  const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='ourfit-lookbook.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
