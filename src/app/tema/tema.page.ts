import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { addIcons } from 'ionicons';
import { arrowBackOutline, checkmarkOutline } from 'ionicons/icons';
import { TemaService } from '../services/tema.service';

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

  constructor(private router: Router, public tema: TemaService) {
    addIcons({ arrowBackOutline, checkmarkOutline });
  }

  voltar() { this.router.navigateByUrl('/configuracoes'); }
}