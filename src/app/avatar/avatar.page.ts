import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { addIcons } from 'ionicons';
import { arrowBackOutline, addOutline, bodyOutline } from 'ionicons/icons';

@Component({
  selector: 'app-avatar',
  templateUrl: 'avatar.page.html',
  styleUrls: ['avatar.page.scss'],
  standalone: false,
})
export class AvatarPage {
  passos = ['Fotos', 'Processando', 'Personalizar', 'Experimentar'];
  passo = 0;
  foto: string | null = null;
  pecaAtual = 'Vestido midi lavanda';

  pecas = [
    { nome: 'Blusa linho off-white', img: '1594938298603-c8148c4b4a3b' },
    { nome: 'Calça wide leg bege', img: '1584464491033-06628f3a6b7b' },
    { nome: 'Vestido midi lavanda', img: '1595777457583-95e059d581b8' },
    { nome: 'Jaqueta jeans oversized', img: '1551537482-f2075a1d41f2' },
    { nome: 'Saia midi plissada', img: '1583496661160-fb5218afa9a9' },
    { nome: 'Tênis chunky branco', img: '1542291026-7eec264c27ff' },
  ];

  constructor(private router: Router) {
    addIcons({ arrowBackOutline, addOutline, bodyOutline });
  }

  img(id: string) {
    return `https://images.unsplash.com/photo-${id}?w=200&h=200&fit=crop&auto=format&q=80`;
  }

  aoEscolher(ev: Event) {
    const arquivo = (ev.target as HTMLInputElement).files?.[0];
    if (!arquivo) return;
    const leitor = new FileReader();
    leitor.onload = () => (this.foto = leitor.result as string);
    leitor.readAsDataURL(arquivo);
  }

  continuar() {
    this.passo = 1;
    // simulação: "processa" por 2,5 segundos
    setTimeout(() => {
      if (this.passo === 1) this.passo = 2;
    }, 2500);
  }

  pular() {
    this.passo = 2;
  }

  voltar() {
    this.router.navigateByUrl('/configuracoes');
  }
}