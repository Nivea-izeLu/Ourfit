import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { finalize, timeout } from 'rxjs';
import { addIcons } from 'ionicons';
import { sendOutline } from 'ionicons/icons';
import { environment } from '../../environments/environment';
type ChatMessage = { role: 'user' | 'assistant'; content: string };
@Component({ selector: 'app-chat', templateUrl: './chat.page.html', styleUrls: ['./chat.page.scss'], standalone: false })
export class ChatPage {
  mensagens: ChatMessage[] = [{ role: 'assistant', content: 'Oi! Sou o assistente de estilo do Ourfit. Estou pronto para ajudar você com combinações de roupas, cores e estilo! ✨' }];
  texto = ''; carregando = false; erro = '';
  constructor(private http: HttpClient) { addIcons({ sendOutline }); }
  limparFormatacao(texto: string) {
    return texto.replace(/^\s{0,3}#{1,6}\s+/gm, '')
      .replace(/\*\*(.*?)\*\*/gs, '$1')
      .replace(/__(.*?)__/gs, '$1')
      .replace(/^\s*[-*]\s+/gm, '• ').trim();
  }
  enviar() {
    const content = this.texto.trim();
    if (!content || this.carregando) return;
    this.mensagens.push({ role: 'user', content }); this.texto = ''; this.erro = ''; this.carregando = true;
    const messages = this.mensagens.slice(-20);
    this.http.post<{reply:string}>(`${environment.apiUrl}/chat`, { messages }).pipe(
      timeout({ first: 65000 }),
      finalize(() => { this.carregando = false; })
    ).subscribe({
      next: r => { this.mensagens.push({ role: 'assistant', content: this.limparFormatacao(r.reply || 'Não recebi uma resposta válida da IA.') }); },
      error: e => {
        this.erro = e.name === 'TimeoutError'
          ? 'A Ourfit IA demorou para responder. Tente novamente.'
          : (e.error?.error || 'Não foi possível conectar ao backend. Confira o terminal do servidor.');
      }
    });
  }
}
