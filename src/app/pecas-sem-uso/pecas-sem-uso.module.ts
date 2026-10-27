import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular/lazy';

import { PecasSemUsoPageRoutingModule } from './pecas-sem-uso-routing.module';

import { PecasSemUsoPage } from './pecas-sem-uso.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    PecasSemUsoPageRoutingModule
  ],
  declarations: [PecasSemUsoPage]
})
export class PecasSemUsoPageModule {}
