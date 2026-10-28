import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-adicionar-peca',
  templateUrl: 'adicionar-peca.page.html',
  styleUrls: ['adicionar-peca.page.scss'],
  standalone: false,
})
export class AdicionarPecaPage {
  nome = '';
  categoria = '';
  estilos: string[] = [];
  cor = '';
  estacao = '';

  categorias = ['Tops', 'Calças', 'Vestidos', 'Jaquetas', 'Saias', 'Shorts', 'Calçados', 'Acessórios'];
  listaEstilos = ['Casual', 'Social', 'Streetwear', 'Y2K', 'Goth', 'Alternativo', 'Romântico', 'Esportivo', 'Minimalista'];
  cores = ['#F5F5F5', '#1C1C1C', '#EF4444', '#3B82F6', '#10B981', '#F59E0B', '#C4B5FD', '#F9A8D4', '#C68642', '#F0EDE6'];
  estacoes = ['Verão', 'Outono', 'Inverno', 'Primavera', 'Todas'];

  constructor(private router: Router) {}

  alternarEstilo(e: string) {
    if (this.estilos.includes(e)) {
      this.estilos = this.estilos.filter(x => x !== e);
    } else if (this.estilos.length < 3) {
      this.estilos.push(e);
    }
  }

  voltar() {
    this.router.navigateByUrl('/tabs/tab2');
  }

  salvar() {
    if (!this.nome || !this.categoria || !this.cor || !this.estacao || this.estilos.length === 0) {
      alert('Preencha todos os campos obrigatórios (*)');
      return;
    }
    // TODO: ligar ao DataService/Firebase
    console.log({
      nome: this.nome, categoria: this.categoria, estilos: this.estilos,
      cor: this.cor, estacao: this.estacao
    });
    alert('Peça salva!');
    this.voltar();
  }
}