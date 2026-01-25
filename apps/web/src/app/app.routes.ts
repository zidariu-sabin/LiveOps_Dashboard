import { Routes } from '@angular/router';
import { MainLayoutComponent } from './core/layout/main-layout.component';
import { LoginComponent } from './features/auth/login.component';
import { IncidentListComponent } from './features/incidents/incident-list.component';
import { IncidentDetailComponent } from './features/incidents/incident-detail.component';
import { RunbookListComponent } from './features/runbooks/runbook-list.component';
import { RunbookDetailComponent } from './features/runbooks/runbook-detail.component';
import { authGuard } from './core/guards/auth.guard';

import { pendingChangesGuard } from './core/guards/pending-changes.guard';

export const routes: Routes = [
  {
    path: 'login',
    component: LoginComponent
  },
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: '',
        redirectTo: 'incidents',
        pathMatch: 'full'
      },
      {
        path: 'incidents',
        component: IncidentListComponent
      },
      {
        path: 'incidents/:id',
        component: IncidentDetailComponent,
        canDeactivate: [pendingChangesGuard]
      },
      {
        path: 'runbooks',
        component: RunbookListComponent
      },
      {
        path: 'runbooks/:id',
        component: RunbookDetailComponent,
        canDeactivate: [pendingChangesGuard]
      }
    ]
  },
  {
    path: '**',
    redirectTo: 'login'
  }
];
