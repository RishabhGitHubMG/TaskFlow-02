import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login';
import { LayoutComponent } from './layout/layout';
import { DashboardComponent } from './pages/dashboard';
import { MyTasksComponent } from './pages/my-tasks';
import { NotificationsComponent } from './pages/notifications';
import { ProfileComponent } from './pages/profile';
import { SettingsComponent } from './pages/settings';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/dashboard',
    pathMatch: 'full',
  },
  {
    path: 'login',
    component: LoginComponent,
  },
  {
    path: '',
    component: LayoutComponent,
    children: [
      {
        path: 'dashboard',
        component: DashboardComponent,
      },
      {
        path: 'my-tasks',
        component: MyTasksComponent,
      },
      {
        path: 'notifications',
        component: NotificationsComponent,
      },
      {
        path: 'profile',
        component: ProfileComponent,
      },
      {
        path: 'settings',
        component: SettingsComponent,
      },
    ],
  },
];
