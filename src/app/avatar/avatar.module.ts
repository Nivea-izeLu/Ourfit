import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonIcon } from '@ionic/angular';

import { AvatarPage } from './avatar.page';
import { AvatarPageRoutingModule } from './avatar-routing.module';

@NgModule({
  imports: [CommonModule, FormsModule, AvatarPageRoutingModule, IonContent, IonIcon],
  declarations: [AvatarPage]
})
export class AvatarPageModule {}