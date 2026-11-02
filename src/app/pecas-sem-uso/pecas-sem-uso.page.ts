import { Component, OnInit, OnDestroy } from '@angular/core';
import { Location } from '@angular/common';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { addIcons } from 'ionicons';
import { arrowBack, checkmark, sparkles } from 'ionicons/icons';
import { AuthService } from '../services/auth.service';
import { DataService, Item } from '../services/data';
interface Peca { id:string; nome:string; categoria:string; imagem:string; selecionada:boolean; }
@Component({selector:'app-pecas-sem-uso', templateUrl:'./pecas-sem-uso.page.html', styleUrls:['./pecas-sem-uso.page.scss'], standalone:false})
export class PecasSemUsoPage implements OnInit, OnDestroy {
  pecas:Peca[]=[]; mensagem=''; private subs=new Subscription(); private live?:Subscription;
  constructor(private location:Location,private router:Router,private auth:AuthService,private data:DataService){addIcons({arrowBack,checkmark,sparkles});}
  ngOnInit(){this.subs.add(this.auth.usuario$.subscribe(u=>{
    this.live?.unsubscribe();this.pecas=[];this.mensagem='';
    if(!u)return;
    const uid=u.uid;
    this.live=this.data.getItems().subscribe({next:items=>{
      if(this.auth.usuario?.uid!==uid)return;
      const current=new Set(this.pecas.filter(x=>x.selecionada).map(x=>x.id));
      this.pecas=items.filter(x=>!!x.id).map((x:Item)=>({id:x.id!,nome:x.name,categoria:x.category||'Sem categoria',imagem:x.imageUrl||'',selecionada:current.has(x.id!)}));
    },error:e=>{console.error(e);this.mensagem='Não foi possível carregar suas peças.';}});
  }));}
  ngOnDestroy(){this.live?.unsubscribe();this.subs.unsubscribe();}
  get totalSelecionadas(){return this.pecas.filter(p=>p.selecionada).length;}
  voltar(){this.location.back();}
  alternar(p:Peca){p.selecionada=!p.selecionada;}
  imagemErro(event:Event){(event.target as HTMLImageElement).style.display='none';}
  gerarLook(){const p=this.pecas.find(x=>x.selecionada);if(p)this.router.navigateByUrl('/item-detail/'+encodeURIComponent(p.id));}
}
