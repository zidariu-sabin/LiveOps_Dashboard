import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { AppSidebarComponent } from './app-sidebar.component';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterModule, MatSidenavModule, MatToolbarModule, AppSidebarComponent],
  template: `
    <mat-sidenav-container class="h-screen bg-background text-foreground">
      <mat-sidenav mode="side" opened class="w-64 border-r border-border bg-sidebar-background">
        <app-sidebar></app-sidebar>
      </mat-sidenav>
      
      <mat-sidenav-content class="flex flex-col min-h-screen">
        <!-- Header -->
        <mat-toolbar class="sticky top-0 z-10 border-b border-border bg-background/80 backdrop-blur-sm px-6 !h-14 !min-h-[3.5rem] flex items-center">
           <!-- Breadcrumbs or Title could go here -->
        </mat-toolbar>
        
        <!-- Main Content -->
        <main class="flex-1 p-6 overflow-auto bg-background">
          <router-outlet></router-outlet>
        </main>
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: [`
    :host {
      display: block;
      height: 100vh;
    }
    .mat-drawer-container {
      background-color: var(--color-background);
    }
  `]
})
export class MainLayoutComponent {}