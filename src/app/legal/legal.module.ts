import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { IonContent, IonIcon } from '@ionic/angular';
import { LegalPage } from './legal.page';
@NgModule({imports:[CommonModule,IonContent,IonIcon,RouterModule.forChild([{path:'',component:LegalPage}])],declarations:[LegalPage]})
export class LegalPageModule {}
