import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { addIcons } from 'ionicons';
import { chevronBackOutline } from 'ionicons/icons';
import { AuthService } from '../services/auth.service';
import { DataService, Item, Pasta } from '../services/data';
import { StorageService } from '../services/storage.service';

@Component({selector:'app-pasta-looks',templateUrl:'pasta-looks.page.html',styleUrls:['pasta-looks.page.scss'],standalone:false})
export class PastaLooksPage implements OnInit, OnDestroy {
  pasta?:Pasta; pecas:Item[]=[]; todas:Item[]=[];
  adicionando=false; uploading=false; erro='';
  private subs = new Subscription();
  private uid: string | null = null;
  constructor(private route:ActivatedRoute,private router:Router,private auth:AuthService,private data:DataService,private storage:StorageService, private cdr: ChangeDetectorRef) { addIcons({chevronBackOutline}); }
  ngOnInit() {
    this.subs.add(this.auth.usuario$.subscribe(u => {
      if(this.uid===u?.uid)return;
      this.uid=u?.uid || null;this.assinar();
    }));
    this.subs.add(this.route.paramMap.subscribe(()=>this.assinar()));
  }
  private live = new Subscription();
  assinar() {
    this.live.unsubscribe();this.live=new Subscription();this.pasta=undefined;this.pecas=[];this.todas=[];this.cdr.markForCheck();
    const uid=this.auth.usuario?.uid, id=this.route.snapshot.paramMap.get('id');
    if(!uid || !id)return;
    this.live.add(this.data.getFolders().subscribe({next:folders=>{if(this.auth.usuario?.uid!==uid)return;this.pasta=folders.find(p=>p.id===id);this.filtrar();this.cdr.markForCheck();},error:e=>(this.erro='Falha ao carregar a pasta.',this.cdr.markForCheck())}));
    this.live.add(this.data.getItems().subscribe({next:itens=>{if(this.auth.usuario?.uid!==uid)return;this.todas=itens;this.filtrar();this.cdr.markForCheck();},error:e=>(this.erro='Falha ao carregar as peças.',this.cdr.markForCheck())}));
  }
  filtrar(){this.pecas=this.todas.filter(i=>i.id && this.pasta?.itemIds.includes(i.id));}
  get disponiveis(){return this.todas.filter(i=>i.id && !this.pasta?.itemIds.includes(i.id));}
  async adicionarExistente(item:Item) {
    if(!this.pasta?.id)return;
    try{await this.data.salvarNaPasta(this.pasta.id,item);}catch(e){this.erro='Não foi possível salvar a peça.';console.error(e);}
  }
  async tirar(item:Item){if(!this.pasta?.id||!item.id)return;try{await this.data.removerDaPasta(this.pasta.id,item.id);}catch(e){this.erro='Não foi possível remover da pasta.';}}
  async escolherImagem(event:Event){
    const input=event.target as HTMLInputElement;const file=input.files?.[0];input.value='';
    if(!file||!this.pasta?.id)return;
    if(!file.type.startsWith('image/')||file.size>5*1024*1024){this.erro='Escolha uma imagem de até 5 MB.';return;}
    const nome=prompt('Nome da peça ou inspiração:')?.trim();if(!nome)return;
    this.uploading=true;this.erro='';
    try{const url=await this.storage.enviarImagem(file,'items');await this.data.salvarNaPasta(this.pasta.id,{name:nome,description:'Foto enviada por você',imageUrl:url,source:'upload'});}
    catch(e){console.error(e);this.erro='Falha ao enviar imagem.';}finally{this.uploading=false;}
  }
  abrir(item:Item){if(item.id)this.router.navigateByUrl('/item-detail/'+item.id);}
  voltar(){this.router.navigateByUrl('/tabs/tab2');}
  ngOnDestroy(){this.subs.unsubscribe();this.live.unsubscribe();}
}
