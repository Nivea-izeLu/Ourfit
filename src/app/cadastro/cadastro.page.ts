import { Component } from '@angular/core';
import { Location } from '@angular/common';
import { NavController, ToastController } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { arrowBack, eyeOutline, eyeOffOutline } from 'ionicons/icons';

@Component({
  selector: 'app-cadastro',
  templateUrl: './cadastro.page.html',
  styleUrls: ['./cadastro.page.scss'],
  standalone: false,
})
export class CadastroPage {
  email = '';
  senha = '';
  confirmarSenha = '';
  mostrarSenha = false;

  constructor(
    private location: Location,
    private nav: NavController,
    private toast: ToastController
  ) {
    addIcons({ arrowBack, eyeOutline, eyeOffOutline });
  }

  voltar() {
    this.location.back();
  }

  toggleSenha() {
    this.mostrarSenha = !this.mostrarSenha;
  }

  async criarConta() {
    if (!this.email || !this.senha) {
      this.aviso('Preencha e-mail e senha');
      return;
    }
    if (this.senha !== this.confirmarSenha) {
      this.aviso('As senhas não coincidem');
      return;
    }
    // TODO: chamar seu serviço de cadastro aqui
    this.nav.navigateRoot('/home');
  }

  irParaLogin() {
    this.nav.navigateBack('/login');
  }

  private async aviso(msg: string) {
    const t = await this.toast.create({ message: msg, duration: 2000, position: 'bottom' });
    t.present();
  }
}
