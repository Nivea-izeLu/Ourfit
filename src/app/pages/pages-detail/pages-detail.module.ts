import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonContent } from '@ionic/angular';

import { PagesDetailPageRoutingModule } from './pages-detail-routing.module';

import { PagesDetailPage } from './pages-detail.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonContent,
    PagesDetailPageRoutingModule
  ],
  declarations: [PagesDetailPage]
})
export class PagesDetailPageModule {}
