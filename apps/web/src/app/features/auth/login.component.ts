import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { LucideAngularModule, AlertTriangle, Loader2 } from 'lucide-angular';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatFormFieldModule, MatInputModule, MatButtonModule, LucideAngularModule],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-background relative overflow-hidden">
        <div class="absolute inset-0 bg-grid-white/[0.02] bg-[size:20px_20px]"></div>
        
        <mat-card class="relative glass-card w-full max-w-md bg-card/80 backdrop-blur-sm animate-fade-in shadow-2xl !p-8 !rounded-xl">
            <mat-card-header class="flex flex-col items-center mb-6 !p-0">
                <div class="p-3 rounded-xl bg-primary/10 w-fit glow-primary mb-4">
                    <lucide-icon [name]="AlertTriangle" class="w-8 h-8 text-primary"></lucide-icon>
                </div>
                <mat-card-title class="text-2xl font-bold text-foreground">LiveOps Dashboard</mat-card-title>
                <mat-card-subtitle class="text-muted-foreground mt-2 text-center">Sign in to manage incidents and runbooks</mat-card-subtitle>
            </mat-card-header>

            <mat-card-content class="!p-0">
                <form class="flex flex-col gap-4">
                    <mat-form-field appearance="outline" class="w-full">
                        <mat-label>Email</mat-label>
                        <input matInput type="email" placeholder="admin@liveops.com" />
                    </mat-form-field>
                    
                    <mat-form-field appearance="outline" class="w-full">
                        <mat-label>Password</mat-label>
                        <input matInput type="password" placeholder="••••••••" />
                    </mat-form-field>

                    <button mat-flat-button color="primary" class="w-full !py-6 !rounded-md !text-lg">
                        Sign In
                    </button>
                </form>
            </mat-card-content>

            <mat-card-footer class="justify-center !pb-0 !pt-6">
                <p class="text-center text-xs text-muted-foreground">
                    Demo: Enter any credentials to continue
                </p>
            </mat-card-footer>
        </mat-card>
    </div>
  `
})
export class LoginComponent {
  readonly AlertTriangle = AlertTriangle;
  readonly Loader2 = Loader2;
}