import { authGuard } from './services/auth.guard';
import { NgModule } from "@angular/core";
import { PreloadAllModules, RouterModule, Routes } from "@angular/router";

const routes: Routes = [
  { path: "ajuda", canActivate: [authGuard], loadChildren: () => import("./ajuda/ajuda.module").then(m => m.AjudaPageModule) },
  { path: 'legal/:tipo', loadChildren:()=>import('./legal/legal.module').then(m=>m.LegalPageModule) },
  { path: "chat", canActivate: [authGuard], loadChildren: () => import("./chat/chat.module").then(m => m.ChatPageModule) },
  {
    path: "tabs", canActivate: [authGuard],
    loadChildren: () =>
      import("./tabs/tabs.module").then((m) => m.TabsPageModule),
  },
  {
    path: "item-detail", canActivate: [authGuard],
    loadChildren: () =>
      import("./pages/pages-detail/pages-detail.module").then(
        (m) => m.PagesDetailPageModule,
      ),
  },
  {
    path: "item-detail/:id", canActivate: [authGuard],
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
    path: "calendario", canActivate: [authGuard],
    loadChildren: () =>
      import("./calendario/calendario.module").then(
        (m) => m.CalendarioPageModule,
      ),
  },
  {
    path: "premium", canActivate: [authGuard],
    loadChildren: () =>
      import("./premium/premium.module").then((m) => m.PremiumPageModule),
  },
  {
    path: "pecas-sem-uso", canActivate: [authGuard],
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
  { path: "cadastro", loadChildren: () => import("./pages/cadastro/cadastro.module").then(m => m.CadastroPageModule) },
  {
    path: "login",
    loadChildren: () =>
      import("./pages/login/login.module").then((m) => m.LoginPageModule),
  },

  {
    path: "adicionar-peca", canActivate: [authGuard],
    loadChildren: () =>
      import("./adicionar-peca/adicionar-peca.module").then(
        (m) => m.AdicionarPecaPageModule,
      ),
  },
  {
    path: "home", canActivate: [authGuard],
    loadChildren: () =>
      import("./home/home.module").then((m) => m.HomePageModule),
  },
  {
    path: "historico", canActivate: [authGuard],
    loadChildren: () =>
      import("./historico/historico.module").then((m) => m.HistoricoPageModule),
  },
  {
  path: 'pasta-looks/:id', canActivate: [authGuard],
  loadChildren: () => import('./pasta-looks/pasta-looks.module').then(m => m.PastaLooksPageModule)
},
{
  path: 'doacoes', canActivate: [authGuard],
  loadChildren: () => import('./doacoes/doacoes.module').then(m => m.DoacoesPageModule)
},
{
  path: 'editar-perfil', canActivate: [authGuard],
  loadChildren: () => import('./configuracoes/configuracoes.module').then(m => m.ConfiguracoesPageModule)
},
{
  path: 'configuracoes', canActivate: [authGuard],
  loadChildren: () => import('./configuracoes/configuracoes.module').then(m => m.ConfiguracoesPageModule)
},
{
  path: 'tema', canActivate: [authGuard],
  loadChildren: () => import('./tema/tema.module').then(m => m.TemaPageModule)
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
