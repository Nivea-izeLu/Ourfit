import { Component } from '@angular/core';
import { Location } from '@angular/common';
import { Router } from '@angular/router';
import { addIcons } from 'ionicons';
import {
  arrowBack, chevronBack, chevronForward, add, homeOutline,
  shirtOutline, starOutline, compassOutline, personOutline
} from 'ionicons/icons';

@Component({
  selector: 'app-calendario',
  templateUrl: './calendario.page.html',
  styleUrls: ['./calendario.page.scss'],
  standalone: false,
})
export class CalendarioPage {
  // letrinhas da barra de dias (Domingo, Segunda...)
  semana: string[] = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

  // Agosto de 2026 começa num sábado: 6 espaços vazios antes do dia 1
  dias: (number | null)[] = [
    ...Array(6).fill(null),
    ...Array.from({ length: 31 }, (_, i) => i + 1),
  ];

  // deixa pronto caso o HTML tenha <ion-datetime [(ngModel)]="dataSelecionada">
  dataSelecionada: string = new Date().toISOString();

  constructor(private location: Location, private router: Router) {
    addIcons({
      arrowBack, chevronBack, chevronForward, add, homeOutline,
      shirtOutline, starOutline, compassOutline, personOutline
    });
  }

  voltar() {
    if (window.history.length > 1) {
      this.location.back();             // volta para a tela anterior (a home)
    } else {
      this.router.navigate(['/home']);  // se o calendário abriu direto
    }
  }
}
