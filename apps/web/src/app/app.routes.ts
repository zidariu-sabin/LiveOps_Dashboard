import { Routes } from '@angular/router';
import { MainLayoutComponent } from './core/layout/main-layout.component';
import { LoginComponent } from './features/auth/login.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { IncidentListComponent } from './features/incidents/incident-list.component';
import { IncidentDetailComponent } from './features/incidents/incident-detail.component';
import { RunbookListComponent } from './features/runbooks/runbook-list.component';
import { RunbookDetailComponent } from './features/runbooks/runbook-detail.component';

export const routes: Routes = [
  {
    path: '',
    component: LoginComponent
  },
  {
    path: '',
    component: MainLayoutComponent,
    children: [
      {
        path: 'dashboard',
        component: DashboardComponent
      },
      {
        path: 'incidents',
        component: IncidentListComponent
      },
      {
        path: 'incidents/:id',
        component: IncidentDetailComponent
      },
      {
        path: 'runbooks',
        component: RunbookListComponent
      },
      {
        path: 'runbooks/:id',
        component: RunbookDetailComponent
      }
    ]
  },
  {
    path: '**',
    redirectTo: ''
  }
];