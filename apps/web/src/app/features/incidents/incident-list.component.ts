import { Component, OnInit, OnDestroy, ViewChild, inject, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { ReactiveFormsModule, FormControl, FormBuilder } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatPaginator, MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { LucideAngularModule, Search, Filter, Plus, WifiOff } from 'lucide-angular';
import { IncidentCardComponent } from '../../shared/components/incident-card.component';
import { IncidentService, IncidentFilters } from '../../core/services/incident.service';
import { RealTimeService } from '../../core/services/real-time.service';
import { Incident, IncidentStatus, IncidentSeverity, RealTimeEvent, CreateIncidentDto } from '@liveops/shared';
import { Subject, merge, of, Subscription } from 'rxjs';
import { startWith, switchMap, map, debounceTime, distinctUntilChanged, catchError, takeUntil, tap } from 'rxjs/operators';
import { IncidentCreateDialogComponent } from './incident-create-dialog.component';

@Component({
  selector: 'app-incident-list',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule, 
    RouterModule, 
    ReactiveFormsModule,
    MatFormFieldModule, 
    MatInputModule, 
    MatSelectModule, 
    MatButtonModule, 
    MatPaginatorModule, 
    MatProgressBarModule,
    MatDialogModule,
    MatSnackBarModule,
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
        <button mat-flat-button color="primary" class="!bg-primary !text-primary-foreground" (click)="openCreateDialog()">
          <lucide-icon [name]="Plus" class="w-4 h-4 mr-2"></lucide-icon>
          New Incident
        </button>
      </div>

      <!-- Filters -->
      <div class="flex flex-col sm:flex-row gap-4 items-center">
        <mat-form-field appearance="outline" class="flex-1 w-full subscript-hidden">
          <mat-label>Search incidents...</mat-label>
          <lucide-icon [name]="Search" matPrefix class="w-4 h-4 text-muted-foreground ml-2 mr-2"></lucide-icon>
          <input matInput [formControl]="searchControl" placeholder="Search...">
        </mat-form-field>

        <div class="flex gap-2 w-full sm:w-auto">
            <mat-form-field appearance="outline" class="w-full sm:w-[160px] subscript-hidden">
                <mat-label>Status</mat-label>
                <mat-select [formControl]="statusControl">
                    <mat-option [value]="null">All Status</mat-option>
                    <mat-option *ngFor="let status of statuses" [value]="status">{{ status | titlecase }}</mat-option>
                </mat-select>
            </mat-form-field>

             <mat-form-field appearance="outline" class="w-full sm:w-[160px] subscript-hidden">
                <mat-label>Severity</mat-label>
                <mat-select [formControl]="severityControl">
                    <mat-option [value]="null">All Severity</mat-option>
                    <mat-option *ngFor="let severity of severities" [value]="severity">{{ severity | titlecase }}</mat-option>
                </mat-select>
            </mat-form-field>
        </div>
      </div>

      <!-- Loading Bar -->
      <mat-progress-bar *ngIf="isLoading" mode="indeterminate" class="!rounded-t-md"></mat-progress-bar>

      <!-- Real-time Status -->
      <div *ngIf="hasRealTimeUpdates" class="bg-blue-500/10 text-blue-500 text-xs px-3 py-1 rounded-full w-fit animate-pulse flex items-center gap-2">
         <span class="relative flex h-2 w-2">
            <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
            <span class="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
         </span>
         Real-time updates active
      </div>

      <!-- List -->
      <div class="space-y-4 relative min-h-[300px]">
        <div *ngIf="error" class="bg-destructive/10 text-destructive p-4 rounded-md flex items-center gap-2">
            <lucide-icon [name]="WifiOff" class="w-4 h-4"></lucide-icon>
            {{ error }}
        </div>

        <app-incident-card *ngFor="let incident of incidents" [incident]="incident"></app-incident-card>
        
        <div *ngIf="!isLoading && incidents.length === 0" class="text-center py-12 text-muted-foreground">
            No incidents found matching your criteria
        </div>
      </div>

      <!-- Paginator -->
      <mat-paginator [length]="total"
                     [pageSize]="limit"
                     [pageSizeOptions]="[5, 10, 25, 100]"
                     (page)="onPageChange($event)"
                     class="glass-card !bg-card/50 !rounded-lg border border-border/50">
      </mat-paginator>
    </div>
  `,
  styles: [`
    .subscript-hidden ::ng-deep .mat-mdc-form-field-subscript-wrapper {
        display: none;
    }
  `]
})
export class IncidentListComponent implements OnInit, OnDestroy {
  private incidentService = inject(IncidentService);
  private realTimeService = inject(RealTimeService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);
  private cdr = inject(ChangeDetectorRef);

  readonly Search = Search;
  readonly Filter = Filter;
  readonly Plus = Plus;
  readonly WifiOff = WifiOff;

  // Form Controls
  searchControl = new FormControl('');
  statusControl = new FormControl<IncidentStatus | null>(null);
  severityControl = new FormControl<IncidentSeverity | null>(null);

  // Data
  incidents: Incident[] = [];
  total = 0;
  isLoading = true;
  error = '';
  hasRealTimeUpdates = false;

  // Pagination
  pageIndex = 0;
  limit = 10;

  // Enums for template
  statuses = Object.values(IncidentStatus);
  severities = Object.values(IncidentSeverity);

  private destroy$ = new Subject<void>();
  private refresh$ = new Subject<void>();

  ngOnInit() {
    // 1. Initialize filters from URL
    this.route.queryParams.pipe(takeUntil(this.destroy$)).subscribe(params => {
        if (params['status']) this.statusControl.setValue(params['status'], { emitEvent: false });
        if (params['severity']) this.severityControl.setValue(params['severity'], { emitEvent: false });
        if (params['search']) this.searchControl.setValue(params['search'], { emitEvent: false });
        if (params['page']) this.pageIndex = +params['page'];
        if (params['limit']) this.limit = +params['limit'];
    });

    // 2. Setup Data Stream
    merge(
      this.statusControl.valueChanges,
      this.severityControl.valueChanges,
      this.searchControl.valueChanges.pipe(debounceTime(300), distinctUntilChanged()),
      this.refresh$
    ).pipe(
      startWith({}),
      tap(() => {
        this.isLoading = true;
        this.cdr.markForCheck();
      }),
      switchMap(() => {
        this.updateUrl();
        const filters: IncidentFilters = {
          page: this.pageIndex + 1,
          limit: this.limit,
          status: this.statusControl.value || undefined,
          severity: this.severityControl.value || undefined,
          search: this.searchControl.value || undefined
        };
        return this.incidentService.findAll(filters).pipe(
          catchError(err => {
            this.error = 'Failed to load incidents';
            this.isLoading = false;
            this.cdr.markForCheck();
            return of({ data: [], total: 0, page: 1, limit: 10 });
          })
        );
      }),
      takeUntil(this.destroy$)
    ).subscribe(result => {
      this.incidents = result.data || [];
      this.total = result.total || 0;
      this.isLoading = false;
      this.hasRealTimeUpdates = false;
      this.cdr.markForCheck();
    });

    // 3. Real-time Subscription
    this.realTimeService.events$.pipe(takeUntil(this.destroy$)).subscribe(msg => {
      if (msg.event === RealTimeEvent.INCIDENT_CREATED || 
          msg.event === RealTimeEvent.INCIDENT_UPDATED || 
          msg.event === RealTimeEvent.INCIDENT_DELETED) {
            
        this.hasRealTimeUpdates = true;
        this.refresh$.next();
      }
    });
  }

  onPageChange(event: PageEvent) {
    this.pageIndex = event.pageIndex;
    this.limit = event.pageSize;
    this.refresh$.next();
  }

  updateUrl() {
    const queryParams = {
      status: this.statusControl.value || null,
      severity: this.severityControl.value || null,
      search: this.searchControl.value || null,
      page: this.pageIndex,
      limit: this.limit
    };
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams,
      queryParamsHandling: 'merge',
      replaceUrl: true
    });
  }

  openCreateDialog() {
    const dialogRef = this.dialog.open(IncidentCreateDialogComponent, {
      width: '600px'
    });

    dialogRef.afterClosed().subscribe((result: CreateIncidentDto | undefined) => {
      if (result) {
        this.isLoading = true;
        this.incidentService.create(result).subscribe({
          next: () => {
            this.snackBar.open('Incident created successfully', 'Close', { duration: 3000 });
            this.refresh$.next();
          },
          error: () => {
            this.isLoading = false;
            this.snackBar.open('Failed to create incident', 'Close', { duration: 3000 });
          }
        });
      }
    });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}