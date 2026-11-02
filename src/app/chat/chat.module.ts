import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonHeader,
  IonToolbar,
  IonButtons,
  IonBackButton,
  IonTitle,
  IonContent,
  IonSpinner,
  IonInput,
  IonButton,
  IonIcon
} from '@ionic/angular';
import { ChatPage } from './chat.page';
import { ChatPageRoutingModule } from './chat-routing.module';

@NgModule({
  declarations: [ChatPage],
  imports: [
    CommonModule,
    FormsModule,
    ChatPageRoutingModule,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonContent,
    IonSpinner,
    IonInput,
    IonButton,
    IonIcon
  ]
})
export class ChatPageModule {}
