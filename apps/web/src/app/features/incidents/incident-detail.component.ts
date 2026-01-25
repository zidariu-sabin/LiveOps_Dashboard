import { Component, OnInit, OnDestroy, inject, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators, FormGroup } from '@angular/forms';
import { MatTabsModule } from '@angular/material/tabs';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { LucideAngularModule, ArrowLeft, Clock, RefreshCw, Hash, Save, AlertOctagon, CheckCircle, BookOpen, Trash2, Plus } from 'lucide-angular';
import { SeverityBadgeComponent } from '../../shared/components/severity-badge.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { IncidentService } from '../../core/services/incident.service';
import { RealTimeService } from '../../core/services/real-time.service';
import { Incident, AuditLog, IncidentStatus, IncidentSeverity, RealTimeEvent, UpdateIncidentDto, Runbook } from '@liveops/shared';
import { formatDistanceToNow, format } from 'date-fns';
import { Subject } from 'rxjs';
import { takeUntil, switchMap, tap } from 'rxjs/operators';
import { RunbookSelectorDialogComponent } from './runbook-selector-dialog.component';

import { ComponentCanDeactivate } from '../../core/guards/pending-changes.guard';

@Component({
  selector: 'app-incident-detail',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule, 
    RouterModule, 
    ReactiveFormsModule,
    MatTabsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
    MatDialogModule,
    LucideAngularModule, 
    SeverityBadgeComponent, 
    StatusBadgeComponent
  ],
  template: `
    <div class="space-y-6" *ngIf="incident; else loading">
      <!-- Navigation -->
      <div class="flex items-center gap-4">
        <a routerLink="/incidents" mat-icon-button class="!flex !items-center !justify-center !p-0 !min-w-[40px] !w-[40px] !h-[40px] rounded-full hover:bg-secondary/80 transition-colors text-muted-foreground hover:text-foreground">
          <lucide-icon [name]="ArrowLeft" class="w-5 h-5"></lucide-icon>
        </a>
        <div class="flex-1">
            <div class="flex items-center gap-3">
                <span class="font-mono text-muted-foreground flex items-center gap-1">
                    <lucide-icon [name]="Hash" class="w-3 h-3"></lucide-icon>
                    {{ incident.id }}
                </span>
                <app-status-badge [status]="incident.status"></app-status-badge>
                <app-severity-badge [severity]="incident.severity"></app-severity-badge>
            </div>
            <h1 class="text-xl font-bold text-foreground mt-1">{{ incident.title }}</h1>
        </div>
        <div class="flex gap-2">
            <button *ngIf="incident.status !== 'closed'" mat-stroked-button color="warn" (click)="closeIncident()">
                <lucide-icon [name]="CheckCircle" class="w-4 h-4 mr-2"></lucide-icon>
                Close Incident
            </button>
        </div>
      </div>

      <!-- Real-time Warning -->
      <div *ngIf="versionMismatch" class="bg-amber-500/10 border border-amber-500/20 text-amber-500 p-4 rounded-md flex items-center justify-between">
         <div class="flex items-center gap-2">
            <lucide-icon [name]="AlertOctagon" class="w-5 h-5"></lucide-icon>
            <span>This incident has been updated by another user.</span>
         </div>
         <button mat-button (click)="reload()">Reload</button>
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
        <span class="font-mono">Version {{ incident.version }}</span>
      </div>

      <mat-tab-group animationDuration="0ms" class="animate-fade-in">
        <mat-tab label="Details">
            <div class="pt-6 space-y-6">
                <mat-card class="glass-card !bg-card/80 !backdrop-blur-sm">
                    <mat-card-content class="!p-6">
                        <form [formGroup]="form" (ngSubmit)="saveChanges()">
                            <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-2">
                                <mat-form-field appearance="outline" class="w-full">
                                    <mat-label>Title</mat-label>
                                    <input matInput formControlName="title">
                                    <mat-error *ngIf="form.get('title')?.hasError('required')">Title is required</mat-error>
                                </mat-form-field>
                                
                                <div class="grid grid-cols-2 gap-4">
                                    <mat-form-field appearance="outline" class="w-full">
                                        <mat-label>Status</mat-label>
                                        <mat-select formControlName="status">
                                            <mat-option *ngFor="let s of statuses" [value]="s">{{ s | titlecase }}</mat-option>
                                        </mat-select>
                                    </mat-form-field>

                                    <mat-form-field appearance="outline" class="w-full">
                                        <mat-label>Severity</mat-label>
                                        <mat-select formControlName="severity">
                                            <mat-option *ngFor="let s of severities" [value]="s">{{ s | titlecase }}</mat-option>
                                        </mat-select>
                                    </mat-form-field>
                                </div>
                            </div>

                            <mat-form-field appearance="outline" class="w-full">
                                <mat-label>Description</mat-label>
                                <textarea matInput formControlName="description" rows="6" class="resize-y"></textarea>
                            </mat-form-field>

                            <div class="flex justify-end mt-4">
                                <button mat-flat-button color="primary" 
                                        [disabled]="form.invalid || form.pristine || isSaving"
                                        class="!bg-primary !text-primary-foreground">
                                    <lucide-icon [name]="Save" class="w-4 h-4 mr-2"></lucide-icon>
                                    {{ isSaving ? 'Saving...' : 'Save Changes' }}
                                </button>
                            </div>
                        </form>
                    </mat-card-content>
                </mat-card>

                <!-- Metadata Card -->
                <mat-card class="glass-card !bg-card/80 !backdrop-blur-sm">
                    <mat-card-content class="!p-6">
                        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                            <div>
                                <div class="text-muted-foreground">Created At</div>
                                <div class="font-mono mt-1 text-foreground">{{ formatDate(incident.createdAt) }}</div>
                            </div>
                            <div>
                                <div class="text-muted-foreground">Updated At</div>
                                <div class="font-mono mt-1 text-foreground">{{ formatDate(incident.updatedAt) }}</div>
                            </div>
                            <div>
                                <div class="text-muted-foreground">Version</div>
                                <div class="font-mono mt-1 text-foreground">{{ incident.version }}</div>
                            </div>
                            <div>
                                <div class="text-muted-foreground">Incident ID</div>
                                <div class="font-mono mt-1 text-foreground">{{ incident.id }}</div>
                            </div>
                        </div>
                    </mat-card-content>
                </mat-card>
            </div>
        </mat-tab>
        
        <mat-tab label="Runbooks">
            <div class="pt-6 space-y-4">
                <div class="flex justify-between items-center">
                    <h3 class="text-lg font-medium text-foreground">Attached Runbooks</h3>
                    <button mat-stroked-button (click)="openRunbookSelector()">
                        <lucide-icon [name]="Plus" class="w-4 h-4 mr-2"></lucide-icon>
                        Attach Runbook
                    </button>
                </div>

                <div class="grid grid-cols-1 gap-4">
                    <div *ngFor="let runbook of incident.runbooks" class="glass-card p-4 rounded-lg border border-border/50 flex items-center justify-between">
                        <div class="flex items-start gap-3">
                            <div class="p-2 bg-secondary rounded-md">
                                <lucide-icon [name]="BookOpen" class="w-5 h-5 text-primary"></lucide-icon>
                            </div>
                            <div>
                                <a [routerLink]="['/runbooks', runbook.id]" class="font-medium hover:text-primary transition-colors">{{ runbook.title }}</a>
                                <p class="text-sm text-muted-foreground line-clamp-1">{{ runbook.content | slice:0:100 }}...</p>
                            </div>
                        </div>
                        <button mat-icon-button color="warn" (click)="detachRunbook(runbook)">
                            <lucide-icon [name]="Trash2" class="w-4 h-4"></lucide-icon>
                        </button>
                    </div>
                    
                    <div *ngIf="!incident.runbooks?.length" class="text-center py-12 text-muted-foreground border border-dashed border-border rounded-lg">
                        No runbooks attached to this incident.
                    </div>
                </div>
            </div>
        </mat-tab>

        <mat-tab label="Audit History">
            <div class="pt-6">
                 <div class="space-y-4">
                    <div *ngFor="let log of auditLogs" class="glass-card p-4 rounded-lg border border-border/50 text-sm">
                        <div class="flex justify-between items-start mb-2">
                            <div class="flex items-center gap-2">
                                <span class="font-bold text-foreground">{{ log.actorUsername || 'System' }}</span>
                                <span class="text-muted-foreground">{{ log.action }}d this incident</span>
                            </div>
                            <span class="text-muted-foreground text-xs">{{ formatDate(log.timestamp) }}</span>
                        </div>
                        <div *ngIf="log.changes" class="bg-black/20 p-2 rounded font-mono text-xs text-muted-foreground overflow-auto">
                            {{ log.changes | json }}
                        </div>
                    </div>
                    <div *ngIf="auditLogs.length === 0" class="text-center py-8 text-muted-foreground">
                        No audit history available.
                    </div>
                 </div>
            </div>
        </mat-tab>
      </mat-tab-group>
    </div>

    <ng-template #loading>
        <div class="flex items-center justify-center min-h-[400px]">
            <mat-spinner diameter="40"></mat-spinner>
        </div>
    </ng-template>
  `
})
export class IncidentDetailComponent implements OnInit, OnDestroy, ComponentCanDeactivate {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private incidentService = inject(IncidentService);
  private realTimeService = inject(RealTimeService);
  private fb = inject(FormBuilder);
  private snackBar = inject(MatSnackBar);
  private dialog = inject(MatDialog);
  private cdr = inject(ChangeDetectorRef);

