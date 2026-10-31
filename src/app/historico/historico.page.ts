import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-historico',
  templateUrl: 'historico.page.html',
  styleUrls: ['historico.page.scss'],
  standalone: false,
})
export class HistoricoPage {
  looks = [
    { nome: 'Minimalista Clean', ocasiao: 'Trabalho', data: '14 ago 2026', img: '1581044777550-4cfa60707c03' },
    { nome: 'Fim de Semana Fácil', ocasiao: 'Lazer', data: '10 ago 2026', img: '1529139574466-a303027c1d8b' },
    { nome: 'Noite Romântica', ocasiao: 'Noite', data: '07 ago 2026', img: '1515886657613-9f3515b0c78f' },
    { nome: 'Streetwear Urbano', ocasiao: 'Casual', data: '01 ago 2026', img: '1552902865-b72c031ac5ea' },
  ];

  constructor(private router: Router) {}

  img(id: string, w = 200, h = 200) {
    return `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&auto=format&q=80`;
  }

  voltar() {
    this.router.navigateByUrl('/tabs/tab5');
  }

  reusar(look: any) {
    console.log('reusar', look);
    alert('Look "' + look.nome + '" reutilizado!');
  }
}