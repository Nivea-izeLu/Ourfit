import { Component } from '@angular/core';
import { NavController } from '@ionic/angular';
import { AuthService } from '../../services/auth.service';
import { addIcons } from 'ionicons';
import { eyeOutline, eyeOffOutline } from 'ionicons/icons';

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
  enviando = false;
  erro = '';

  constructor(private nav: NavController, private auth: AuthService) { addIcons({ eyeOutline, eyeOffOutline }); }

  async fazerLogin() {
    this.erro = '';
    if (!this.email.trim() || !this.senha) { this.erro = 'Preencha e-mail e senha.'; return; }
    if (this.enviando) return;
    this.enviando = true;
    try {
      await this.auth.entrar(this.email, this.senha);
      this.nav.navigateRoot('/tabs/home');
    } catch (e: any) {
      this.erro = e.code === 'auth/too-many-requests' ? 'Muitas tentativas. Tente novamente depois.' :
        e.code === 'auth/operation-not-allowed' ? 'Login por e-mail desativado no Firebase.' :
        e.code === 'auth/network-request-failed' ? 'Sem conexão com o Firebase.' :
        'Não foi possível entrar. Confira e-mail e senha.';
    } finally { this.enviando = false; }
  }

  criarConta() {
    this.nav.navigateForward('/cadastro');
  }
}
