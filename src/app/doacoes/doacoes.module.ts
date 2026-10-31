import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonIcon } from '@ionic/angular';

import { DoacoesPage } from './doacoes.page';
import { DoacoesPageRoutingModule } from './doacoes-routing.module';

@NgModule({
  imports: [CommonModule, FormsModule, DoacoesPageRoutingModule, IonContent, IonIcon],
  declarations: [DoacoesPage]
})
export class DoacoesPageModule {}