import { Component } from '@angular/core';
import { Location } from '@angular/common';
import { Router } from '@angular/router';
import { addIcons } from 'ionicons';
import {
  arrowBack, createOutline, checkmark, homeOutline,
  shirtOutline, starOutline, compassOutline, personOutline
} from 'ionicons/icons';

@Component({
  selector: 'app-editar-perfil',
  templateUrl: './editar-perfil.page.html',
  styleUrls: ['./editar-perfil.page.scss'],
  standalone: false,
})
export class EditarPerfilPage {
  usuario: string = 'ana.costa';
  descricao: string = 'Apaixonada por moda sustentável e looks criativos';

  looks = [
    { nome: 'Minimalista Clean', selecionado: true },
    { nome: 'Fim de Semana Fácil', selecionado: false },
    { nome: 'Noite Romântica', selecionado: true },
    { nome: 'Streetwear Urbano', selecionado: false },
  ];

  constructor(private location: Location, private router: Router) {
    addIcons({
      arrowBack, createOutline, checkmark, homeOutline,
      shirtOutline, starOutline, compassOutline, personOutline
    });
  }

  get selecionados(): number {
    return this.looks.filter(l => l.selecionado).length;
  }

  alternarLook(look: any) {
    look.selecionado = !look.selecionado;
  }

  voltar() {
    if (window.history.length > 1) {
      this.location.back();
    } else {
      this.router.navigate(['/perfil']);
    }
  }

  salvar() {
    this.voltar();
  }
}
