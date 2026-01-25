import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { LucideAngularModule, Search, Filter, Plus } from 'lucide-angular';
import { IncidentCardComponent, Incident } from '../../shared/components/incident-card.component';

@Component({
  selector: 'app-incident-list',
  standalone: true,
  imports: [
    CommonModule, 
    RouterModule, 
    MatFormFieldModule, 
    MatInputModule, 
    MatSelectModule, 
    MatButtonModule, 
    LucideAngularModule, 
    IncidentCardComponent
  ],
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-foreground">Incidents</h1>
          <p class="text-muted-foreground">Manage and track active incidents</p>
        </div>
        <button mat-flat-button color="primary" class="!bg-primary !text-primary-foreground">
          <lucide-icon [name]="Plus" class="w-4 h-4 mr-2"></lucide-icon>
          New Incident
        </button>
      </div>

      <!-- Filters -->
      <div class="flex flex-col sm:flex-row gap-4 items-center">
        <mat-form-field appearance="outline" class="flex-1 w-full subscript-hidden">
          <mat-label>Search incidents...</mat-label>
          <lucide-icon [name]="Search" matPrefix class="w-4 h-4 text-muted-foreground ml-2 mr-2"></lucide-icon>
          <input matInput placeholder="Search...">
        </mat-form-field>

        <div class="flex gap-2 w-full sm:w-auto">
            <mat-form-field appearance="outline" class="w-full sm:w-[160px] subscript-hidden">
                <mat-label>Status</mat-label>
                <mat-select>
                    <mat-option>All Status</mat-option>
                    <mat-option value="new">New</mat-option>
                    <mat-option value="triaged">Triaged</mat-option>
                    <mat-option value="investigating">Investigating</mat-option>
                    <mat-option value="mitigated">Mitigated</mat-option>
                    <mat-option value="closed">Closed</mat-option>
                </mat-select>
            </mat-form-field>

             <mat-form-field appearance="outline" class="w-full sm:w-[160px] subscript-hidden">
                <mat-label>Severity</mat-label>
                <mat-select>
                    <mat-option>All Severity</mat-option>
                    <mat-option value="low">Low</mat-option>
                    <mat-option value="medium">Medium</mat-option>
                    <mat-option value="high">High</mat-option>
                    <mat-option value="critical">Critical</mat-option>
                </mat-select>
            </mat-form-field>
        </div>
      </div>

      <!-- List -->
      <div class="space-y-4">
        <app-incident-card *ngFor="let incident of incidents" [incident]="incident"></app-incident-card>
        
        <div *ngIf="incidents.length === 0" class="text-center py-12 text-muted-foreground">
            No incidents found matching your criteria
        </div>
      </div>
    </div>
  `,
  styles: [`
    .subscript-hidden ::ng-deep .mat-mdc-form-field-subscript-wrapper {
        display: none;
    }
  `]
})
export class IncidentListComponent {
  readonly Search = Search;
  readonly Filter = Filter;
  readonly Plus = Plus;

  incidents: Incident[] = [
    {
      id: 'INC-001',
      title: 'Database Connection Failures',
      description: 'High latency observed in primary database cluster causing timeouts.',
      status: 'triaged',
      severity: 'critical',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString()
    },
    {
      id: 'INC-002',
      title: 'API Response Delays',
      description: 'Users reporting slow loading times on dashboard.',
      status: 'investigating',
      severity: 'medium',
      createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString()
    },
    {
      id: 'INC-003',
      title: 'SSL Certificate Expiry',
      description: 'Certificate for internal tool expiring soon.',
      status: 'mitigated',
      severity: 'low',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString()
    }
  ];
}
