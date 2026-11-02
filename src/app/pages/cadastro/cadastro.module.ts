
import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { IonContent, IonIcon } from '@ionic/angular';

import { CadastroPage } from './cadastro.page';

@NgModule({
  declarations: [CadastroPage],
  imports: [
    CommonModule,
    FormsModule,
    IonContent, IonIcon,
    RouterModule.forChild([
      {
        path: '',
        component: CadastroPage
      }
    ])
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class CadastroPageModule {}
