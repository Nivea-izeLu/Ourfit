import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonIcon } from '@ionic/angular';

import { ConfiguracoesPage } from './configuracoes.page';
import { ConfiguracoesPageRoutingModule } from './configuracoes-routing.module';

@NgModule({
  imports: [CommonModule, FormsModule, ConfiguracoesPageRoutingModule, IonContent, IonIcon],
  declarations: [ConfiguracoesPage]
})
export class ConfiguracoesPageModule {}