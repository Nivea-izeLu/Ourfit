import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DoacoesPage } from './doacoes.page';

const routes: Routes = [
  { path: '', component: DoacoesPage }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DoacoesPageRoutingModule {}