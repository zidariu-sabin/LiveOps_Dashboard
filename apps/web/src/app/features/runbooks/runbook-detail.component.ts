import { Component, OnInit, OnDestroy, inject, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators, FormGroup } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatChipsModule } from '@angular/material/chips';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { LucideAngularModule, Edit, Clock, Tag, Save, X } from 'lucide-angular';
import { RunbookService } from '../../core/services/runbook.service';
import { Runbook, UpdateRunbookDto } from '@liveops/shared';
import { format } from 'date-fns';
import { Subject } from 'rxjs';
import { takeUntil, switchMap } from 'rxjs/operators';

import { ComponentCanDeactivate } from '../../core/guards/pending-changes.guard';

@Component({
  selector: 'app-runbook-detail',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule, 
    RouterModule, 
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatChipsModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
    LucideAngularModule
  ],
  template: `
    <div class="space-y-6" *ngIf="runbook; else loading">
      <!-- Breadcrumb -->
      <nav class="text-sm text-muted-foreground flex items-center gap-2">
        <a routerLink="/runbooks" class="hover:text-foreground transition-colors">Runbooks</a>
        <span>&gt;</span>
        <span class="text-foreground font-mono">{{ runbook.id }}</span>
      </nav>

      <!-- View Mode Header -->
      <div *ngIf="!isEditing" class="flex items-start justify-between">
        <div>
            <h1 class="text-3xl font-bold text-foreground mb-2">{{ runbook.title }}</h1>
            <div class="flex items-center gap-2 text-sm text-muted-foreground">
                <lucide-icon [name]="Clock" class="w-4 h-4"></lucide-icon>
                Updated {{ formatDate(runbook.updatedAt) }}
            </div>
        </div>
        <button mat-stroked-button (click)="startEdit()">
            <lucide-icon [name]="Edit" class="w-4 h-4 mr-2"></lucide-icon>
            Edit
        </button>
      </div>

      <!-- Edit Mode Header -->
      <div *ngIf="isEditing" class="flex items-center justify-between">
        <h1 class="text-2xl font-bold text-foreground">Edit Runbook</h1>
        <div class="flex gap-2">
            <button mat-button (click)="cancelEdit()">Cancel</button>
            <button mat-flat-button color="primary" (click)="saveChanges()" [disabled]="form.invalid || isSaving">
                <lucide-icon [name]="Save" class="w-4 h-4 mr-2"></lucide-icon>
                {{ isSaving ? 'Saving...' : 'Save' }}
            </button>
        </div>
      </div>

      <!-- View Mode Tags -->
      <div *ngIf="!isEditing" class="flex flex-wrap gap-2">
        <lucide-icon [name]="Tag" class="w-4 h-4 text-muted-foreground mt-1"></lucide-icon>
        <span *ngFor="let tag of runbook.tags" class="inline-flex items-center px-2 py-0.5 rounded-md bg-secondary text-secondary-foreground font-mono text-xs">
            {{ tag }}
        </span>
      </div>

      <!-- Edit Mode Form -->
      <div *ngIf="isEditing" [formGroup]="form" class="space-y-4">
        <mat-form-field appearance="outline" class="w-full">
            <mat-label>Title</mat-label>
            <input matInput formControlName="title">
            <mat-error *ngIf="form.get('title')?.hasError('required')">Title is required</mat-error>
        </mat-form-field>

        <mat-form-field appearance="outline" class="w-full">
            <mat-label>Tags (comma separated)</mat-label>
            <input matInput formControlName="tags">
        </mat-form-field>

        <mat-form-field appearance="outline" class="w-full">
            <mat-label>Content (Markdown)</mat-label>
            <textarea matInput formControlName="content" rows="15" class="font-mono text-sm"></textarea>
            <mat-error *ngIf="form.get('content')?.hasError('required')">Content is required</mat-error>
        </mat-form-field>
      </div>

      <!-- View Mode Content -->
      <div *ngIf="!isEditing" class="bg-card border border-border rounded-lg overflow-hidden shadow-sm">
        <div class="border-b border-border p-4 bg-secondary/30">
            <span class="text-sm text-muted-foreground">Created {{ formatDate(runbook.createdAt) }}</span>
        </div>
        <div class="p-6 whitespace-pre-wrap font-sans text-muted-foreground leading-relaxed">
            {{ runbook.content }}
        </div>
      </div>
    </div>

    <ng-template #loading>
        <div class="flex items-center justify-center min-h-[400px]">
            <mat-spinner diameter="40"></mat-spinner>
        </div>
    </ng-template>
  `
})
export class RunbookDetailComponent implements OnInit, OnDestroy, ComponentCanDeactivate {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private runbookService = inject(RunbookService);
  private fb = inject(FormBuilder);
  private snackBar = inject(MatSnackBar);
  private cdr = inject(ChangeDetectorRef);

  readonly Edit = Edit;
  readonly Clock = Clock;
  readonly Tag = Tag;
  readonly Save = Save;
  readonly X = X;

  runbook: Runbook | null = null;
  form!: FormGroup;
  isEditing = false;
  isSaving = false;

  private destroy$ = new Subject<void>();

  canDeactivate(): boolean {
    if (this.isEditing && this.form.dirty && !this.isSaving) {
        return confirm('You have unsaved changes. Are you sure you want to leave?');
    }
    return true;
  }

  ngOnInit() {
    this.form = this.fb.group({
        title: ['', Validators.required],
        content: ['', Validators.required],
        tags: ['']
    });

    this.route.paramMap.pipe(
        switchMap(params => {
            const id = params.get('id');
            if (!id) throw new Error('No ID');
            return this.runbookService.findOne(id);
        }),
        takeUntil(this.destroy$)
    ).subscribe({
        next: (runbook) => {
            this.runbook = runbook;
            this.cdr.markForCheck();
        },
        error: () => this.router.navigate(['/runbooks'])
    });
  }

  startEdit() {
    if (!this.runbook) return;
    this.form.setValue({
        title: this.runbook.title,
        content: this.runbook.content,
        tags: this.runbook.tags.join(', ')
    });
    this.isEditing = true;
    this.cdr.markForCheck();
  }

  cancelEdit() {
    this.isEditing = false;
    this.form.reset();
    this.cdr.markForCheck();
  }

  saveChanges() {
    if (!this.runbook || this.form.invalid) return;

    this.isSaving = true;
    this.cdr.markForCheck();
    const formValue = this.form.value;
    
    const updates: UpdateRunbookDto = {
        title: formValue.title,
        content: formValue.content,
        tags: formValue.tags.split(',').map((t: string) => t.trim()).filter((t: string) => t.length > 0)
    };

    this.runbookService.update(this.runbook.id, updates).subscribe({
        next: (updated) => {
            this.runbook = updated;
            this.isEditing = false;
            this.isSaving = false;
            this.snackBar.open('Runbook updated', 'Close', { duration: 3000 });
            this.cdr.markForCheck();
        },
        error: () => {
            this.isSaving = false;
            this.snackBar.open('Failed to update runbook', 'Close', { duration: 3000 });
            this.cdr.markForCheck();
        }
    });
  }

  formatDate(date: Date | string) {
    return format(new Date(date), 'MMM d, yyyy');
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}