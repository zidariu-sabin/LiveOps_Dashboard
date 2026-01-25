import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { IncidentStatus, IncidentSeverity, CreateIncidentDto } from '@liveops/shared';
import { LucideAngularModule, AlertTriangle } from 'lucide-angular';

@Component({
  selector: 'app-incident-create-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    LucideAngularModule
  ],
  template: `
    <h2 mat-dialog-title class="flex items-center gap-2">
        <lucide-icon [name]="AlertTriangle" class="w-5 h-5 text-primary"></lucide-icon>
        Create New Incident
    </h2>
    <mat-dialog-content>
        <form [formGroup]="form" class="flex flex-col gap-4 pt-4">
            <mat-form-field appearance="outline">
                <mat-label>Title</mat-label>
                <input matInput formControlName="title" placeholder="e.g. API Latency Spike">
                <mat-error *ngIf="form.get('title')?.hasError('required')">Title is required</mat-error>
            </mat-form-field>

            <div class="grid grid-cols-2 gap-4">
                <mat-form-field appearance="outline">
                    <mat-label>Status</mat-label>
                    <mat-select formControlName="status">
                        <mat-option *ngFor="let s of statuses" [value]="s">{{ s | titlecase }}</mat-option>
                    </mat-select>
                </mat-form-field>

                <mat-form-field appearance="outline">
                    <mat-label>Severity</mat-label>
                    <mat-select formControlName="severity">
                        <mat-option *ngFor="let s of severities" [value]="s">{{ s | titlecase }}</mat-option>
                    </mat-select>
                </mat-form-field>
            </div>

            <mat-form-field appearance="outline">
                <mat-label>Description</mat-label>
                <textarea matInput formControlName="description" rows="4" placeholder="Describe the incident..."></textarea>
                <mat-error *ngIf="form.get('description')?.hasError('required')">Description is required</mat-error>
            </mat-form-field>
        </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
        <button mat-button (click)="cancel()">Cancel</button>
        <button mat-flat-button color="primary" [disabled]="form.invalid" (click)="save()">Create</button>
    </mat-dialog-actions>
  `
})
export class IncidentCreateDialogComponent {
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<IncidentCreateDialogComponent>);

  readonly AlertTriangle = AlertTriangle;
  
  statuses = Object.values(IncidentStatus);
  severities = Object.values(IncidentSeverity);

  form = this.fb.group({
    title: ['', Validators.required],
    description: ['', Validators.required],
    status: [IncidentStatus.NEW, Validators.required],
    severity: [IncidentSeverity.LOW, Validators.required]
  });

  cancel() {
    this.dialogRef.close();
  }

  save() {
    if (this.form.valid) {
      this.dialogRef.close(this.form.value as CreateIncidentDto);
    }
  }
}