  readonly ArrowLeft = ArrowLeft;
  readonly Clock = Clock;
  readonly RefreshCw = RefreshCw;
  readonly Hash = Hash;
  readonly Save = Save;
  readonly AlertOctagon = AlertOctagon;
  readonly CheckCircle = CheckCircle;
  readonly BookOpen = BookOpen;
  readonly Trash2 = Trash2;
  readonly Plus = Plus;

  incident: Incident | null = null;
  auditLogs: AuditLog[] = [];
  form!: FormGroup;
  isSaving = false;
  versionMismatch = false;

  statuses = Object.values(IncidentStatus);
  severities = Object.values(IncidentSeverity);

  private destroy$ = new Subject<void>();

  canDeactivate(): boolean {
    if (this.form && this.form.dirty && !this.isSaving) {
        return confirm('You have unsaved changes. Are you sure you want to leave?');
    }
    return true;
  }

  ngOnInit() {
    this.form = this.fb.group({
        title: ['', Validators.required],
        description: [''],
        status: [IncidentStatus.NEW, Validators.required],
        severity: [IncidentSeverity.LOW, Validators.required]
    });

    this.route.paramMap.pipe(
        switchMap(params => {
            const id = params.get('id');
            if (!id) throw new Error('No ID');
            return this.incidentService.findOne(id);
        }),
        takeUntil(this.destroy$)
    ).subscribe({
        next: (incident) => this.loadIncident(incident),
        error: () => this.router.navigate(['/incidents'])
    });

    // Real-time Updates
    this.realTimeService.events$.pipe(takeUntil(this.destroy$)).subscribe(msg => {
        if (msg.event === RealTimeEvent.INCIDENT_UPDATED && 
            this.incident && 
            msg.payload.id === this.incident.id) {
            
            // If user is editing, warn them instead of overwriting
            if (this.form.dirty) {
                this.versionMismatch = true;
                this.cdr.markForCheck();
            } else {
                // If not editing, safe to reload
                this.reload();
            }
        }
    });
  }

