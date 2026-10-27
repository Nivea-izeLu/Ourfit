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
    { nome: 'Armazenamento ilimitado', gratuito: false, pro: true },
    { nome: 'IA ilimitada para looks', gratuito: false, pro: true },
    { nome: 'Avatar virtual', gratuito: false, pro: true },
    { nome: 'Personalização de tema', gratuito: false, pro: true },
    { nome: 'Cadastro de peças (50)', gratuito: true, pro: true },
    { nome: 'Geração de looks (5/mês)', gratuito: true, pro: true },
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

  verAvatar() {
    // TODO: aponte para a rota do seu avatar, ex.:
    // this.router.navigate(['/tab5']);
  }
}
