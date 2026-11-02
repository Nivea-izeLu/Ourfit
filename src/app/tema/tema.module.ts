import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonIcon } from '@ionic/angular';

import { TemaPage } from './tema.page';
import { TemaPageRoutingModule } from './tema-routing.module';

@NgModule({
  imports: [CommonModule, FormsModule, TemaPageRoutingModule, IonContent, IonIcon],
  declarations: [TemaPage]
})
export class TemaPageModule {}