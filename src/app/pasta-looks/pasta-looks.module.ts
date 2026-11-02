
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonIcon } from '@ionic/angular';

import { PastaLooksPage } from './pasta-looks.page';
import { PastaLooksPageRoutingModule } from './pasta-looks-routing.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    PastaLooksPageRoutingModule,
    IonContent,
    IonIcon
  ],
  declarations: [PastaLooksPage]
})
export class PastaLooksPageModule {}
