import { Routes } from '@angular/router';
import { authGuard } from './infrastructure/helpers/auth.guard';

export const routes: Routes = [
  {
    path: 'auth',
    loadChildren: () => import('./presentation/auth/auth.routes').then((m) => m.AUTH_ROUTES),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./presentation/shell/shell.component').then((m) => m.ShellComponent),
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./presentation/dashboard/pages/dashboard-page/dashboard-page.component').then(
            (m) => m.DashboardPageComponent
          ),
      },
      {
        path: 'settings',
        loadComponent: () =>
          import('./presentation/settings/pages/settings-page/settings-page.component').then(
            (m) => m.SettingsPageComponent
          ),
      },
      {
        path: 'movements',
        loadComponent: () =>
          import('./presentation/movements/pages/movements-page/movements-page.component').then(
            (m) => m.MovementsPageComponent
          ),
      },
      {
        path: 'contacts',
        loadComponent: () =>
          import('./presentation/contacts/pages/contacts-page/contacts-page.component').then(
            (m) => m.ContactsPageComponent
          ),
      },
      {
        path: 'loans',
        loadComponent: () =>
          import('./presentation/loans/pages/loans-page/loans-page.component').then(
            (m) => m.LoansPageComponent
          ),
      },
      {
        path: 'budgets',
        loadComponent: () =>
          import('./presentation/budgets/pages/budgets-page/budgets-page.component').then(
            (m) => m.BudgetsPageComponent
          ),
      },
      {
        path: 'reports',
        loadComponent: () =>
          import('./presentation/reports/pages/reports-page/reports-page.component').then(
            (m) => m.ReportsPageComponent
          ),
      },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
    ],
  },
  { path: '**', redirectTo: 'auth/login' },
];
