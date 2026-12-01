import { Router } from '@angular/router';
import { pedidoLook, MensagemChat, RespostaChat, temFotos, baixarMontagem } from '../services/look-chat';
import { Component, ChangeDetectorRef } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { finalize, timeout } from 'rxjs';
import { addIcons } from 'ionicons';
import { sendOutline } from 'ionicons/icons';
import { environment } from '../../environments/environment';

@Component({ selector: 'app-chat', templateUrl: './chat.page.html', styleUrls: ['./chat.page.scss'], standalone: false })
export class ChatPage {
  mensagens: MensagemChat[] = [{ role: 'assistant', content: 'Oi! Sou o assistente de estilo do Ourfit. Estou pronto para ajudar você com combinações de roupas, cores e estilo! ✨' }];
  texto = ''; carregando = false; erro = '';
  constructor(private router:Router, private http: HttpClient, private cdr:ChangeDetectorRef) { addIcons({ sendOutline }); }
  limparFormatacao(texto: string) {
    return texto.replace(/^\s{0,3}#{1,6}\s+/gm, '')
      .replace(/\*\*(.*?)\*\*/gs, '$1')
      .replace(/__(.*?)__/gs, '$1')
      .replace(/^\s*[-*]\s+/gm, '• ').trim();
  }
  abrirReferencia(p:{foto?:string;nome:string;busca?:string}){if(p.foto)void this.router.navigate(['/tabs/tab4'],{queryParams:{foto:p.foto,busca:p.busca||p.nome,retornoChat:"pagina"}});}
  temFotos = temFotos;
  async baixarLook(m:MensagemChat){if(m.baixando)return;m.baixando=true;m.avisoDownload='';this.cdr.markForCheck();try{await baixarMontagem(m);}catch{m.avisoDownload='O servidor de imagens não permitiu exportar o PNG. As referências continuam visíveis.';}finally{m.baixando=false;this.cdr.markForCheck();}}
  enviar() {
    const content = this.texto.trim();
    if (!content || this.carregando) return;
    this.mensagens.push({ role: 'user', content }); this.texto = ''; this.erro = ''; this.carregando = true;
    const messages = this.mensagens.slice(-20);
    this.http.post<RespostaChat>(`${environment.apiUrl}/chat`, {visual:pedidoLook(content),messages:messages.map(({role,content})=>({role,content}))}).pipe(
      timeout({ first: 110000 }),
      finalize(() => { this.carregando = false; this.cdr.markForCheck(); })
    ).subscribe({
      next: r => { this.mensagens.push({ role: 'assistant', content: this.limparFormatacao(r.reply || 'Não recebi uma resposta válida da IA.'), pecas:r.pecas, avisoFotos:r.avisoFotos, automatico:r.automatico }); },
      error: e => {
        this.erro = e.name === 'TimeoutError'
          ? 'A Ourfit IA demorou para responder. Tente novamente.'
          : (e.error?.error || 'Não foi possível conectar ao backend. Confira o terminal do servidor.');
      }
    });
  }
}
