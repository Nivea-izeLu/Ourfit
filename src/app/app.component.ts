import { pedidoLook, MensagemChat, RespostaChat, temFotos, baixarMontagem } from './services/look-chat';
import { Component, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { finalize, timeout } from 'rxjs';
import { TemaService } from './services/tema.service';
import { ChatOverlayService } from './services/chat-overlay.service';
import { environment } from '../environments/environment';
import { addIcons } from 'ionicons';
import { sparklesOutline, closeOutline, sendOutline } from 'ionicons/icons';

@Component({selector:'app-root',templateUrl:'app.component.html',styleUrls:['app.component.scss'],standalone:false})
export class AppComponent {
  mensagens: MensagemChat[] = [{role:'assistant',content:'Oi! Posso ajudar a pensar em combinações de roupas e ocasiões. Vamos conversar sobre roupas, combinações e estilo!'}];
  texto=''; carregando=false; erro='';
  constructor(private tema:TemaService, public chat:ChatOverlayService, public router:Router, private http:HttpClient, private cdr:ChangeDetectorRef){ addIcons({sparklesOutline,closeOutline,sendOutline}); }
  get mostrarBolha() {return ['/tabs/home', '/tabs/tab1', '/tabs/tab2', '/tabs/tab3', '/tabs/tab4', '/tabs/tab5'].includes(this.router.url.split('?')[0].split('#')[0]);}
  get mostrarChat() { return this.mostrarBolha && this.chat.aberto; }
  limparFormatacao(texto: string) {
    return texto
      .replace(/^\s{0,3}#{1,6}\s+/gm, '')
      .replace(/\*\*(.*?)\*\*/gs, '$1')
      .replace(/__(.*?)__/gs, '$1')
      .replace(/^\s*[-*]\s+/gm, '• ')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }
  abrirReferencia(p:{foto?:string;nome:string;busca?:string}){if(!p.foto)return;this.chat.fechar();void this.router.navigate(['/tabs/tab4'],{queryParams:{foto:p.foto,busca:p.busca||p.nome,retornoChat:"overlay",origem:this.router.url}});}
  temFotos = temFotos;
  async baixarLook(m:MensagemChat){if(m.baixando)return;m.baixando=true;m.avisoDownload='';this.cdr.markForCheck();try{await baixarMontagem(m);}catch{m.avisoDownload='O servidor de imagens não permitiu exportar o PNG. As referências continuam visíveis.';}finally{m.baixando=false;this.cdr.markForCheck();}}
  enviar(){
    const msg=this.texto.trim(); if(!msg || this.carregando) return;
    this.mensagens.push({role:'user',content:msg}); this.texto=''; this.erro=''; this.carregando=true;
    this.http.post<RespostaChat>(`${environment.apiUrl}/chat`,{visual:pedidoLook(msg),messages:this.mensagens.slice(-20).map(({role,content})=>({role,content}))}).pipe(timeout({first:110000}),finalize(()=>{this.carregando=false;this.cdr.markForCheck();})).subscribe({
      next:r=>this.mensagens.push({role:'assistant',content:this.limparFormatacao(r.reply||'Não recebi resposta.'), pecas:r.pecas, avisoFotos:r.avisoFotos, automatico:r.automatico}),
      error:e=>this.erro=e.name==='TimeoutError'?'O assistente demorou muito para responder. Tente novamente.':(e.error?.error || 'Falha ao conectar com o assistente. Verifique o backend.')
    });
  }
}
