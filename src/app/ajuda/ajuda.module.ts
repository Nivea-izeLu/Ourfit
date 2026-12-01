import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { IonContent } from '@ionic/angular';
import { AjudaPage } from './ajuda.page';
@NgModule({imports:[CommonModule,IonContent,RouterModule.forChild([{path:'',component:AjudaPage}])],declarations:[AjudaPage]})
export class AjudaPageModule {}
