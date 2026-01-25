import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { LucideAngularModule, AlertTriangle, Flame, Clock, CheckCircle } from 'lucide-angular';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, MatCardModule, LucideAngularModule],
  template: `
    <div class="space-y-6 animate-fade-in">
      <!-- Header -->
      <div>
        <h1 class="text-2xl font-bold text-foreground">Dashboard</h1>
        <p class="text-muted-foreground">Overview of your operations status</p>
      </div>

      <!-- Stats Grid -->
      <div class="grid grid-flow-col grid-cols-4 gap-4 bg-blue">
        <mat-card class="glass-card col-span-1 !bg-card/50 !backdrop-blur-sm" style="animation-delay: 0ms">
          <mat-card-content class="flex items-center gap-4 !p-4">
            <div class="p-3 rounded-lg bg-[hsl(48,96%,53%)]/10 text-[hsl(48,96%,53%)]">
              <lucide-icon [name]="AlertTriangle" class="w-6 h-6"></lucide-icon>
            </div>
            <div>
              <div class="text-2xl font-bold text-foreground">3</div>
              <div class="text-sm text-muted-foreground">Active Incidents</div>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="glass-card col-span-1 !bg-card/50 !backdrop-blur-sm" style="animation-delay: 100ms">
          <mat-card-content class="flex items-center gap-4 !p-4">
            <div class="p-3 rounded-lg bg-[hsl(0,72%,51%)]/10 text-[hsl(0,72%,51%)]">
              <lucide-icon [name]="Flame" class="w-6 h-6"></lucide-icon>
            </div>
            <div>
              <div class="text-2xl font-bold text-foreground">1</div>
              <div class="text-sm text-muted-foreground">Critical</div>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="glass-card col-span-1 !bg-card/50 !backdrop-blur-sm" style="animation-delay: 200ms">
          <mat-card-content class="flex items-center gap-4 !p-4">
            <div class="p-3 rounded-lg bg-[hsl(48,96%,53%)]/10 text-[hsl(48,96%,53%)]">
              <lucide-icon [name]="Clock" class="w-6 h-6"></lucide-icon>
            </div>
            <div>
              <div class="text-2xl font-bold text-foreground">2</div>
              <div class="text-sm text-muted-foreground">Investigating</div>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="glass-card col-span-1 !bg-card/50 !backdrop-blur-sm" style="animation-delay: 300ms">
          <mat-card-content class="flex items-center gap-4 !p-4">
            <div class="p-3 rounded-lg bg-[hsl(142,71%,45%)]/10 text-[hsl(142,71%,45%)]">
              <lucide-icon [name]="CheckCircle" class="w-6 h-6"></lucide-icon>
            </div>
            <div>
              <div class="text-2xl font-bold text-foreground">5</div>
              <div class="text-sm text-muted-foreground">Resolved</div>
            </div>
          </mat-card-content>
        </mat-card>

      </div>

      <!-- Recent Activity -->
      <mat-card class="glass-card !bg-card/50 !backdrop-blur-sm">
        <mat-card-header class="!p-6 !pb-2">
            <mat-card-title class="text-lg font-semibold text-foreground">Recent Activity</mat-card-title>
        </mat-card-header>
        <mat-card-content class="!p-6 space-y-2">
            <!-- Mock Items -->
            <div class="p-3 rounded-lg bg-secondary/50 flex items-center justify-between animate-slide-in" style="animation-delay: 400ms">
                <div class="flex items-center gap-3">
                    <div class="w-2 h-2 rounded-full bg-[hsl(271,81%,56%)]"></div>
                    <div>
                        <span class="font-mono text-xs text-muted-foreground mr-2">INC-001</span>
                        <span class="text-sm text-foreground">Database Connection Failures</span>
                    </div>
                </div>
                <span class="text-xs text-muted-foreground capitalize">triaged</span>
            </div>
             <div class="p-3 rounded-lg bg-secondary/50 flex items-center justify-between animate-slide-in" style="animation-delay: 500ms">
                <div class="flex items-center gap-3">
                    <div class="w-2 h-2 rounded-full bg-[hsl(48,96%,53%)] animate-pulse"></div>
                    <div>
                        <span class="font-mono text-xs text-muted-foreground mr-2">INC-002</span>
                        <span class="text-sm text-foreground">API Response Delays</span>
                    </div>
                </div>
                <span class="text-xs text-muted-foreground capitalize">investigating</span>
            </div>
        </mat-card-content>
      </mat-card>
    </div>
  `
})
export class DashboardComponent {
  readonly AlertTriangle = AlertTriangle;
  readonly Flame = Flame;
  readonly Clock = Clock;
  readonly CheckCircle = CheckCircle;
}