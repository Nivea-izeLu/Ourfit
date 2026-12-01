import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { Location } from '@angular/common';
import { Subscription } from 'rxjs';
import { addIcons } from 'ionicons';
import { arrowBack, chevronBack, chevronForward, add } from 'ionicons/icons';
import { DataService, CalendarEvent, Item } from '../services/data';
import { AuthService } from '../services/auth.service';
@Component({selector:'app-calendario',templateUrl:'./calendario.page.html',styleUrls:['./calendario.page.scss'],standalone:false})
export class CalendarioPage implements OnInit, OnDestroy {
  semana=['D','S','T','Q','Q','S','S'];
  mesAtual=new Date(new Date().getFullYear(),new Date().getMonth(),1);
  selecionado=this.formatDate(new Date());
  eventos:CalendarEvent[]=[];erro=''; private authSub?:Subscription;private eventSub?:Subscription;
  constructor(private location:Location,private data:DataService,private auth:AuthService,private cdr:ChangeDetectorRef){addIcons({arrowBack,chevronBack,chevronForward,add});}
  roupas:Item[]=[]; escolhidas:string[]=[]; editando=false; titulo=''; horario='09:00'; salvando=false; private roupasSub?:Subscription;
  alternar(id:string){this.escolhidas=this.escolhidas.includes(id)?this.escolhidas.filter(x=>x!==id):[...this.escolhidas,id];}
  abrirEditor(){this.titulo='';this.horario='09:00';this.escolhidas=[];this.erro='';this.editando=true;}
  async salvar(){if(this.salvando)return;const title=this.titulo.trim()||'Look planejado';if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(this.horario)){this.erro='Horário inválido.';return;}if(!this.titulo.trim()&&!this.escolhidas.length){this.erro='Informe um compromisso ou escolha roupas.';return;}this.salvando=true;this.erro='';try{await this.data.addEvent({title,date:this.selecionado,time:this.horario,roupas:this.roupas.filter(r=>r.id&&this.escolhidas.includes(r.id)).map(r=>({id:r.id!,name:r.name,imageUrl:r.imageUrl||''}))});this.editando=false;}catch(e){console.error(e);this.erro='Não foi possível salvar.';}finally{this.salvando=false;this.cdr.markForCheck();}}
  ngOnInit(){this.authSub=this.auth.usuario$.subscribe(u=>{this.eventSub?.unsubscribe();this.roupasSub?.unsubscribe();this.roupas=[];this.escolhidas=[];this.editando=false;this.eventos=[];if(!u)return;const uid=u.uid;this.roupasSub=this.data.getItems().subscribe({next:items=>{if(this.auth.usuario?.uid===uid)this.roupas=items;this.cdr.markForCheck();},error:()=>{this.erro="Não foi possível carregar as roupas.";this.cdr.markForCheck();}});this.eventSub=this.data.getEvents().subscribe({next:events=>{if(this.auth.usuario?.uid===uid)this.eventos=events;this.cdr.markForCheck();},error:e=>{console.error(e);this.erro='Não foi possível carregar eventos. Confira as regras do Firestore.';}});});}
  ngOnDestroy(){this.roupasSub?.unsubscribe();this.authSub?.unsubscribe();this.eventSub?.unsubscribe();}
  get tituloMes(){return this.mesAtual.toLocaleDateString('pt-BR',{month:'long',year:'numeric'});}
  get dias():(number|null)[]{const y=this.mesAtual.getFullYear(),m=this.mesAtual.getMonth(),n=new Date(y,m+1,0).getDate();return [...Array(this.mesAtual.getDay()).fill(null),...Array.from({length:n},(_,i)=>i+1)];}
  formatDate(d:Date){const y=d.getFullYear(),m=String(d.getMonth()+1).padStart(2,'0'),day=String(d.getDate()).padStart(2,'0');return `${y}-${m}-${day}`;}
  diaIso(d:number|null){return d ? this.formatDate(new Date(this.mesAtual.getFullYear(),this.mesAtual.getMonth(),d)) : '';}
  escolher(d:number|null){if(d){this.selecionado=this.diaIso(d);this.editando=false;}}
  mudarMes(n:number){this.editando=false;this.mesAtual=new Date(this.mesAtual.getFullYear(),this.mesAtual.getMonth()+n,1);this.selecionado=this.diaIso(1);}
  temEvento(d:number|null){return !!d && this.eventos.some(e=>e.date===this.diaIso(d));}
  get eventosDia(){return this.eventos.filter(e=>e.date===this.selecionado).sort((a,b)=>a.time.localeCompare(b.time));}
  async novoEvento(){const title=prompt('Nome do compromisso:')?.trim();if(!title)return;const time=prompt('Horário (HH:MM):','09:00')?.trim()||'09:00';if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)){this.erro='Horário inválido. Use HH:MM.';return;}this.erro='';try{await this.data.addEvent({title,date:this.selecionado,time});}catch(e){console.error(e);this.erro='Não foi possível salvar o compromisso.';}}
  async excluir(e:CalendarEvent){if(!e.id||!confirm(`Excluir "${e.title}"?`))return;try{await this.data.deleteEvent(e.id);}catch(err){console.error(err);this.erro='Não foi possível excluir o compromisso.';}}
  voltar(){this.location.back();}
}
