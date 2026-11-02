import { Injectable } from '@angular/core';
@Injectable({providedIn:'root'}) export class ChatOverlayService { aberto = false; abrir() {this.aberto = true;} fechar() {this.aberto = false;} }
