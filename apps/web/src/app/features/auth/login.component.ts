import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { LucideAngularModule, AlertTriangle, Loader2 } from 'lucide-angular';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule, 
    ReactiveFormsModule, 
    MatCardModule, 
    MatFormFieldModule, 
    MatInputModule, 
    MatButtonModule, 
    MatSnackBarModule,
    LucideAngularModule
  ],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-background relative overflow-hidden">
        <div class="absolute inset-0 bg-grid-white/[0.02] bg-[size:20px_20px]"></div>
        
    <mat-card class="glass-card w-full max-w-md !bg-card/80 !backdrop-blur-md animate-scale-in">
      <mat-card-header class="flex flex-col items-center pb-6">
        <div class="p-3 rounded-2xl bg-primary/10 glow-primary mb-4">
          <lucide-icon [name]="AlertTriangle" class="w-8 h-8 text-primary"></lucide-icon>
        </div>
        <mat-card-title class="text-2xl font-bold text-foreground">LiveOps</mat-card-title>
        <mat-card-subtitle class="text-muted-foreground mt-1 text-center">Sign in to manage incidents and runbooks</mat-card-subtitle>
      </mat-card-header>

            <mat-card-content class="!p-0">
                <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="flex flex-col gap-4">
                    <mat-form-field appearance="outline" class="w-full">
                        <mat-label>Username</mat-label>
                        <input matInput formControlName="username" placeholder="admin" />
                        <mat-error *ngIf="loginForm.get('username')?.hasError('required')">
                            Username is required
                        </mat-error>
                    </mat-form-field>
                    
                    <mat-form-field appearance="outline" class="w-full">
                        <mat-label>Password</mat-label>
                        <input matInput type="password" formControlName="password" placeholder="••••••••" />
                        <mat-error *ngIf="loginForm.get('password')?.hasError('required')">
                            Password is required
                        </mat-error>
                    </mat-form-field>

                    <button mat-flat-button color="primary" 
                            [disabled]="loginForm.invalid || isLoading()"
                            class="w-full !py-6 !rounded-md !text-lg flex items-center justify-center gap-2">
                        <lucide-icon *ngIf="isLoading()" [name]="Loader2" class="w-5 h-5 animate-spin"></lucide-icon>
                        <span *ngIf="!isLoading()">Sign In</span>
                        <span *ngIf="isLoading()">Signing In...</span>
                    </button>
                </form>
            </mat-card-content>

            <mat-card-footer class="justify-center !pb-0 !pt-6">
                <p class="text-center text-xs text-muted-foreground">
                    Demo: Use your generated admin credentials
                </p>
            </mat-card-footer>
        </mat-card>
    </div>
  `
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private snackBar = inject(MatSnackBar);

  readonly AlertTriangle = AlertTriangle;
  readonly Loader2 = Loader2;

  isLoading = signal(false);

  loginForm = this.fb.group({
    username: ['', Validators.required],
    password: ['', Validators.required]
  });

  onSubmit() {
    if (this.loginForm.valid) {
      this.isLoading.set(true);
      const { username, password } = this.loginForm.value;
      
      this.authService.login({ username: username!, password: password! }).subscribe({
        next: () => {
          this.isLoading.set(false);
          // Navigation handled in AuthService
        },
        error: (err) => {
          this.isLoading.set(false);
          this.snackBar.open('Login failed. Please check your credentials.', 'Close', {
            duration: 3000,
            horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['bg-destructive', 'text-destructive-foreground']
          });
          console.error('Login error', err);
        }
      });
    }
  }
}
