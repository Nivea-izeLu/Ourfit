import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { DataService, Pasta } from '../services/data';
import { AuthService } from '../services/auth.service';

@Component({selector:'app-tab2', templateUrl:'tab2.page.html',styleUrls:['tab2.page.scss'],standalone:false})
export class Tab2Page implements OnInit, OnDestroy {
  pastas: Pasta[] = [];
  carregando = true;
  erro = '';
  criando = false;
  nomePasta = '';
  private foldersSub?: Subscription;
  private authSub?: Subscription;
  private uid: string | null = null;
  constructor(private router: Router, private data: DataService, private auth: AuthService, private cdr: ChangeDetectorRef) {}
  ngOnInit() {
    this.authSub = this.auth.usuario$.subscribe(u => {
      if (u?.uid === this.uid) return;
      this.uid = u?.uid || null; this.assinarPastas();
    });
  }
  ionViewWillEnter() { if ((!this.foldersSub || this.foldersSub.closed) && this.auth.usuario?.uid) this.assinarPastas(); }
  ngOnDestroy() {this.foldersSub?.unsubscribe(); this.authSub?.unsubscribe();}
  private assinarPastas() {
    this.foldersSub?.unsubscribe();this.pastas=[];this.erro='';this.carregando=!!this.auth.usuario?.uid;this.cdr.markForCheck();
    if (!this.auth.usuario?.uid) {this.carregando=false;return;}
    const uid=this.auth.usuario.uid;
    this.foldersSub=this.data.getFolders().subscribe({
      next:folders=>{if(this.auth.usuario?.uid===uid){this.pastas=[...folders];this.carregando=false;this.cdr.markForCheck();}},
      error:e=>{console.error('Pastas:',e);this.erro='Não foi possível carregar pastas. Confira as regras do Firestore.';this.carregando=false;this.cdr.markForCheck();}
    });
  }
  abrir(p: Pasta) {if(p.id)this.router.navigateByUrl('/pasta-looks/'+encodeURIComponent(p.id));}
  async novaPasta() {
    this.erro='';const nome=this.nomePasta.trim();if(!nome)return;
    try{const id=await this.data.addFolder(nome);this.criando=false;this.nomePasta='';this.router.navigateByUrl('/pasta-looks/'+id);}
    catch(e){console.error(e);this.erro='Não foi possível criar a pasta.';}
  }
  async excluir(p:Pasta,ev:Event) {
    ev.stopPropagation();
    if(!p.id||!confirm(`Excluir a pasta "${p.nome}"? As peças continuam no seu guarda-roupa.`))return;
    try{await this.data.excluirPasta(p.id);}catch(e){console.error(e);this.erro='Não foi possível excluir.';}
  }
}
