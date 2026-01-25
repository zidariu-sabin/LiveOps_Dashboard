import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatChipsModule } from '@angular/material/chips';
import { MatButtonModule } from '@angular/material/button';
import { LucideAngularModule, Search, Tag, Plus } from 'lucide-angular';
import { RunbookCardComponent, Runbook } from '../../shared/components/runbook-card.component';

@Component({
  selector: 'app-runbook-list',
  standalone: true,
  imports: [
    CommonModule, 
    RouterModule, 
    MatFormFieldModule,
    MatInputModule,
    MatChipsModule,
    MatButtonModule,
    LucideAngularModule, 
    RunbookCardComponent
  ],
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-foreground">Runbooks</h1>
          <p class="text-muted-foreground">Documentation and procedures</p>
        </div>
        <button mat-flat-button color="primary" class="!bg-primary !text-primary-foreground">
          <lucide-icon [name]="Plus" class="w-4 h-4 mr-2"></lucide-icon>
          New Runbook
        </button>
      </div>

      <!-- Search -->
      <mat-form-field appearance="outline" class="w-full subscript-hidden">
        <mat-label>Search runbooks...</mat-label>
        <lucide-icon [name]="Search" matPrefix class="w-4 h-4 text-muted-foreground ml-2 mr-2"></lucide-icon>
        <input matInput placeholder="Search...">
      </mat-form-field>

      <!-- Tag Filters -->
      <div class="flex flex-wrap gap-2 items-center">
        <lucide-icon [name]="Tag" class="w-4 h-4 text-muted-foreground mr-2"></lucide-icon>
        <mat-chip-listbox multiple>
            <mat-chip-option selected>All</mat-chip-option>
            <mat-chip-option>database</mat-chip-option>
            <mat-chip-option>kubernetes</mat-chip-option>
            <mat-chip-option>networking</mat-chip-option>
            <mat-chip-option>security</mat-chip-option>
        </mat-chip-listbox>
      </div>

      <!-- Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <app-runbook-card *ngFor="let runbook of runbooks" [runbook]="runbook"></app-runbook-card>
      </div>
    </div>
  `,
  styles: [`
    .subscript-hidden ::ng-deep .mat-mdc-form-field-subscript-wrapper {
        display: none;
    }
  `]
})
export class RunbookListComponent {
  readonly Search = Search;
  readonly Tag = Tag;
  readonly Plus = Plus;

  runbooks: Runbook[] = [
    {
      id: 'RUN-001',
      title: 'Database Recovery Procedures',
      description: 'Standard operating procedures for recovering PostgreSQL clusters from backup or failover scenarios.',
      tags: ['database', 'recovery', 'postgresql'],
      updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString()
    },
    {
      id: 'RUN-002',
      title: 'Kubernetes Pod Debugging',
      description: 'Step-by-step guide for diagnosing crashing pods, high CPU usage, and OOM kills.',
      tags: ['kubernetes', 'debugging', 'ops'],
      updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString()
    },
    {
      id: 'RUN-003',
      title: 'API Rate Limiting Config',
      description: 'How to adjust rate limits for specific tenants or global endpoints.',
      tags: ['networking', 'api', 'config'],
      updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString()
    }
  ];
}
