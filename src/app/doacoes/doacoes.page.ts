import { Component, ChangeDetectorRef, ElementRef, ViewChild, OnDestroy } from '@angular/core';
import * as L from 'leaflet';
import { firstValueFrom, timeout } from 'rxjs';
import { NovidadesService, Brecho } from '../services/novidades.service';
import { Router } from '@angular/router';
import { addIcons } from 'ionicons';
import {
  locationOutline, timeOutline, searchOutline, leafOutline,
  heartOutline, storefrontOutline, checkmarkOutline, arrowBackOutline
} from 'ionicons/icons';

@Component({
  selector: 'app-doacoes',
  templateUrl: 'doacoes.page.html',
  styleUrls: ['doacoes.page.scss'],
  standalone: false,
})
export class DoacoesPage implements OnDestroy {
  modo: 'lista' | 'selecionar' = 'lista';
  cep = '';
  carregando = false; pesquisou = false; erro = ''; localidade = ''; parcial = false;
  center?: {latitude:number;longitude:number};
  selecionado?: string;
  private mapa?: L.Map;
  private marcadores = new Map<string,L.Marker>();
  private frame?: number;
  @ViewChild('mapaBrechos') set mapaElemento(ref: ElementRef<HTMLDivElement> | undefined) {
    this.limparMapa();
    if (ref && this.center) this.frame = requestAnimationFrame(()=>this.criarMapa(ref.nativeElement));
  }
  private versao = 0;

  // Locais de doação demonstrativos removidos: não exibir endereços fictícios.
  locais: Brecho[] = [];
  pecas: {id:number;nome:string;cat:string;img:string}[] = [];

  selecionadas: number[] = [];
  confirmando = false;
  sucesso = false;

  constructor(private router: Router, private api:NovidadesService, private cdr:ChangeDetectorRef) {
    addIcons({
      locationOutline, timeOutline, searchOutline, leafOutline,
      heartOutline, storefrontOutline, checkmarkOutline, arrowBackOutline
    });
  }

  private limparMapa() {
    if (this.frame !== undefined) cancelAnimationFrame(this.frame);
    this.frame=undefined; this.mapa?.remove(); this.mapa=undefined; this.marcadores.clear();
  }
  ngOnDestroy(){this.versao++;this.limparMapa();}
  ionViewWillLeave(){this.versao++;this.carregando=false;this.locais=[];this.center=undefined;this.localidade='';this.pesquisou=false;this.parcial=false;this.erro='';this.limparMapa();}
  formatarCep(valor:string) { const d=valor.replace(/\D/g,'').slice(0,8); this.cep=d.length>5?d.slice(0,5)+'-'+d.slice(5):d; }
  googleMapsUrl(local: Brecho): string {
    const query = local.end && /\d/.test(local.end)
      ? `${local.nome}, ${local.end}, Brasil`
      : `${local.nome}, ${local.end || this.localidade}, Brasil`;
    return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(query);
  }
  async buscarBrechos(){
    if(this.carregando)return;
    this.erro='';this.locais=[];this.center=undefined;this.localidade='';this.pesquisou=false;this.parcial=false;this.selecionado=undefined;this.limparMapa();
    if(!/^\d{5}-?\d{3}$/.test(this.cep.trim())){this.erro='Informe um CEP válido de 8 dígitos.';return;}
    const v=++this.versao;this.carregando=true;this.cdr.markForCheck();
    try{
      const result=await firstValueFrom(this.api.brechos(this.cep.trim()).pipe(timeout(45000)));
      if(v!==this.versao)return;
      this.locais=result.locais;this.localidade=result.localidade;this.parcial=!!result.parcial;this.pesquisou=true;
      this.center=result.center;
    }catch(e:unknown){if(v===this.versao)this.erro=(e as {error?:{error?:string}}).error?.error||'A busca demorou demais ou a conexão falhou. Tente novamente.';}
    finally{if(v===this.versao){this.carregando=false;this.cdr.markForCheck();}}
  }
  private criarMapa(el:HTMLDivElement){
    if(!this.center || !el.isConnected)return;
    const centro:L.LatLngTuple=[this.center.latitude,this.center.longitude];
    const map=L.map(el,{scrollWheelZoom:false,zoomControl:true}).setView(centro,14);
    this.mapa=map;
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'}).addTo(map);
    L.circleMarker(centro,{radius:8,color:'#fff',weight:3,fillColor:'#2563eb',fillOpacity:1}).addTo(map).bindTooltip('Região do CEP informado');
    const bounds=L.latLngBounds([centro]);
    this.locais.forEach((local,i)=>{
      const pos:L.LatLngTuple=[local.latitude,local.longitude]; bounds.extend(pos);
      const icon=L.divIcon({className:'ourfit-map-pin',html:`<span style="display:grid;place-items:center;width:30px;height:30px;background:#087f5b;color:white;border:2px solid white;border-radius:50%;font:bold 13px sans-serif;box-shadow:0 2px 6px #0005">${i+1}</span>`,iconSize:[30,30],iconAnchor:[15,15]});
      const marker=L.marker(pos,{icon,title:local.nome,alt:local.nome}).addTo(map);
      const label=document.createElement('div');label.textContent=local.nome;marker.bindTooltip(label);
      marker.on('click',()=>{this.selecionado=local.id;this.cdr.markForCheck();});this.marcadores.set(local.id,marker);
    });
    map.invalidateSize();if(this.locais.length) map.fitBounds(bounds,{padding:[35,35],maxZoom:15});
  }
  destacar(local:Brecho){
    this.selecionado=local.id;
    this.mapa?.setView([local.latitude,local.longitude],16);
    this.marcadores.get(local.id)?.openTooltip();
    this.mapa?.getContainer().scrollIntoView({behavior:'smooth',block:'nearest'});
  }

  img(id: string) {
    return `https://images.unsplash.com/photo-${id}?w=400&h=350&fit=crop&auto=format&q=80`;
  }

  voltar() {
    if (this.modo === 'selecionar') {
      this.modo = 'lista';
    } else {
      this.router.navigateByUrl('/tabs/tab5');
    }
  }

  alternar(id: number) {
    this.selecionadas = this.selecionadas.includes(id)
      ? this.selecionadas.filter(x => x !== id)
      : [...this.selecionadas, id];
  }

  confirmar() {
    this.confirmando = false;
    this.sucesso = true;
    setTimeout(() => {
      this.sucesso = false;
      this.selecionadas = [];
      this.modo = 'lista';
    }, 3000);
  }
}