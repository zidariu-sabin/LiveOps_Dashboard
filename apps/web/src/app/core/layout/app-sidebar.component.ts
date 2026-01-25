import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatListModule } from '@angular/material/list';
import { LucideAngularModule, AlertTriangle, LayoutDashboard, BookOpen, LogOut } from 'lucide-angular';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterModule, CommonModule, MatListModule, LucideAngularModule],
  template: `
    <div class="h-full flex flex-col bg-sidebar-background text-sidebar-foreground">
      <!-- Header -->
      <div class="p-4 border-b border-sidebar-border flex items-center gap-3">
        <div class="p-2 rounded-lg bg-primary/10 glow-primary flex items-center justify-center">
          <lucide-icon [name]="AlertTriangle" class="w-5 h-5 text-primary"></lucide-icon>
        </div>
        <div>
          <h2 class="font-semibold text-sm text-foreground">LiveOps</h2>
          <p class="text-xs text-muted-foreground">Operations Dash</p>
        </div>
      </div>

      <!-- Navigation -->
      <mat-nav-list class="flex-1 pt-2">
        <a mat-list-item routerLink="/dashboard" routerLinkActive="!bg-sidebar-accent !text-primary" class="mx-2 rounded-md transition-colors hover:bg-sidebar-accent">
          <div class="flex items-center gap-3">
            <lucide-icon [name]="LayoutDashboard" class="w-4 h-4"></lucide-icon>
            <span class="text-sm font-medium">Dashboard</span>
          </div>
        </a>
        <a mat-list-item routerLink="/incidents" routerLinkActive="!bg-sidebar-accent !text-primary" class="mx-2 rounded-md transition-colors hover:bg-sidebar-accent">
          <div class="flex items-center gap-3">
            <lucide-icon [name]="AlertTriangle" class="w-4 h-4"></lucide-icon>
            <span class="text-sm font-medium">Incidents</span>
          </div>
        </a>
        <a mat-list-item routerLink="/runbooks" routerLinkActive="!bg-sidebar-accent !text-primary" class="mx-2 rounded-md transition-colors hover:bg-sidebar-accent">
          <div class="flex items-center gap-3">
            <lucide-icon [name]="BookOpen" class="w-4 h-4"></lucide-icon>
            <span class="text-sm font-medium">Runbooks</span>
          </div>
        </a>
      </mat-nav-list>

      <!-- Footer -->
      <div class="p-4 border-t border-sidebar-border">
        <button class="w-full flex items-center gap-3 px-4 py-2 rounded-md hover:bg-sidebar-accent transition-colors text-sm font-medium text-muted-foreground hover:text-foreground">
          <lucide-icon [name]="LogOut" class="w-4 h-4"></lucide-icon>
          Sign Out
        </button>
      </div>
    </div>
  `,
  styles: [`
    /* Override Material List Item styles to fit the design */
    :host ::ng-deep .mat-mdc-list-item-interactive:hover {
      background-color: transparent; /* Let tailwind handle hover */
    }
    :host ::ng-deep .mat-mdc-list-item {
        color: inherit;
    }
  `]
})
export class AppSidebarComponent {
  readonly AlertTriangle = AlertTriangle;
  readonly LayoutDashboard = LayoutDashboard;
  readonly BookOpen = BookOpen;
  readonly LogOut = LogOut;
}