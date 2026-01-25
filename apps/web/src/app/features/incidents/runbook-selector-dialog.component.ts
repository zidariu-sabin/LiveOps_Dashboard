import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatListModule } from '@angular/material/list';
import { LucideAngularModule, Search, BookOpen } from 'lucide-angular';
import { RunbookService } from '../../core/services/runbook.service';
import { Runbook } from '@liveops/shared';
import { debounceTime, switchMap, startWith } from 'rxjs/operators';
import { of } from 'rxjs';

@Component({
  selector: 'app-runbook-selector-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatListModule,
    LucideAngularModule
  ],
  template: `
    <h2 mat-dialog-title>Attach Runbook</h2>
    <mat-dialog-content class="!h-[400px]">
        <mat-form-field appearance="outline" class="w-full">
            <mat-label>Search runbooks...</mat-label>
            <lucide-icon [name]="Search" matPrefix class="w-4 h-4 text-muted-foreground ml-2 mr-2"></lucide-icon>
            <input matInput [formControl]="searchControl">
        </mat-form-field>

        <mat-nav-list class="pt-0">
            <a mat-list-item *ngFor="let runbook of runbooks" (click)="select(runbook)">
                <span matListItemTitle>{{ runbook.title }}</span>
                <span matListItemLine class="text-xs">{{ runbook.tags.join(', ') }}</span>
            </a>
            <div *ngIf="runbooks.length === 0" class="text-center text-muted-foreground py-4">
                No runbooks found.
            </div>
        </mat-nav-list>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
        <button mat-button (click)="cancel()">Cancel</button>
    </mat-dialog-actions>
  `
})
export class RunbookSelectorDialogComponent implements OnInit {
  private runbookService = inject(RunbookService);
  private dialogRef = inject(MatDialogRef<RunbookSelectorDialogComponent>);

  readonly Search = Search;

  searchControl = new FormControl('');
  runbooks: Runbook[] = [];

  ngOnInit() {
    this.searchControl.valueChanges.pipe(
        startWith(''),
        debounceTime(300),
        switchMap(term => this.runbookService.findAll(term || undefined))
    ).subscribe(data => {
        this.runbooks = data;
    });
  }

  select(runbook: Runbook) {
    this.dialogRef.close(runbook);
  }

  cancel() {
    this.dialogRef.close();
  }
}
