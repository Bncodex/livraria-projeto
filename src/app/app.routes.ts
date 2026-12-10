import { Routes } from '@angular/router';
import { adminGuard } from './core/guards/admin.guard';
import { authGuard } from './core/guards/auth.guard';


export const routes: Routes = [
  
    {
    path: '',
    loadComponent: () => import('./features/home/home/home').then((m) => m.Home),
  },

  {
    path: 'comprar',
    loadComponent: () => import('./features/comprar/compras/compras').then((m) => m.Compras),
    canActivate: [authGuard],
  },

   
  {
    path: 'sobre-nos',
    loadComponent: () => import('./features/sobre-nos/sobre-nos/sobre-nos').then(m => m.SobreNosComponent),
  },

  {
    path: 'checkout',
    loadComponent: () => import('./features/checkout/checkout').then((m) => m.Checkout),
    canActivate: [authGuard],
  },
  {
    path: 'pedidos',
    loadComponent: () => import('./features/pedidos/pedidos').then((m) => m.Pedidos),
    canActivate: [authGuard],
  },
  {
    path: 'admin/livros',
    loadComponent: () =>
      import('./features/admin/admin-livros/admin-livros').then((m) => m.AdminLivros),
    canActivate: [adminGuard],
  },
  {
    path: 'perfil',
    loadComponent: () => import('./features/perfil/perfil').then((m) => m.Perfil),
    canActivate: [authGuard],
  },
  {
    path: 'alterar-senha',
    redirectTo: 'perfil',
    pathMatch: 'full',
  },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login').then((m) => m.Login),
  },
  {
    path: '**',
    loadComponent: () => import('./features/pagina-nao-encontrada/pagina-nao-encontrada').then((m) => m.PaginaNaoEncontrada),
  },
];
