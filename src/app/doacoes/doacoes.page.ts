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

  locais = [
    { nome: 'Brechó Renova', tipo: 'Brechó', end: 'Rua das Flores, 142', horario: 'Seg–Sáb, 10h–18h', icone: 'storefront-outline' },
    { nome: 'ONG Vestir Bem', tipo: 'ONG', end: 'Av. Principal, 330', horario: 'Ter e Qui, 14h–17h', icone: 'heart-outline' },
    { nome: 'Ponto de Coleta Verde', tipo: 'Coleta', end: 'Praça Central, s/n', horario: '24 horas', icone: 'leaf-outline' },
    { nome: 'Casa de Apoio Rosa', tipo: 'ONG', end: 'Rua Esperança, 88', horario: 'Seg–Sex, 9h–17h', icone: 'heart-outline' },
    { nome: 'Feira da Gentileza', tipo: 'Brechó', end: 'Parque Central', horario: 'Domingos, 8h–13h', icone: 'storefront-outline' },
  ];

  pecas = [
    { id: 1, nome: 'Blusa linho off-white', cat: 'Tops', img: '1594938298603-c8148c4b4a3b' },
    { id: 2, nome: 'Calça wide leg bege', cat: 'Calças', img: '1584464491033-06628f3a6b7b' },
    { id: 3, nome: 'Vestido midi lavanda', cat: 'Vestidos', img: '1595777457583-95e059d581b8' },
    { id: 4, nome: 'Jaqueta jeans oversized', cat: 'Jaquetas', img: '1551537482-f2075a1d41f2' },
    { id: 5, nome: 'Saia midi plissada', cat: 'Saias', img: '1583496661160-fb5218afa9a9' },
    { id: 6, nome: 'Tênis chunky branco', cat: 'Calçados', img: '1542291026-7eec264c27ff' },
  ];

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