  loadIncident(incident: Incident) {
    this.incident = incident;
    this.form.patchValue({
        title: incident.title,
        description: incident.description,
        status: incident.status,
        severity: incident.severity
    });
    this.form.markAsPristine();
    this.versionMismatch = false;

    // Load Audit Logs
    this.incidentService.getAuditLogs(incident.id).subscribe(logs => {
        this.auditLogs = logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
        this.cdr.markForCheck();
    });
    this.cdr.markForCheck();
  }

  reload() {
    if (this.incident) {
        this.incidentService.findOne(this.incident.id).subscribe(i => this.loadIncident(i));
    }
  }

  saveChanges() {
    if (!this.incident || this.form.invalid) return;

    this.isSaving = true;
    this.cdr.markForCheck();
    const updates: UpdateIncidentDto = {
        ...this.form.value,
        version: this.incident.version
    };
    
    this.incidentService.update(this.incident.id, updates).subscribe({
        next: (updated) => {
            this.loadIncident(updated);
            this.isSaving = false;
            this.snackBar.open('Incident updated successfully', 'Close', { duration: 3000 });
            this.cdr.markForCheck();
        },
        error: (err) => {
            this.isSaving = false;
            if (err.status === 409) {
                this.versionMismatch = true;
                this.snackBar.open('Conflict: Incident was modified by someone else', 'Reload', { duration: 5000 })
                    .onAction().subscribe(() => this.reload());
            } else {
                this.snackBar.open('Failed to update incident', 'Close', { duration: 3000 });
            }
            this.cdr.markForCheck();
        }
    });
  }

  closeIncident() {
    if (!this.incident) return;
    if (confirm('Are you sure you want to close this incident?')) {
        this.incidentService.close(this.incident.id).subscribe({
            next: (updated) => {
                this.loadIncident(updated);
                this.snackBar.open('Incident closed', 'Close', { duration: 3000 });
            }
        });
    }
  }

  openRunbookSelector() {
    if (!this.incident) return;
    const dialogRef = this.dialog.open(RunbookSelectorDialogComponent, {
        width: '500px'
    });

    dialogRef.afterClosed().subscribe((runbook: Runbook | undefined) => {
        if (runbook && this.incident) {
            this.incidentService.attachRunbook(this.incident.id, runbook.id).subscribe({
                next: () => {
                    this.snackBar.open('Runbook attached', 'Close', { duration: 3000 });
                    this.reload(); // Reload to get updated relations
                },
                error: () => this.snackBar.open('Failed to attach runbook', 'Close', { duration: 3000 })
            });
        }
    });
  }

  detachRunbook(runbook: Runbook) {
    if (!this.incident) return;
    if (confirm(`Detach "${runbook.title}" from this incident?`)) {
        this.incidentService.detachRunbook(this.incident.id, runbook.id).subscribe({
            next: () => {
                this.snackBar.open('Runbook detached', 'Close', { duration: 3000 });
                this.reload();
            },
            error: () => this.snackBar.open('Failed to detach runbook', 'Close', { duration: 3000 })
        });
    }
  }

  get createdTimeAgo() {
    return this.incident ? formatDistanceToNow(new Date(this.incident.createdAt), { addSuffix: true }) : '';
  }

  get updatedTimeAgo() {
    return this.incident ? formatDistanceToNow(new Date(this.incident.updatedAt), { addSuffix: true }) : '';
  }

  formatDate(date: Date | string) {
    return format(new Date(date), 'PPpp');
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}