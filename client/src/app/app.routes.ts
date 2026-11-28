import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/guards';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/home.component').then((module) => module.HomeComponent),
    title: 'FitGear | Find your next favorite'
  },
  {
    path: 'equipment',
    loadComponent: () => import('./pages/equipment-list.component').then((module) => module.EquipmentListComponent),
    title: 'Shop equipment | FitGear'
  },
  {
    path: 'contact',
    loadComponent: () => import('./pages/contact.component').then((module) => module.ContactComponent),
    title: 'Contact | FitGear'
  },
  {
    path: 'equipment/new',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/equipment-form.component').then((module) => module.EquipmentFormComponent),
    title: 'List equipment | FitGear'
  },
  {
    path: 'equipment/:id/edit',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/equipment-form.component').then((module) => module.EquipmentFormComponent),
    title: 'Edit listing | FitGear'
  },
  {
    path: 'equipment/:id',
    loadComponent: () => import('./pages/equipment-details.component').then((module) => module.EquipmentDetailsComponent),
    title: 'Equipment details | FitGear'
  },
  {
    path: 'login',
    canActivate: [guestGuard],
    data: { mode: 'login' },
    loadComponent: () => import('./pages/auth.component').then((module) => module.AuthComponent),
    title: 'Log in | FitGear'
  },
  {
    path: 'register',
    canActivate: [guestGuard],
    data: { mode: 'register' },
    loadComponent: () => import('./pages/auth.component').then((module) => module.AuthComponent),
    title: 'Create account | FitGear'
  },
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/dashboard.component').then((module) => module.DashboardComponent),
    title: 'My listings | FitGear'
  },
  { path: '**', redirectTo: '' }
];
