import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent } from '@ionic/angular';

import { AdicionarPecaPage } from './adicionar-peca.page';
import { AdicionarPecaPageRoutingModule } from './adicionar-peca-routing.module';

@NgModule({
  imports: [CommonModule, FormsModule, AdicionarPecaPageRoutingModule, IonContent],
  declarations: [AdicionarPecaPage]
})
export class AdicionarPecaPageModule {}