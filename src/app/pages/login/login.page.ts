import { Component } from '@angular/core';
import { NavController, ToastController } from '@ionic/angular';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: false,
})
export class LoginPage {
  email = '';
  senha = '';
  mostrarSenha = false;

  constructor(private nav: NavController, private toast: ToastController) {}

  async fazerLogin() {
    if (!this.email || !this.senha) {
      const t = await this.toast.create({
        message: 'Preencha e-mail e senha.',
        duration: 2000,
        color: 'danger',
      });
      t.present();
      return;
    }

    // navigateRoot limpa a pilha: boas-vindas e login saem do "voltar" do celular
    this.nav.navigateRoot('/home');
  }

  criarConta() {
    this.nav.navigateForward('/cadastro');
  }
}
