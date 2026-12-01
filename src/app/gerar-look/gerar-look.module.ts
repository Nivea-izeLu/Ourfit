import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { IonContent, IonIcon } from '@ionic/angular';
import { GerarLookPage } from './gerar-look.page';
@NgModule({imports:[CommonModule,FormsModule,IonContent,IonIcon,RouterModule.forChild([{path:'',component:GerarLookPage}])],declarations:[GerarLookPage]})
export class GerarLookPageModule {}
