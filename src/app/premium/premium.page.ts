import { Component } from '@angular/core';
import { Location } from '@angular/common';
import { addIcons } from 'ionicons';
import { arrowBack, star, checkmark } from 'ionicons/icons';

interface Recurso {
  nome: string;
  gratuito: boolean;
  pro: boolean;
}

@Component({
  selector: 'app-premium',
  templateUrl: './premium.page.html',
  styleUrls: ['./premium.page.scss'],
  standalone: false,
})
export class PremiumPage {
  recursos: Recurso[] = [
    { nome: 'Guarda-roupa digital', gratuito: true, pro: true },
    { nome: 'Assistente de looks', gratuito: true, pro: true },
    { nome: 'Personalização de tema', gratuito: true, pro: true },
    { nome: 'Armazenamento ampliado', gratuito: false, pro: true },
    { nome: 'Limites de IA ampliados', gratuito: false, pro: true },
  ];

  constructor(private location: Location) {
    addIcons({ arrowBack, star, checkmark });
  }

  voltar() {
    this.location.back();
  }

  assinar() {
    // TODO: aqui entra a chamada de pagamento/assinatura
  }

}
