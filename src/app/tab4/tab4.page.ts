import { ChatOverlayService } from '../services/chat-overlay.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription, Subject, debounceTime, distinctUntilChanged, finalize, timeout } from 'rxjs';
import { addIcons } from 'ionicons';
import { PexelsService } from '../services/pexels';
import { DataService, Pasta } from '../services/data';
import { AuthService } from '../services/auth.service';
import { closeOutline, heart, heartOutline, sparklesOutline, searchOutline, folderOutline } from 'ionicons/icons';

@Component({selector:'app-tab4',templateUrl:'tab4.page.html',styleUrls:['tab4.page.scss'],standalone:false})
export class Tab4Page implements OnInit, OnDestroy {
  filtros=['Todos','Minimalista','Casual','Streetwear','Y2K','Romântico','Gótico'];
  filtro='Todos';busca='';imagens:string[]=[];aberta:string|null=null;
  curtidas:string[]=[];pastas:Pasta[]=[];
  pesquisando=false;erroBusca='';erroSalvar='';salvando=false;
  pastaEscolhida='';novaPastaNome='';mostrarPastas=false;
  private refSub?:Subscription;
  private retornoChat: string|null = null;
  private origemChat = "/tabs/tab4";
  private pesquisaSub?:Subscription;private favSub?:Subscription;private folderSub?:Subscription;private authSub?:Subscription;
  private input$=new Subject<string>();private inputSub?:Subscription;
  private uid:string|null=null;
  private pesquisaId=0;
  private ultimaBusca = '';
  private pendentes = new Map<string, boolean>();
  constructor(private chat:ChatOverlayService,private route:ActivatedRoute,private router:Router,private pexels:PexelsService,private data:DataService,private auth:AuthService, private cdr: ChangeDetectorRef){addIcons({closeOutline,heart,heartOutline,sparklesOutline,searchOutline,folderOutline});}
  ngOnInit(){
    this.inputSub=this.input$.pipe(debounceTime(500),distinctUntilChanged()).subscribe(()=>this.pesquisar());
    this.authSub=this.auth.usuario$.subscribe(u=>{if(u?.uid===this.uid)return;this.uid=u?.uid||null;this.assinar();});
  }
  ionViewWillEnter(){if (!this.favSub && this.auth.usuario?.uid) this.assinar();this.refSub?.unsubscribe();this.refSub=this.route.queryParamMap.subscribe(q=>{const foto=q.get('foto');if(!foto||!/^https:\/\/images\.pexels\.com\//i.test(foto))return;this.retornoChat=q.get('retornoChat');const origem=q.get('origem');this.origemChat=origem && /^\/tabs\/(home|tab[1-5])(?:[?#]|$)/.test(origem)?origem:'/tabs/tab4';this.busca=q.get('busca')||'Inspiração Pexels';this.ultimaBusca='';this.abrir(foto);this.pesquisar();void this.router.navigate([],{relativeTo:this.route,queryParams:{foto:null,busca:null,retornoChat:null,origem:null},queryParamsHandling:'merge',replaceUrl:true});this.cdr.markForCheck();});}
  ionViewWillLeave(){this.retornoChat=null;this.aberta=null;this.refSub?.unsubscribe();this.pesquisaSub?.unsubscribe();}
  ngOnDestroy(){this.refSub?.unsubscribe();this.inputSub?.unsubscribe();this.authSub?.unsubscribe();this.favSub?.unsubscribe();this.folderSub?.unsubscribe();this.pesquisaSub?.unsubscribe();}
  private assinar(){
    this.favSub?.unsubscribe();this.folderSub?.unsubscribe();this.curtidas=[];this.pastas=[];
    const uid=this.auth.usuario?.uid;if(!uid)return;
    this.favSub=this.data.getFavorites().subscribe({next:urls=>{
      if(this.auth.usuario?.uid!==uid)return;
      this.curtidas = urls.filter(url => !this.pendentes.has(url));
      for (const [url, enabled] of this.pendentes) if (enabled) this.curtidas.push(url);
      this.cdr.markForCheck();
    },error:e=>console.warn('Favoritos:',e)});
    this.folderSub=this.data.getFolders().subscribe({next:folders=>{if(this.auth.usuario?.uid===uid)this.pastas=folders;this.cdr.markForCheck();},error:e=>console.warn('Pastas:',e)});
  }
  get similares(){return this.aberta?this.imagens.filter(i=>i!==this.aberta):[];}
  entrada(){this.ultimaBusca="";this.input$.next(this.busca.trim());}
  selecionarFiltro(f:string){this.filtro=f;if(f==='Todos'){this.busca='';this.imagens=[];this.erroBusca='';this.pesquisaSub?.unsubscribe();this.pesquisando=false;this.cdr.markForCheck();this.ultimaBusca='';return;}
    this.busca=f;this.pesquisar();}
  private traduzir(termo:string){
    const mapa:Record<string,string>={'gótico':'gothic outfits alternative fashion','gotico':'gothic outfits alternative fashion','streetwear':'streetwear outfits','minimalista':'minimal fashion outfits','romântico':'romantic fashion outfit','romantico':'romantic fashion outfit','casual':'casual everyday outfits','y2k':'y2k fashion outfits','vestido':'dress outfit','calça':'pants outfit','camiseta':'tshirt outfit','blusa':'blouse outfit','jeans':'jeans outfit'};
    const limpo=termo.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
    return mapa[limpo]||`${termo} fashion outfit`;
  }
  pesquisar(){
    const termo=this.busca.trim();
    if(termo && termo===this.ultimaBusca && (this.pesquisando || this.imagens.length))return;
    this.ultimaBusca=termo;const seq=++this.pesquisaId;
    this.pesquisaSub?.unsubscribe();this.imagens=[];this.erroBusca='';this.pesquisando=false;this.cdr.markForCheck();
    if(termo.length<2){this.erroBusca=termo?'Digite pelo menos 2 letras.':'';return;}
    this.pesquisando=true;this.cdr.markForCheck();
    this.pesquisaSub=this.pexels.buscarFotos(this.traduzir(termo)).pipe(timeout({first:20000}),finalize(()=>{if(seq===this.pesquisaId)this.pesquisando=false;this.cdr.markForCheck();})).subscribe({
      next:r=>{if(seq!==this.pesquisaId)return;
        this.imagens=(r.photos||[]).map((f:any)=>f.src?.large||f.src?.medium).filter((url:any):url is string=>typeof url==='string'&&url.startsWith('https://'));
        if(!this.imagens.length)this.erroBusca='Nenhuma foto encontrada. Tente outra roupa ou estilo.';this.cdr.markForCheck();},
      error:e=>{if(seq!==this.pesquisaId)return;console.error('Pexels:',e);
        this.erroBusca=e.name==='TimeoutError'?'O Pexels demorou a responder. Tente novamente.':e.error?.error||'Não foi possível pesquisar. Verifique se o backend está funcionando.';this.cdr.markForCheck();}
    });
  }
  abrir(url:string){this.aberta=url;this.erroSalvar='';this.mostrarPastas=false;this.pastaEscolhida='';}
  async fechar(){this.aberta=null;this.mostrarPastas=false;const retorno=this.retornoChat;this.retornoChat=null;if(retorno==='pagina'){await this.router.navigateByUrl('/chat');}else if(retorno==='overlay'){if(this.router.url.split('?')[0]!==this.origemChat.split('?')[0]){await this.router.navigateByUrl(this.origemChat);}this.chat.abrir();}this.cdr.markForCheck();}
  curtida(url:string){return this.curtidas.includes(url);}
  async alternarCurtida(url: string) {
    if (this.pendentes.has(url)) return;
    const anterior = [...this.curtidas];
    const favoritar = !this.curtida(url);
    this.curtidas = favoritar ? [...this.curtidas, url] : this.curtidas.filter(u => u !== url);
    this.pendentes.set(url, favoritar);this.cdr.markForCheck();
    this.erroSalvar = '';
    try { await this.data.setFavorite(url, favoritar); }
    catch (e) {
      console.error('Favorito:', e);
      this.curtidas = anterior;this.cdr.markForCheck();
      this.erroSalvar = 'Não foi possível salvar o favorito. Confira as regras de favoritos públicos do Firestore.';
    } finally { this.pendentes.delete(url);this.cdr.markForCheck(); }
  }
  async salvarPexels(){
    if(!this.aberta)return;this.salvando=true;this.erroSalvar='';
    try{await this.data.addItem({name:this.busca.trim()||'Inspiração Pexels',description:'Imagem salva do Pexels',imageUrl:this.aberta,source:'pexels'});this.erroSalvar='Peça adicionada ao guarda-roupa!';}
    catch(e){console.error(e);this.erroSalvar='Não foi possível salvar no guarda-roupa.';}finally{this.salvando=false;}
  }
  async salvarNaPasta(){
    const url=this.aberta;if(!url)return;this.salvando=true;this.erroSalvar='';
    try{
      let folderId=this.pastaEscolhida;
      if(!folderId && this.novaPastaNome.trim()){folderId=await this.data.addFolder(this.novaPastaNome.trim());this.novaPastaNome='';}
      if(!folderId){this.erroSalvar='Escolha uma pasta ou crie uma nova.';return;}
      await this.data.salvarNaPasta(folderId,{name:this.busca.trim()||'Inspiração Pexels',description:'Inspiração salva do Pexels',imageUrl:url,source:'pexels'});
      this.erroSalvar='Imagem salva na pasta!';this.mostrarPastas=false;
    }catch(e){console.error(e);this.erroSalvar='Não foi possível salvar na pasta. Verifique as regras do Firestore.';}finally{this.salvando=false;}
  }
}
