import { Routes } from '@angular/router';

import { autenticacaoGuard } from './nucleo/guardas/autenticacao.guard';
import { alteracoesPendentesGuard } from './nucleo/guardas/alteracoes-pendentes.guard';
import { Layout } from './layout/layout';
import { Categorias } from './paginas/categorias/categorias';
import { Entrar } from './paginas/entrar/entrar';
import { FormularioCategoria } from './paginas/formulario-categoria/formulario-categoria';
import { FormularioProduto } from './paginas/formulario-produto/formulario-produto';
import { Produtos } from './paginas/produtos/produtos';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  { path: 'login', component: Entrar },
  {
    path: '',
    component: Layout,
    canActivate: [autenticacaoGuard],
    children: [
      { path: 'produtos', component: Produtos },
      { path: 'produtos/novo', component: FormularioProduto, canDeactivate: [alteracoesPendentesGuard] },
      {
        path: 'produtos/:id/editar',
        component: FormularioProduto,
        canDeactivate: [alteracoesPendentesGuard],
      },
      { path: 'categorias', component: Categorias },
      {
        path: 'categorias/nova',
        component: FormularioCategoria,
        canDeactivate: [alteracoesPendentesGuard],
      },
      {
        path: 'categorias/:id/editar',
        component: FormularioCategoria,
        canDeactivate: [alteracoesPendentesGuard],
      },
    ],
  },
  { path: '**', redirectTo: 'produtos' },
];
