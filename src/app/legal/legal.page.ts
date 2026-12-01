import { Component, ChangeDetectorRef, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { Location } from '@angular/common';
import { addIcons } from 'ionicons';
import { arrowBackOutline } from 'ionicons/icons';
import { TERMOS, PRIVACIDADE } from './legal-textos';
@Component({selector:'app-legal',templateUrl:'./legal.page.html',styleUrls:['./legal.page.scss'],standalone:false})
export class LegalPage implements OnInit,OnDestroy {
  titulo='Termos de uso'; paragrafos=TERMOS; private sub?:Subscription;
  constructor(private route:ActivatedRoute,private location:Location,private cdr:ChangeDetectorRef){addIcons({arrowBackOutline});}
  ngOnInit(){this.sub=(this.route.parent||this.route).paramMap.subscribe(p=>{const priv=p.get('tipo')==='privacidade';this.titulo=priv?'Política de privacidade':'Termos de uso';this.paragrafos=priv?PRIVACIDADE:TERMOS;this.cdr.markForCheck();});}
  ngOnDestroy(){this.sub?.unsubscribe();}
  voltar(){this.location.back();}
}
