import { Component, OnInit, OnDestroy, inject, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatChipsModule } from '@angular/material/chips';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { LucideAngularModule, Search, Tag, Plus } from 'lucide-angular';
import { RunbookCardComponent } from '../../shared/components/runbook-card.component';
import { RunbookService } from '../../core/services/runbook.service';
import { Runbook, CreateRunbookDto } from '@liveops/shared';
import { Subject } from 'rxjs';
import { takeUntil, debounceTime, distinctUntilChanged, startWith, switchMap, tap, catchError } from 'rxjs/operators';
import { of } from 'rxjs';
import { RunbookCreateDialogComponent } from './runbook-create-dialog.component';

@Component({
  selector: 'app-runbook-list',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule, 
    RouterModule, 
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatChipsModule,
    MatButtonModule,
    MatProgressBarModule,
    MatDialogModule,
    MatSnackBarModule,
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
        <button mat-flat-button color="primary" class="!bg-primary !text-primary-foreground" (click)="openCreateDialog()">
          <lucide-icon [name]="Plus" class="w-4 h-4 mr-2"></lucide-icon>
          New Runbook
        </button>
      </div>

      <!-- Search -->
      <mat-form-field appearance="outline" class="w-full subscript-hidden">
        <mat-label>Search runbooks...</mat-label>
        <lucide-icon [name]="Search" matPrefix class="w-4 h-4 text-muted-foreground ml-2 mr-2"></lucide-icon>
        <input matInput [formControl]="searchControl" placeholder="Search by title or content...">
      </mat-form-field>

      <!-- Loading -->
      <mat-progress-bar *ngIf="isLoading" mode="indeterminate" class="!rounded-t-md"></mat-progress-bar>

      <!-- Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 min-h-[200px]">
        <app-runbook-card *ngFor="let runbook of runbooks" [runbook]="runbook"></app-runbook-card>
        
        <div *ngIf="!isLoading && runbooks.length === 0" class="col-span-full text-center py-12 text-muted-foreground">
            No runbooks found matching your criteria.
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
export class RunbookListComponent implements OnInit, OnDestroy {
  private runbookService = inject(RunbookService);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);
  private cdr = inject(ChangeDetectorRef);

  readonly Search = Search;
  readonly Tag = Tag;
  readonly Plus = Plus;

  searchControl = new FormControl('');
  runbooks: Runbook[] = [];
  isLoading = true;
  refresh$ = new Subject<void>();

  private destroy$ = new Subject<void>();

  ngOnInit() {
    this.searchControl.valueChanges.pipe(
        startWith(''),
        debounceTime(300),
        distinctUntilChanged(),
        tap(() => {
            this.isLoading = true;
            this.cdr.markForCheck();
        }),
        switchMap(term => this.runbookService.findAll(term || undefined).pipe(
            catchError(() => {
                this.isLoading = false;
                this.cdr.markForCheck();
                return of([]);
            })
        )),
        takeUntil(this.destroy$)
    ).subscribe(data => {
        this.runbooks = data;
        this.isLoading = false;
        this.cdr.markForCheck();
    });

    this.refresh$.pipe(
        tap(() => {
            this.isLoading = true;
            this.cdr.markForCheck();
        }),
        switchMap(() => this.runbookService.findAll(this.searchControl.value || undefined)),
        takeUntil(this.destroy$)
    ).subscribe(data => {
        this.runbooks = data;
        this.isLoading = false;
        this.cdr.markForCheck();
    });
  }

  openCreateDialog() {
    const dialogRef = this.dialog.open(RunbookCreateDialogComponent, {
        width: '600px'
    });

    dialogRef.afterClosed().subscribe((result: CreateRunbookDto | undefined) => {
        if (result) {
            this.isLoading = true;
            this.runbookService.create(result).subscribe({
                next: () => {
                    this.snackBar.open('Runbook created', 'Close', { duration: 3000 });
                    this.refresh$.next();
                },
                error: () => {
                    this.isLoading = false;
                    this.snackBar.open('Failed to create runbook', 'Close', { duration: 3000 });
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