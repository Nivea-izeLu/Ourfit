import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AdicionarPecaPage } from './adicionar-peca.page';

const routes: Routes = [
  { path: '', component: AdicionarPecaPage }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AdicionarPecaPageRoutingModule {}