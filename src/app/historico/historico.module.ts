import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent } from '@ionic/angular';

import { HistoricoPage } from './historico.page';
import { HistoricoPageRoutingModule } from './historico-routing.module';

@NgModule({
  imports: [CommonModule, FormsModule, HistoricoPageRoutingModule, IonContent],
  declarations: [HistoricoPage]
})
export class HistoricoPageModule {}