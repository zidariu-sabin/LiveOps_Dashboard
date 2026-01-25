import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatTabsModule } from '@angular/material/tabs';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { LucideAngularModule, ArrowLeft, Clock, RefreshCw, Hash, Save } from 'lucide-angular';
import { SeverityBadgeComponent } from '../../shared/components/severity-badge.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { formatDistanceToNow, format } from 'date-fns';

@Component({
  selector: 'app-incident-detail',
  standalone: true,
  imports: [
    CommonModule, 
    RouterModule, 
    MatTabsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    LucideAngularModule, 
    SeverityBadgeComponent, 
    StatusBadgeComponent
  ],
  template: `
    <div class="space-y-6">
      <!-- Navigation -->
      <div class="flex items-center gap-4">
        <a routerLink="/incidents" mat-icon-button class="!flex !items-center !justify-center !p-0 !min-w-[40px] !w-[40px] !h-[40px] rounded-full hover:bg-secondary/80 transition-colors text-muted-foreground hover:text-foreground">
          <lucide-icon [name]="ArrowLeft" class="w-5 h-5"></lucide-icon>
        </a>
        <div class="flex-1">
            <div class="flex items-center gap-3">
                <span class="font-mono text-muted-foreground flex items-center gap-1">
                    <lucide-icon [name]="Hash" class="w-3 h-3"></lucide-icon>
                    INC-001
                </span>
                <app-status-badge status="triaged"></app-status-badge>
                <app-severity-badge severity="critical"></app-severity-badge>
            </div>
            <h1 class="text-xl font-bold text-foreground mt-1">Database Connection Failures</h1>
        </div>
      </div>

      <!-- Metadata Row -->
      <div class="flex items-center gap-6 text-sm text-muted-foreground border-b border-border pb-6">
        <span class="flex items-center gap-2">
            <lucide-icon [name]="Clock" class="w-4 h-4"></lucide-icon>
            Created {{ createdTimeAgo }}
        </span>
        <span class="flex items-center gap-2">
            <lucide-icon [name]="RefreshCw" class="w-4 h-4"></lucide-icon>
            Updated {{ updatedTimeAgo }}
        </span>
        <span class="font-mono">Version 3</span>
      </div>

      <mat-tab-group animationDuration="0ms" class="animate-fade-in">
        <mat-tab label="Details">
            <div class="pt-6 space-y-6">
                <mat-card class="glass-card !bg-card/80 !backdrop-blur-sm">
                    <mat-card-content class="!p-6">
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-2">
                            <mat-form-field appearance="outline" class="w-full">
                                <mat-label>Title</mat-label>
                                <input matInput value="Database Connection Failures">
                            </mat-form-field>
                            
                            <div class="grid grid-cols-2 gap-4">
                                <mat-form-field appearance="outline" class="w-full">
                                    <mat-label>Status</mat-label>
                                    <mat-select value="triaged">
                                        <mat-option value="new">New</mat-option>
                                        <mat-option value="triaged">Triaged</mat-option>
                                        <mat-option value="investigating">Investigating</mat-option>
                                        <mat-option value="mitigated">Mitigated</mat-option>
                                        <mat-option value="closed">Closed</mat-option>
                                    </mat-select>
                                </mat-form-field>

                                <mat-form-field appearance="outline" class="w-full">
                                    <mat-label>Severity</mat-label>
                                    <mat-select value="critical">
                                        <mat-option value="low">Low</mat-option>
                                        <mat-option value="medium">Medium</mat-option>
                                        <mat-option value="high">High</mat-option>
                                        <mat-option value="critical">Critical</mat-option>
                                    </mat-select>
                                </mat-form-field>
                            </div>
                        </div>

                        <mat-form-field appearance="outline" class="w-full">
                            <mat-label>Description</mat-label>
                            <textarea matInput rows="6" class="resize-y">High latency observed in primary database cluster causing timeouts.</textarea>
                        </mat-form-field>

                        <div class="flex justify-end mt-4">
                            <button mat-flat-button color="primary" class="!bg-primary !text-primary-foreground">
                                <lucide-icon [name]="Save" class="w-4 h-4 mr-2"></lucide-icon>
                                Save Changes
                            </button>
                        </div>
                    </mat-card-content>
                </mat-card>

                <!-- Metadata Card -->
                <mat-card class="glass-card !bg-card/80 !backdrop-blur-sm">
                    <mat-card-content class="!p-6">
                        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                            <div>
                                <div class="text-muted-foreground">Created At</div>
                                <div class="font-mono mt-1 text-foreground">{{ formatDate(createdAt) }}</div>
                            </div>
                            <div>
                                <div class="text-muted-foreground">Updated At</div>
                                <div class="font-mono mt-1 text-foreground">{{ formatDate(updatedAt) }}</div>
                            </div>
                            <div>
                                <div class="text-muted-foreground">Version</div>
                                <div class="font-mono mt-1 text-foreground">3</div>
                            </div>
                            <div>
                                <div class="text-muted-foreground">Incident ID</div>
                                <div class="font-mono mt-1 text-foreground">INC-001</div>
                            </div>
                        </div>
                    </mat-card-content>
                </mat-card>
            </div>
        </mat-tab>
        
        <mat-tab label="Audit History">
            <div class="pt-6">
                <div class="text-muted-foreground text-center py-12">
                    Audit history implementation pending...
                </div>
            </div>
        </mat-tab>
      </mat-tab-group>

    </div>
  `
})
export class IncidentDetailComponent {
  readonly ArrowLeft = ArrowLeft;
  readonly Clock = Clock;
  readonly RefreshCw = RefreshCw;
  readonly Hash = Hash;
  readonly Save = Save;

  createdAt = new Date(Date.now() - 1000 * 60 * 60 * 2);
  updatedAt = new Date(Date.now() - 1000 * 60 * 30);

  get createdTimeAgo() {
    return formatDistanceToNow(this.createdAt, { addSuffix: true });
  }

  get updatedTimeAgo() {
    return formatDistanceToNow(this.updatedAt, { addSuffix: true });
  }

  formatDate(date: Date) {
    return format(date, 'PPpp');
  }
}
