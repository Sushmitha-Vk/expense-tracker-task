import { Routes } from '@angular/router';

/**
 * TODO (you implement): add your feature routes.
 * The home route is wired so you can confirm the app talks to your API.
 *
 * Add a LIST route and a LAZY-LOADED detail route, e.g.:
 *   { path: 'items', loadComponent: () => import('./features/items/item-list').then(m => m.ItemList) },
 *   { path: 'items/:id', loadComponent: () => import('./features/items/item-detail').then(m => m.ItemDetail) },
 */
export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/home/home').then((m) => m.Home),
  },
  // TODO: your list + detail routes here
  { path: '**', redirectTo: '' },
];
