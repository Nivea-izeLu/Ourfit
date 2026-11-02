import { ChangeDetectorRef, Component, NgZone, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription, Subject, debounceTime, distinctUntilChanged } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { DataService } from '../services/data';
import { getApp } from 'firebase/app';
import { getFirestore, collection, query, orderBy, startAt, endAt, limit, getDocs } from 'firebase/firestore';
import { addIcons } from 'ionicons';
import { calendarOutline, searchOutline, settingsOutline, arrowBackOutline, closeOutline, heartOutline } from 'ionicons/icons';

interface PerfilPublico { uid: string; nome: string; foto: string; }

@Component({
  selector: 'app-tab5',
  templateUrl: 'tab5.page.html',
  styleUrls: ['tab5.page.scss'],
  standalone: false
})
export class Tab5Page implements OnInit, OnDestroy {
  buscandoPerfil = false;
  termoPerfil = '';
  resultadosPerfis: PerfilPublico[] = [];
  buscando = false;
  mensagemBusca = '';
  perfilSelecionado: PerfilPublico | null = null;
  favoritos: { nome: string; img: string }[] = [];
  publicos: string[] = [];
  favoritosPerfil: string[] = [];
  carregandoPerfil = false;
  erroPerfil = '';
  publicando = false;
  mensagemPublicacao = '';

  private buscaSeq = 0;
  private consulta$ = new Subject<string>();
  private buscaSub?: Subscription;
  private perfilSub?: Subscription;
  private favSub?: Subscription;
  private publicosSub?: Subscription;
  private authSub?: Subscription;
  private activeUid: string | null = null;

  constructor(private router: Router, public auth: AuthService, private data: DataService, private zone: NgZone, private cdr: ChangeDetectorRef) {
    addIcons({ calendarOutline, searchOutline, settingsOutline, arrowBackOutline, closeOutline, heartOutline });
  }

  ngOnInit() {
    this.buscaSub = this.consulta$.pipe(debounceTime(280), distinctUntilChanged())
      .subscribe(() => { void this.pesquisarPerfis(); });
    this.authSub = this.auth.usuario$.subscribe(u => {
      const uid = u?.uid || null;
      if (this.activeUid === uid) return;
      this.activeUid = uid;
      this.fecharBusca();
      this.atualizarFavoritos();
    });
  }

  ionViewWillEnter() {
    if (!this.favSub && this.auth.usuario?.uid) this.atualizarFavoritos();
  }

  ngOnDestroy() {
    this.buscaSeq++;
    this.buscaSub?.unsubscribe();
    this.authSub?.unsubscribe();
    this.favSub?.unsubscribe();
    this.publicosSub?.unsubscribe();
    this.perfilSub?.unsubscribe();
  }

  private atualizarFavoritos() {
    this.favSub?.unsubscribe(); this.publicosSub?.unsubscribe();
    this.favoritos = []; this.publicos = [];
    const uid = this.auth.usuario?.uid;
    if (!uid) return;
    this.favSub = this.data.getFavorites().subscribe({
      next: urls => {
        if (uid === this.auth.usuario?.uid) this.favoritos = urls.map(url => ({ nome: 'Inspiração salva', img: url }));this.cdr.markForCheck();
      },
      error: e => console.error('Favoritos privados:', e)
    });
    this.publicosSub = this.data.getPublicFavorites(uid).subscribe({
      next: urls => { if (uid === this.auth.usuario?.uid) this.publicos = urls;this.cdr.markForCheck(); },
      error: e => console.warn('Favoritos públicos:', e)
    });
  }

  get iniciais() { return this.inicialPerfil(this.auth.nome); }
  inicialPerfil(nome: string) {
    return nome.trim().split(/\s+/).slice(0, 2).map(n => n[0]?.toUpperCase()).join('') || '?';
  }
  get haFavoritosNaoPublicados() { return this.favoritos.some(f => !this.publicos.includes(f.img)); }

