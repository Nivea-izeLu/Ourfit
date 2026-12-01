import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription, firstValueFrom } from 'rxjs';
import { DataService, Item } from '../services/data';
import { AuthService } from '../services/auth.service';
import { NovidadesService } from '../services/novidades.service';
import { addIcons } from 'ionicons';
import { arrowBackOutline, sparklesOutline, downloadOutline } from 'ionicons/icons';
@Component({selector:'app-gerar-look',templateUrl:'./gerar-look.page.html',styleUrls:['./gerar-look.page.scss'],standalone:false})
export class GerarLookPage implements OnInit,OnDestroy {
  pecas:Item[]=[]; escolhidas:Item[]=[]; ocasiao='Dia a dia'; titulo=''; descricao=''; imagem=''; erro=''; avisoImagem=''; carregando=true; gerando=false;
  private authSub?:Subscription; private itemsSub?:Subscription; private uid:string|null=null; private versao=0;
  constructor(private data:DataService,private auth:AuthService,private api:NovidadesService,private cdr:ChangeDetectorRef) { addIcons({arrowBackOutline,sparklesOutline,downloadOutline}); }
  ngOnInit(){this.authSub=this.auth.usuario$.subscribe(u=>{const uid=u?.uid||null;if(uid===this.uid && this.itemsSub)return;this.uid=uid;this.versao++;this.itemsSub?.unsubscribe();this.pecas=[];this.limpar();this.gerando=false;this.carregando=!!uid;this.erro='';if(uid)this.itemsSub=this.data.getItems().subscribe({next:items=>{if(this.uid!==uid)return;this.pecas=items.filter(p=>!!p.id&&!!p.imageUrl);this.carregando=false; if(this.escolhidas.some(p=>!this.pecas.some(x=>x.id===p.id&&x.imageUrl===p.imageUrl))){this.versao++;this.limpar();this.gerando=false;}this.cdr.markForCheck();},error:()=>{this.carregando=false;this.erro='Não foi possível carregar as peças.';this.cdr.markForCheck();}});this.cdr.markForCheck();});}
  ngOnDestroy(){this.versao++;this.authSub?.unsubscribe();this.itemsSub?.unsubscribe();}
  limpar(){this.escolhidas=[];this.imagem='';this.titulo='';this.descricao='';this.avisoImagem='';}
  async gerar(){
    if(this.gerando||this.pecas.length<2||!this.uid)return;
    const v=++this.versao;const pool=this.pecas.slice(0,80);this.limpar();this.erro='';this.gerando=true;this.cdr.markForCheck();
    try{
      const look=await firstValueFrom(this.api.gerarLook(pool,this.ocasiao.trim()||'Dia a dia'));
      if(v!==this.versao)return;
      this.escolhidas=look.ids.map(id=>pool.find(p=>p.id===id)).filter((p):p is Item=>!!p&&this.pecas.some(x=>x.id===p.id&&x.imageUrl===p.imageUrl));
      if(this.escolhidas.length<2)throw new Error('Não há peças suficientes disponíveis para este look.');
      this.titulo=look.titulo;this.descricao=look.descricao;this.cdr.markForCheck();
      try{const imagem=await this.montarImagem(this.escolhidas);if(v===this.versao)this.imagem=imagem;}catch{if(v===this.versao)this.avisoImagem='A combinação está disponível abaixo, mas uma foto não permitiu exportar o PNG.';}
    }catch(e:unknown){if(v===this.versao){this.limpar();const err=e as {error?:{error?:string};message?:string};this.erro=err.error?.error||'Não foi possível gerar o look. Tente novamente.';}}
    finally{if(v===this.versao){this.gerando=false;this.cdr.markForCheck();}}
  }
  private carregarFoto(url:string):Promise<HTMLImageElement>{return new Promise((resolve,reject)=>{const img=new Image();img.crossOrigin='anonymous';const timer=setTimeout(()=>reject(new Error('Tempo de carregamento excedido')),12000);img.onload=()=>{clearTimeout(timer);resolve(img);};img.onerror=()=>{clearTimeout(timer);reject(new Error('Foto indisponível'));};img.src=url;});}
  private async montarImagem(pecas:Item[]):Promise<string>{
    const fotos=await Promise.all(pecas.map(p=>this.carregarFoto(p.imageUrl!)));
    const canvas=document.createElement('canvas'); const w=1000; const cols=2;const rows=Math.ceil(fotos.length/cols);const h=150+rows*465;canvas.width=w;canvas.height=h;
    const ctx=canvas.getContext('2d');if(!ctx)throw new Error('Canvas indisponível');ctx.fillStyle='#f4effb';ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#39265c';ctx.font='bold 38px sans-serif';ctx.fillText('OURFIT  /  MEU LOOK',40,64);ctx.font='23px sans-serif';ctx.fillText('Combinação do meu guarda-roupa',40,108);
    fotos.forEach((img,i)=>{const x=40+(i%cols)*470,y=140+Math.floor(i/cols)*465;ctx.fillStyle='#fff';ctx.fillRect(x,y,450,445);const s=Math.min(420/img.naturalWidth,380/img.naturalHeight);const iw=img.naturalWidth*s,ih=img.naturalHeight*s;ctx.drawImage(img,x+(450-iw)/2,y+12+(380-ih)/2,iw,ih);ctx.fillStyle='#39265c';ctx.font='bold 21px sans-serif';ctx.fillText(pecas[i].name.slice(0,36),x+15,y+421,420);});
    return canvas.toDataURL('image/png');
  }
  baixar(){if(!this.imagem)return;const a=document.createElement('a');a.href=this.imagem;a.download='ourfit-look.png';a.click();}
}
