import { Component, OnInit, OnDestroy } from '@angular/core';
import { Location } from '@angular/common';
import { Subscription } from 'rxjs';
import { addIcons } from 'ionicons';
import { arrowBack, chevronBack, chevronForward, add } from 'ionicons/icons';
import { DataService, CalendarEvent } from '../services/data';
import { AuthService } from '../services/auth.service';
@Component({selector:'app-calendario',templateUrl:'./calendario.page.html',styleUrls:['./calendario.page.scss'],standalone:false})
export class CalendarioPage implements OnInit, OnDestroy {
  semana=['D','S','T','Q','Q','S','S'];
  mesAtual=new Date(new Date().getFullYear(),new Date().getMonth(),1);
  selecionado=this.formatDate(new Date());
  eventos:CalendarEvent[]=[];erro=''; private authSub?:Subscription;private eventSub?:Subscription;
  constructor(private location:Location,private data:DataService,private auth:AuthService){addIcons({arrowBack,chevronBack,chevronForward,add});}
  ngOnInit(){this.authSub=this.auth.usuario$.subscribe(u=>{this.eventSub?.unsubscribe();this.eventos=[];if(!u)return;const uid=u.uid;this.eventSub=this.data.getEvents().subscribe({next:events=>{if(this.auth.usuario?.uid===uid)this.eventos=events;},error:e=>{console.error(e);this.erro='Não foi possível carregar eventos. Confira as regras do Firestore.';}});});}
  ngOnDestroy(){this.authSub?.unsubscribe();this.eventSub?.unsubscribe();}
  get tituloMes(){return this.mesAtual.toLocaleDateString('pt-BR',{month:'long',year:'numeric'});}
  get dias():(number|null)[]{const y=this.mesAtual.getFullYear(),m=this.mesAtual.getMonth(),n=new Date(y,m+1,0).getDate();return [...Array(this.mesAtual.getDay()).fill(null),...Array.from({length:n},(_,i)=>i+1)];}
  formatDate(d:Date){const y=d.getFullYear(),m=String(d.getMonth()+1).padStart(2,'0'),day=String(d.getDate()).padStart(2,'0');return `${y}-${m}-${day}`;}
  diaIso(d:number|null){return d ? this.formatDate(new Date(this.mesAtual.getFullYear(),this.mesAtual.getMonth(),d)) : '';}
  escolher(d:number|null){if(d)this.selecionado=this.diaIso(d);}
  mudarMes(n:number){this.mesAtual=new Date(this.mesAtual.getFullYear(),this.mesAtual.getMonth()+n,1);this.selecionado=this.diaIso(1);}
  temEvento(d:number|null){return !!d && this.eventos.some(e=>e.date===this.diaIso(d));}
  get eventosDia(){return this.eventos.filter(e=>e.date===this.selecionado).sort((a,b)=>a.time.localeCompare(b.time));}
  async novoEvento(){const title=prompt('Nome do compromisso:')?.trim();if(!title)return;const time=prompt('Horário (HH:MM):','09:00')?.trim()||'09:00';if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)){this.erro='Horário inválido. Use HH:MM.';return;}this.erro='';try{await this.data.addEvent({title,date:this.selecionado,time});}catch(e){console.error(e);this.erro='Não foi possível salvar o compromisso.';}}
  async excluir(e:CalendarEvent){if(!e.id||!confirm(`Excluir "${e.title}"?`))return;try{await this.data.deleteEvent(e.id);}catch(err){console.error(err);this.erro='Não foi possível excluir o compromisso.';}}
  voltar(){this.location.back();}
}
