import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-historico',
  templateUrl: 'historico.page.html',
  styleUrls: ['historico.page.scss'],
  standalone: false,
})
export class HistoricoPage {
  looks: {nome:string;ocasiao:string;data:string;img:string}[] = [];

  constructor(private router: Router) {}

  img(id: string, w = 200, h = 200) {
    return `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&auto=format&q=80`;
  }

  voltar() {
    this.router.navigateByUrl('/tabs/tab3');
  }

  reusar(look: any) {
    console.log('reusar', look);
    alert('Look "' + look.nome + '" reutilizado!');
  }
}