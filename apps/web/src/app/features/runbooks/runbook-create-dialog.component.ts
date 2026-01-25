import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { CreateRunbookDto } from '@liveops/shared';
import { LucideAngularModule, BookOpen } from 'lucide-angular';

@Component({
  selector: 'app-runbook-create-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    LucideAngularModule
  ],
  template: `
    <h2 mat-dialog-title class="flex items-center gap-2">
        <lucide-icon [name]="BookOpen" class="w-5 h-5 text-primary"></lucide-icon>
        Create New Runbook
    </h2>
    <mat-dialog-content>
        <form [formGroup]="form" class="flex flex-col gap-4 pt-4">
            <mat-form-field appearance="outline">
                <mat-label>Title</mat-label>
                <input matInput formControlName="title" placeholder="e.g. Database Recovery">
                <mat-error *ngIf="form.get('title')?.hasError('required')">Title is required</mat-error>
            </mat-form-field>

             <mat-form-field appearance="outline">
                <mat-label>Tags (comma separated)</mat-label>
                <input matInput formControlName="tags" placeholder="db, recovery, critical">
            </mat-form-field>

            <mat-form-field appearance="outline">
                <mat-label>Content</mat-label>
                <textarea matInput formControlName="content" rows="6" placeholder="Markdown content..."></textarea>
                <mat-error *ngIf="form.get('content')?.hasError('required')">Content is required</mat-error>
            </mat-form-field>
        </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
        <button mat-button (click)="cancel()">Cancel</button>
        <button mat-flat-button color="primary" [disabled]="form.invalid" (click)="save()">Create</button>
    </mat-dialog-actions>
  `
})
export class RunbookCreateDialogComponent {
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<RunbookCreateDialogComponent>);

  readonly BookOpen = BookOpen;

  form = this.fb.group({
    title: ['', Validators.required],
    content: ['', Validators.required],
    tags: ['']
  });

  cancel() {
    this.dialogRef.close();
  }

  save() {
    if (this.form.valid) {
      const { title, content, tags } = this.form.value;
      const dto: CreateRunbookDto = {
        title: title!,
        content: content!,
        tags: tags ? tags.split(',').map(t => t.trim()).filter(t => t.length > 0) : []
      };
      this.dialogRef.close(dto);
    }
  }
}
