import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { combineLatest, Subscription, timeout } from 'rxjs';
import { DataService, Item, Pasta } from '../../services/data';
import { AuthService } from '../../services/auth.service';

@Component({selector:'app-pages-detail',templateUrl:'./pages-detail.page.html',styleUrls:['./pages-detail.page.scss'],standalone:false})
export class PagesDetailPage implements OnInit, OnDestroy {
  item: Item = { name: '', description: '', category: '' };
  itemId: string | null = null;
  carregando = false;
  salvando = false;
  erro = '';
  msg = '';
  pastas: Pasta[] = [];
  pastaSelecionada = '';

  private live = new Subscription();
  private routeAndAuth?: Subscription;
  private requestId = 0;
  constructor(private route: ActivatedRoute, private router: Router, private data: DataService, private auth: AuthService, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    // Só tenta ler o Firestore quando o AuthService tiver um usuário disponível.
    this.routeAndAuth = combineLatest([this.route.paramMap, this.auth.usuario$]).subscribe(([params, user]) => {
      this.carregar(params.get('id'), user?.uid || null);
    });
  }

  private carregar(id: string | null, uid: string | null) {
    this.live.unsubscribe();
    this.live = new Subscription();
    const requestId = ++this.requestId;
    this.itemId = id;
    this.erro = '';
    this.msg = '';
    this.pastas = [];
    this.pastaSelecionada = '';
    this.item = { name: '', description: '', category: '' };
    this.carregando = !!id && !!uid;this.cdr.markForCheck();

    if (!uid) {
      if (id) this.erro = 'Faça login para abrir esta peça.';
      return;
    }
    this.live.add(this.data.getFolders().subscribe({
      next: f => { if (this.requestId === requestId && this.auth.usuario?.uid === uid) this.pastas = f;this.cdr.markForCheck(); },
      error: e => console.warn('Pastas:', e)
    }));
    if (!id) return;

    this.live.add(this.data.getItem(id).pipe(timeout({ first: 15000 })).subscribe({
      next: item => {
        if (this.requestId !== requestId || this.auth.usuario?.uid !== uid) return;
        if (item) this.item = { ...item };
        else this.erro = 'Esta peça não foi encontrada nesta conta.';
        this.carregando = false;this.cdr.markForCheck();
      },
      error: e => {
        if (this.requestId !== requestId) return;
        console.error('Carregamento da peça:', e);
        this.erro = e?.name === 'TimeoutError'
          ? 'A conexão com o Firestore demorou demais. Tente novamente.'
          : 'Não foi possível carregar esta peça. Verifique sua conexão e as regras do Firestore.';
        this.carregando = false;this.cdr.markForCheck();
      }
    }));
  }

  tentarNovamente() { this.carregar(this.route.snapshot.paramMap.get('id'), this.auth.usuario?.uid || null); }

  async salvar() {
    if (!this.item.name.trim() || this.salvando) return;
    this.salvando = true; this.erro = ''; this.msg = '';
    try {
      if (this.itemId) await this.data.updateItem({ ...this.item, id: this.itemId });
      else { const d = await this.data.addItem(this.item); this.itemId = d.id; this.item.id = d.id; }
      this.msg = 'Peça salva com sucesso!';
      await this.router.navigateByUrl('/tabs/tab3');
    } catch (e) {
      console.error('Salvar peça:', e);
      this.erro = 'Não foi possível salvar a peça. Verifique sua conexão.';
    } finally { this.salvando = false; }
  }

  async adicionarPasta() {
    if (!this.itemId || !this.pastaSelecionada) return;
    try {
      await this.data.salvarNaPasta(this.pastaSelecionada, { ...this.item, id: this.itemId });
      this.msg = 'Peça adicionada à pasta!';
    } catch (e) { console.error(e); this.erro = 'Não foi possível adicionar à pasta.'; }
  }

  async excluir() {
    if (!this.itemId || !confirm('Excluir esta peça do guarda-roupa?')) return;
    try { await this.data.deleteItem(this.itemId); await this.router.navigateByUrl('/tabs/tab3'); }
    catch (e) { console.error(e); this.erro = 'Não foi possível excluir a peça.'; }
  }
  voltar() { this.router.navigateByUrl('/tabs/tab3'); }
  ngOnDestroy() { this.requestId++; this.live.unsubscribe(); this.routeAndAuth?.unsubscribe(); }
}