  abrirBusca() {
    this.buscandoPerfil = true;
    this.termoPerfil = '';
    this.perfilSelecionado = null;
    this.mensagemBusca = '';
    this.resultadosPerfis = [];
    void this.auth.publicarPerfil().catch(e => console.warn('Perfil público:', e));
    void this.pesquisarPerfis(); // Sugestões aparecem imediatamente.
  }
  fecharBusca() {
    this.buscandoPerfil = false;
    this.buscaSeq++;
    this.buscando = false;this.cdr.markForCheck();
    this.termoPerfil = '';
    this.resultadosPerfis = [];
    this.perfilSelecionado = null;
    this.favoritosPerfil = [];
    this.perfilSub?.unsubscribe();
  }
  entradaBusca(valor: string) {
    this.termoPerfil = valor;
    this.buscaSeq++; // Invalida resultados antigos enquanto digitamos.
    this.mensagemBusca = '';
    this.resultadosPerfis = [];
    this.buscando = true;
    this.consulta$.next(valor);
  }
  limparBusca() {
    this.termoPerfil = '';
    this.buscaSeq++;
    // Força nova busca sem depender do distinctUntilChanged.
    void this.pesquisarPerfis();
  }

  async pesquisarPerfis() {
    if (!this.buscandoPerfil || this.perfilSelecionado) return;
    const seq = ++this.buscaSeq;
    const uid = this.auth.usuario?.uid;
    const termo = this.termoPerfil.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
    this.buscando = true;
    this.mensagemBusca = '';
    try {
      const col = collection(getFirestore(getApp()), 'publicProfiles');
      const q = termo
        ? query(col, orderBy('nomeBusca'), startAt(termo), endAt(termo + '\uf8ff'), limit(30))
        : query(col, orderBy('atualizadoEm', 'desc'), limit(20));
      const snap = await getDocs(q);
      if (seq !== this.buscaSeq || uid !== this.auth.usuario?.uid || !this.buscandoPerfil) return;
      const pessoas = snap.docs.map(d => ({
        uid: d.id, nome: String(d.data()['nome'] || ''), foto: String(d.data()['foto'] || '')
      })).filter(p => p.nome.trim() && p.uid !== uid);
      this.zone.run(() => {
        this.resultadosPerfis = pessoas;this.cdr.markForCheck();
        if (!pessoas.length) this.mensagemBusca = termo
          ? 'Nenhuma pessoa encontrada com esse nome.'
          : 'Ainda não há outros perfis públicos disponíveis.';
      });
    } catch (e) {
      console.error('Busca de perfis:', e);
      if (seq === this.buscaSeq) this.zone.run(() => {
        this.mensagemBusca = 'Não foi possível pesquisar. Confira as regras do Firestore.';
      });
    } finally {
      if (seq === this.buscaSeq) this.zone.run(() => { this.buscando = false;this.cdr.markForCheck(); });
    }
  }

  abrirPerfilPublico(perfil: PerfilPublico) {
    this.buscaSeq++;
    this.perfilSelecionado = perfil;
    this.perfilSub?.unsubscribe();
    this.favoritosPerfil = [];
    this.erroPerfil = '';
    this.carregandoPerfil = true;
    this.perfilSub = this.data.getPublicFavorites(perfil.uid).subscribe({
      next: fotos => {
        if (this.perfilSelecionado?.uid !== perfil.uid) return;
        this.favoritosPerfil = fotos;this.cdr.markForCheck();
        this.carregandoPerfil = false;this.cdr.markForCheck();
      },
      error: e => {
        console.error('Perfil público:', e);
        if (this.perfilSelecionado?.uid === perfil.uid) {
          this.carregandoPerfil = false;this.cdr.markForCheck();
          this.erroPerfil = 'Não foi possível abrir os favoritos deste perfil.';
        }
      }
    });
  }
  voltarBusca() {
    this.perfilSub?.unsubscribe();
    this.perfilSelecionado = null;
    this.favoritosPerfil = [];
    void this.pesquisarPerfis();
  }
  async publicarFavoritosAntigos() {
    if (this.publicando || !this.haFavoritosNaoPublicados) return;
    this.publicando = true;
    this.mensagemPublicacao = '';
    try {
      const total = await this.data.publicarFavoritosAntigos();
      this.mensagemPublicacao = `${total} favoritos sincronizados com seu perfil público.`;this.cdr.markForCheck();
    } catch (e) {
      console.error('Publicar favoritos:', e);
      this.mensagemPublicacao = 'Não foi possível compartilhar os favoritos. Confira as regras do Firestore.';
    } finally { this.publicando = false; }
  }

  irPara(rota: string) { this.router.navigateByUrl(rota); }
  irHistorico() { this.router.navigateByUrl('/historico'); }
}
