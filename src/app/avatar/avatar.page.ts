import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { addIcons } from 'ionicons';
import { arrowBackOutline, refreshOutline, downloadOutline } from 'ionicons/icons';
@Component({selector:'app-avatar',templateUrl:'avatar.page.html',styleUrls:['avatar.page.scss'],standalone:false})
export class AvatarPage {
  estilos = ['adventurer','avataaars','lorelei','notionists','bottts'];
  estilo = 'adventurer';
  semente = '';
  private get chave() { return `ourfit-avatar-seed:${this.auth.usuario?.uid || 'sem-conta'}`; }
  constructor(private router:Router,private auth:AuthService) {addIcons({arrowBackOutline,refreshOutline,downloadOutline});this.semente=localStorage.getItem(this.chave)||this.auth.usuario?.uid||'ourfit';}
  get url():string {return `https://api.dicebear.com/9.x/${this.estilo}/svg?seed=${encodeURIComponent(this.semente)}`;}
  gerar() {this.semente = Math.random().toString(36).slice(2,11);localStorage.setItem(this.chave,this.semente);}
  voltar() {this.router.navigateByUrl('/configuracoes');}
  salvar() { const a=document.createElement('a'); a.href=this.url; a.target='_blank'; a.rel='noopener'; a.click(); }
}
