import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { addIcons } from 'ionicons';
import {
  locationOutline, timeOutline, searchOutline, leafOutline,
  heartOutline, storefrontOutline, checkmarkOutline, arrowBackOutline
} from 'ionicons/icons';

@Component({
  selector: 'app-doacoes',
  templateUrl: 'doacoes.page.html',
  styleUrls: ['doacoes.page.scss'],
  standalone: false,
})
export class DoacoesPage {
  modo: 'lista' | 'selecionar' = 'lista';
  busca = '';
  filtro = 'Todos';
  filtros = ['Todos', 'ONG', 'Brechó', 'Coleta'];

  // Locais de doação demonstrativos removidos: não exibir endereços fictícios.
  locais: {nome:string;tipo:string;end:string;horario:string;icone:string}[] = [];
  pecas: {id:number;nome:string;cat:string;img:string}[] = [];

  selecionadas: number[] = [];
  confirmando = false;
  sucesso = false;

  constructor(private router: Router) {
    addIcons({
      locationOutline, timeOutline, searchOutline, leafOutline,
      heartOutline, storefrontOutline, checkmarkOutline, arrowBackOutline
    });
  }

  get filtrados() {
    const b = this.busca.toLowerCase();
    return this.locais.filter(l =>
      (this.filtro === 'Todos' || l.tipo === this.filtro) &&
      (l.nome.toLowerCase().includes(b) || l.end.toLowerCase().includes(b))
    );
  }

  img(id: string) {
    return `https://images.unsplash.com/photo-${id}?w=400&h=350&fit=crop&auto=format&q=80`;
  }

  voltar() {
    if (this.modo === 'selecionar') {
      this.modo = 'lista';
    } else {
      this.router.navigateByUrl('/tabs/tab5');
    }
  }

  alternar(id: number) {
    this.selecionadas = this.selecionadas.includes(id)
      ? this.selecionadas.filter(x => x !== id)
      : [...this.selecionadas, id];
  }

  confirmar() {
    this.confirmando = false;
    this.sucesso = true;
    setTimeout(() => {
      this.sucesso = false;
      this.selecionadas = [];
      this.modo = 'lista';
    }, 3000);
  }
}