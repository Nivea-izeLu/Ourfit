import { Component } from '@angular/core';
import { NavController } from '@ionic/angular';

@Component({
  selector: 'app-boas-vindas',
  templateUrl: './boas-vindas.page.html',
  styleUrls: ['./boas-vindas.page.scss'],
  standalone: false,
})
export class BoasVindasPage {
  constructor(private navCtrl: NavController) {}

  entrar() {
    this.navCtrl.navigateForward('/login');
  }

  criarConta() {
    this.navCtrl.navigateForward('/cadastro');
  }
}
