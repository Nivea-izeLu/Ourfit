import { Component } from '@angular/core';
import { NavController } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { eyeOutline, eyeOffOutline } from 'ionicons/icons';
import { TERMOS, PRIVACIDADE } from '../../legal/legal-textos';
import { AuthService } from '../../services/auth.service';

@Component
({
  selector:'app-cadastro',
  templateUrl:'./cadastro.page.html',
  styleUrls:['./cadastro.page.scss'],
  standalone:false
})
export class CadastroPage {
  nome=''; email=''; senha=''; confirmar=''; mostrarSenha=false; mostrarConfirmar=false; enviando=false;
  constructor(private auth:AuthService,private nav:NavController){ addIcons({ eyeOutline, eyeOffOutline }); }
  aceitou=false; documento: 'termos'|'privacidade'|null=null;
  get textoLegal(){return this.documento==='privacidade'?PRIVACIDADE:TERMOS;}
  abrirDocumento(tipo:'termos'|'privacidade'){this.documento=this.documento===tipo?null:tipo;}
  erro = '';
  async avisar(message:string) { this.erro = message; }
  async cadastrar() {
    if(this.enviando)return;
    this.erro = '';
    if(this.nome.trim().length<2){await this.avisar('Digite seu nome.');return;}
    if(!/^\S+@\S+\.\S+$/.test(this.email.trim())){await this.avisar('Informe um e-mail válido.');return;}
    if(this.senha.length<6){await this.avisar('A senha precisa ter ao menos 6 caracteres.');return;}
    if(this.senha!==this.confirmar){await this.avisar('As senhas não coincidem.');return;}
    if(!this.aceitou){await this.avisar('Leia e aceite os termos e a política de privacidade.');return;}
    this.enviando=true;
    try {await this.auth.cadastrar(this.nome,this.email,this.senha);this.nav.navigateRoot('/tabs/home');}
    catch(error:any){await this.avisar(error.code==='auth/email-already-in-use'?'Este e-mail já está cadastrado.':error.code==='auth/operation-not-allowed'?'Ative E-mail/Senha em Firebase Console → Authentication → Sign-in method.':error.code==='auth/weak-password'?'Escolha uma senha mais forte.':error.code==='auth/invalid-email'?'Informe um e-mail válido.':'Não foi possível criar a conta. Confira seus dados e a conexão.');}
    finally{this.enviando=false;}
  }
  voltar(){this.nav.navigateBack('/boas-vindas');}
  entrar(){this.nav.navigateForward('/login');}
}
