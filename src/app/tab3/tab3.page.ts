import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { DataService, Item } from '../services/data';
import { AuthService } from '../services/auth.service';
@Component({selector:'app-tab3',templateUrl:'tab3.page.html',styleUrls:['tab3.page.scss'],standalone:false})
export class Tab3Page implements OnInit,OnDestroy {
  filtros=['Tudo','Tops','Calças','Vestidos','Calçados','Acessórios'];
  filtro='Tudo';busca='';pecas:Item[]=[]; carregando=false; erro='';
  private sub?:Subscription; private authSub?:Subscription; private uid:string|null=null;
  constructor(private data:DataService,private router:Router,private auth:AuthService, private cdr: ChangeDetectorRef){}
  ngOnInit(){this.authSub=this.auth.usuario$.subscribe(u=>{if(u?.uid===this.uid)return;this.uid=u?.uid||null;this.atualizarPecas();});}
  ionViewWillEnter(){ if ((!this.sub || this.sub.closed) && this.auth.usuario?.uid) this.atualizarPecas(); }
  ngOnDestroy(){this.sub?.unsubscribe();this.authSub?.unsubscribe();}
  atualizarPecas(){
    this.sub?.unsubscribe();this.pecas=[];this.erro='';this.carregando=!!this.auth.usuario?.uid;this.cdr.markForCheck();
    const uid=this.auth.usuario?.uid;if(!uid){this.carregando=false;return;}
    this.sub=this.data.getItems().subscribe({next:items=>{if(this.auth.usuario?.uid===uid){this.pecas=[...items];this.carregando=false;this.cdr.markForCheck();}},error:e=>{console.error('Peças:',e);this.erro='Não foi possível carregar suas peças. Confira as regras do Firestore.';this.carregando=false;this.cdr.markForCheck();}});
  }
  pecasFiltradas(){const busca=this.busca.toLowerCase().trim();return this.pecas.filter(p=>(this.filtro==='Tudo'||(p.category||'').toLowerCase()===this.filtro.toLowerCase())&&(!busca||(p.name+' '+p.description).toLowerCase().includes(busca)));}
  abrirPeca(p:Item){if(p.id)this.router.navigateByUrl('/item-detail/'+encodeURIComponent(p.id));}
  abrirHistorico(){this.router.navigateByUrl('/historico');}
  gerarLook(){this.router.navigateByUrl('/chat');}
  adicionar(){this.router.navigateByUrl('/adicionar-peca');}
}
