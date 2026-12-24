import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'expenses',
    pathMatch: 'full',
  },
  {
    path: 'expenses/:id',
    loadComponent: () =>
      import('./features/expenses/expense-details')
        .then(m => m.ExpenseDetail),
  },
  {
    path: 'expenses',
    loadComponent: () =>
      import('./features/expenses/expense-list')
        .then(m => m.ExpenseList),
  },
  {
    path: '**',
    redirectTo: 'expenses',
  },
];