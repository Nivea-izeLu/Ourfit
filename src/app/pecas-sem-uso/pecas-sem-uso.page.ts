import { Component } from '@angular/core';
import { Location } from '@angular/common';
import { addIcons } from 'ionicons';
import { arrowBack, checkmark, sparkles } from 'ionicons/icons';

interface Peca {
  id: number;
  nome: string;
  categoria: string;
  imagem: string;
  selecionada: boolean;
}

@Component({
  selector: 'app-pecas-sem-uso',
  templateUrl: './pecas-sem-uso.page.html',
  styleUrls: ['./pecas-sem-uso.page.scss'],
  standalone: false,
})
export class PecasSemUsoPage {
  pecas: Peca[] = [
    { id: 1, nome: 'Calça wide leg bege', categoria: 'Calças', imagem: 'assets/img/calca.jpg', selecionada: false },
    { id: 2, nome: 'Saia midi plissada', categoria: 'Saias', imagem: 'assets/img/saia.jpg', selecionada: false },
    { id: 3, nome: 'Shorts jeans Y2K', categoria: 'Shorts', imagem: 'assets/img/shorts.jpg', selecionada: false },
  ];

  constructor(private location: Location) {
    addIcons({ arrowBack, checkmark, sparkles });
  }

  get totalSelecionadas(): number {
    return this.pecas.filter(p => p.selecionada).length;
  }

  voltar() {
    this.location.back();
  }

  alternar(peca: Peca) {
    peca.selecionada = !peca.selecionada;
  }

  imagemErro(event: Event) {
    (event.target as HTMLImageElement).src = 'https://placehold.co/300x300/ece6ff/7c4dff?text=Peça';
  }

  gerarLook() {
    const selecionadas = this.pecas.filter(p => p.selecionada);
    console.log('Gerar look com:', selecionadas);
    // aqui depois vai a navegação pra tela do look gerado
  }
}
