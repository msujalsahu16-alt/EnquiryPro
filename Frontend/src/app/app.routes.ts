
import { Routes } from '@angular/router';

import { Dashboard } from './components/dashboard/dashboard';
import { Services } from './components/services/services';
import { Enquiries } from './components/enquiries/enquiries';
import { Login } from './components/login/login';
import { Layout } from './components/layout/layout';
import { StaffManagement } from './components/staff-management/staff-management';

import { authGuard } from './guards/auth.guard';
import { adminGuard } from './guards/admin.guard';

export const routes: Routes = [

  {
    path: 'login',
    component: Login
  },

  {
    path: '',
    component: Layout,
    canActivate: [authGuard],
    children: [

      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },

      { path: 'dashboard', component: Dashboard },

      { path: 'services', component: Services },

      { path: 'enquiries', component: Enquiries },

      {
        path: 'staff-management',
        component: StaffManagement,
        canActivate: [adminGuard]
      }

    ]
  },

  { path: '**', redirectTo: '' }

];
