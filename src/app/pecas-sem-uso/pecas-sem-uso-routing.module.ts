import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { PecasSemUsoPage } from './pecas-sem-uso.page';

const routes: Routes = [
  {
    path: '',
    component: PecasSemUsoPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PecasSemUsoPageRoutingModule {}
