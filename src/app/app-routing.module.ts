import { NgModule } from "@angular/core";
import { PreloadAllModules, RouterModule, Routes } from "@angular/router";

const routes: Routes = [
  {
    path: "tabs",
    loadChildren: () =>
      import("./tabs/tabs.module").then((m) => m.TabsPageModule),
  },
  {
    path: "item-detail",
    loadChildren: () =>
      import("./pages/pages-detail/pages-detail.module").then(
        (m) => m.PagesDetailPageModule,
      ),
  },
  {
    path: "item-detail/:id",
    loadChildren: () =>
      import("./pages/pages-detail/pages-detail.module").then(
        (m) => m.PagesDetailPageModule,
      ),
  },
  {
    path: "",
    redirectTo: "boas-vindas",
    pathMatch: "full",
  },
  {
    path: "calendario",
    loadChildren: () =>
      import("./calendario/calendario.module").then(
        (m) => m.CalendarioPageModule,
      ),
  },
  {
    path: "premium",
    loadChildren: () =>
      import("./premium/premium.module").then((m) => m.PremiumPageModule),
  },
  {
    path: "pecas-sem-uso",
    loadChildren: () =>
      import("./pecas-sem-uso/pecas-sem-uso.module").then(
        (m) => m.PecasSemUsoPageModule,
      ),
  },
  {
    path: "boas-vindas",
    loadChildren: () =>
      import("./pages/boas-vindas/boas-vindas.module").then(
        (m) => m.BoasVindasPageModule,
      ),
  },
  {
    path: "login",
    loadChildren: () =>
      import("./pages/login/login.module").then((m) => m.LoginPageModule),
  },

  {
    path: "adicionar-peca",
    loadChildren: () =>
      import("./adicionar-peca/adicionar-peca.module").then(
        (m) => m.AdicionarPecaPageModule,
      ),
  },
  {
    path: "home",
    loadChildren: () =>
      import("./home/home.module").then((m) => m.HomePageModule),
  },
  {
    path: "historico",
    loadChildren: () =>
      import("./historico/historico.module").then((m) => m.HistoricoPageModule),
  },
  {
  path: 'pasta-looks/:id',
  loadChildren: () => import('./pasta-looks/pasta-looks.module').then(m => m.PastaLooksPageModule)
},
{
  path: 'doacoes',
  loadChildren: () => import('./doacoes/doacoes.module').then(m => m.DoacoesPageModule)
},
{
  path: 'configuracoes',
  loadChildren: () => import('./configuracoes/configuracoes.module').then(m => m.ConfiguracoesPageModule)
},
{
  path: 'tema',
  loadChildren: () => import('./tema/tema.module').then(m => m.TemaPageModule)
},
{
  path: 'avatar',
  loadChildren: () => import('./avatar/avatar.module').then(m => m.AvatarPageModule)
},
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, {
      preloadingStrategy: PreloadAllModules,
    }),
  ],
  exports: [RouterModule],
})
export class AppRoutingModule {}
