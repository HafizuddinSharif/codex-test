import { Routes } from '@angular/router';
import { transactionsRoutes } from './features/transactions/transactions.routes';

export const routes: Routes = [
  { path: '', redirectTo: 'transactions', pathMatch: 'full' },
  ...transactionsRoutes,
  { path: '**', redirectTo: 'transactions' }
];
