import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { PastaLooksPage } from "./pasta-looks.page";

const routes: Routes = [{ path: "", component: PastaLooksPage }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PastaLooksPageRoutingModule {}
