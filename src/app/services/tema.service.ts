import { Injectable } from '@angular/core';

const PADRAO = '#7C3AED';

@Injectable({ providedIn: 'root' })
export class TemaService {
  escuro = false;
  daltonismo = 'Normal';
  destaque = PADRAO;
  fonte = 'Outfit';

  constructor() {
    try {
      const s = JSON.parse(localStorage.getItem('tema') || '{}');
      this.escuro = !!s.escuro;
      this.daltonismo = s.daltonismo || 'Normal';
      this.destaque = typeof s.destaque === 'string' && s.destaque.startsWith('#') ? s.destaque : PADRAO;
      this.fonte = s.fonte || 'Outfit';
    } catch {}
    this.aplicar();
  }

  definirEscuro(v: boolean) { this.escuro = v; this.aplicar(); }
  definirDaltonismo(m: string) { this.daltonismo = m; this.aplicar(); }
  definirDestaque(c: string) { this.destaque = c; this.aplicar(); }
  definirFonte(f: string) { this.fonte = f; this.aplicar(); }

  personalizar(c: string, f: string, escuro: boolean) {
    this.destaque = /^#[0-9a-f]{6}$/i.test(c) ? c : PADRAO;
    this.fonte = ['Outfit','Poppins','Nunito'].includes(f) ? f : 'Outfit';
    this.escuro = escuro;
    this.aplicar();
  }
  restaurar() {
    this.destaque = PADRAO;
    this.fonte = 'Outfit';
    this.aplicar();
  }

  private aplicar() {
    const r = document.documentElement;
    r.classList.toggle('escuro', this.escuro);
    r.setAttribute('data-daltonismo', this.daltonismo);
    r.style.setProperty('--destaque', this.daltonismo === 'Normal' ? this.destaque : ({Deuteranopia:'#245ac6', Protanopia:'#245ac6', Tritanopia:'#ad3d60'}[this.daltonismo] || this.destaque));
    const cor = r.style.getPropertyValue('--destaque');
    r.style.setProperty('--ion-color-primary', cor);
    r.style.setProperty('--ion-font-family', `'${this.fonte}', sans-serif`);
    try {
      localStorage.setItem('tema', JSON.stringify({
        escuro: this.escuro, daltonismo: this.daltonismo,
        destaque: this.destaque, fonte: this.fonte,
      }));
    } catch {}
  }
}