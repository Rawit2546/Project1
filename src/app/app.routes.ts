import { Routes } from '@angular/router';
import { LoginComponent } from './auth/login/login.component';
import { RegisterComponent } from './auth/register/register.component';
import { MainLayoutComponent } from './layout/main-layout/main-layout.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { QuotationComponent } from './features/quotation/quotation.component';
import { PurchaseOrderComponent } from './features/purchase-order/purchase-order.component';
import { CompanyComponent } from './features/company/company.component';
import { inject } from '@angular/core';
import { AuthService } from './core/services/auth.service';

const authGuard = () => {
  const auth = inject(AuthService);
  if (auth.isLoggedIn()) return true;
  auth.logout();
  return false;
};

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: 'dashboard', component: DashboardComponent },
      { path: 'calendar', loadComponent: () => import('./features/calendar/calendar.component').then(m => m.CalendarComponent) },
      { path: 'quotations', component: QuotationComponent },
      { path: 'purchase-orders', component: PurchaseOrderComponent },
      { path: 'companies', component: CompanyComponent },
      { path: 'products', loadComponent: () => import('./features/product/product.component').then(m => m.ProductComponent) },
      { path: 'settings', loadComponent: () => import('./features/settings/settings.component').then(m => m.SettingsComponent) },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },
  {
    path: 'quotations/:id/print',
    loadComponent: () => import('./features/quotation/quotation-print/quotation-print.component').then(m => m.QuotationPrintComponent),
    canActivate: [authGuard]
  },
  {
    path: 'purchase-orders/:id/print',
    loadComponent: () => import('./features/purchase-order/purchase-order-print/purchase-order-print.component').then(m => m.PurchaseOrderPrintComponent),
    canActivate: [authGuard]
  },
  { path: '**', redirectTo: 'login' }
];
