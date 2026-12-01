import { Component } from '@angular/core';
import { TemaService } from '../services/tema.service';
import { Router } from '@angular/router';
import { addIcons } from 'ionicons';
import { arrowBackOutline, checkmarkOutline } from 'ionicons/icons';

@Component({
  selector: 'app-tema',
  templateUrl: 'tema.page.html',
  styleUrls: ['tema.page.scss'],
  standalone: false,
})
export class TemaPage {
  cores = [
    { nome: 'Lavanda', cor: '#7C3AED' }, { nome: 'Violeta', cor: '#9333EA' },
    { nome: 'Uva', cor: '#A855F7' },     { nome: 'Índigo', cor: '#6D28D9' },
    { nome: 'Magenta', cor: '#C026D3' }, { nome: 'Rosa', cor: '#DB2777' },
    { nome: 'Carmim', cor: '#E11D48' },  { nome: 'Berry', cor: '#9D174D' },
    { nome: 'Azul', cor: '#2563EB' },    { nome: 'Iris', cor: '#4F46E5' },
  ];
  fontes = ['Outfit', 'Poppins', 'Nunito'];

  // estado só da pré-visualização
  corSel = '#7C3AED';
  fonteSel = 'Outfit';
  previewEscuro = false;

  constructor(private router: Router, private tema: TemaService) {
    addIcons({ arrowBackOutline, checkmarkOutline });
  }

  salvo = false;
  ionViewWillEnter() { this.corSel = this.tema.destaque; this.fonteSel = this.tema.fonte; this.previewEscuro = this.tema.escuro; this.salvo = false; }
  salvar() { this.tema.personalizar(this.corSel, this.fonteSel, this.previewEscuro); this.salvo = true; }
  get fundoPreview() {
    return this.previewEscuro
      ? 'linear-gradient(135deg, #2A1E3F, #1C1124)'
      : `linear-gradient(135deg, ${this.corSel}, #C4B5FD)`;
  }

  restaurar() {
    this.corSel = '#7C3AED';
    this.fonteSel = 'Outfit';
    this.previewEscuro = false;
    this.salvar();
  }

  voltar() { this.router.navigateByUrl('/configuracoes'); }
}