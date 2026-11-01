import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { addIcons } from 'ionicons';
import {
  arrowBackOutline, personOutline, moonOutline, eyeOutline, chevronForwardOutline,
  chevronDownOutline, sparklesOutline, colorPaletteOutline, bodyOutline,
  helpCircleOutline, documentTextOutline, logOutOutline
} from 'ionicons/icons';
import { TemaService } from '../services/tema.service';

@Component({
  selector: 'app-configuracoes',
  templateUrl: 'configuracoes.page.html',
  styleUrls: ['configuracoes.page.scss'],
  standalone: false,
})
export class ConfiguracoesPage {
  modo: 'menu' | 'perfil' = 'menu';

  acessibilidadeAberta = false;
  modosDaltonismo = ['Normal', 'Deuteranopia', 'Protanopia', 'Tritanopia'];
  descricoes: Record<string, string> = {
    Normal: 'Esquema de cores padrão do app.',
    Deuteranopia: 'Ajuste para daltonismo verde-vermelho (tipo mais comum).',
    Protanopia: 'Ajuste para insensibilidade ao vermelho.',
    Tritanopia: 'Ajuste para daltonismo azul-amarelo.',
  };

  confirmandoSaida = false;

  form = { nome: 'Ana Costa', email: 'ana@email.com', senha: '', senha2: '' };
  mostrarSenha = false;
  salvo = false;

  constructor(private router: Router, private tema: TemaService) {
    addIcons({
      arrowBackOutline, personOutline, moonOutline, eyeOutline, chevronForwardOutline,
      chevronDownOutline, sparklesOutline, colorPaletteOutline, bodyOutline,
      helpCircleOutline, documentTextOutline, logOutOutline
    });
  }

  get escuro() { return this.tema.escuro; }
  set escuro(v: boolean) { this.tema.definirEscuro(v); }

  get modoDaltonismo() { return this.tema.daltonismo; }
  set modoDaltonismo(v: string) { this.tema.definirDaltonismo(v); }

  get senhasDiferentes() {
    return !!this.form.senha2 && this.form.senha !== this.form.senha2;
  }

  voltar() {
    if (this.modo === 'perfil') {
      this.modo = 'menu';
      this.salvo = false;
    } else {
      this.router.navigateByUrl('/tabs/tab5');
    }
  }

  irPremium() { this.router.navigateByUrl('/premium'); }
  irTema() { this.router.navigateByUrl('/tema'); }
  irAvatar() { this.router.navigateByUrl('/avatar'); }
  emBreve() { alert('Em breve!'); }

  salvar() {
    if (this.senhasDiferentes) return;
    // TODO: ligar ao Firebase
    this.salvo = true;
  }

  sair() {
    this.confirmandoSaida = false;
    this.router.navigateByUrl('/login');
  }
}