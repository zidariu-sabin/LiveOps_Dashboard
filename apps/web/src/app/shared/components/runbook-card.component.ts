import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { LucideAngularModule, BookOpen, Clock, Tag } from 'lucide-angular';
import { formatDistanceToNow } from 'date-fns';

export interface Runbook {
  id: string;
  title: string;
  description?: string;
  tags: string[];
  updatedAt: string;
}

@Component({
  selector: 'app-runbook-card',
  standalone: true,
  imports: [CommonModule, RouterModule, LucideAngularModule],
  template: `
    <div [routerLink]="['/runbooks', runbook.id]"
         class="group glass-card p-4 rounded-lg border border-border/50 hover:border-primary/50 transition-all duration-200 cursor-pointer animate-fade-in flex flex-col justify-between h-full bg-[hsl(222,47%,8%)]/80 backdrop-blur-sm">
      <div class="space-y-2">
        <h3 class="font-medium text-[hsl(210,40%,98%)] group-hover:text-primary transition-colors flex items-center gap-2">
          <lucide-icon [name]="BookOpen" class="w-4 h-4"></lucide-icon>
          {{ runbook.title }}
        </h3>
        <p class="text-sm text-muted-foreground line-clamp-2">
          {{ runbook.description || 'No description provided.' }}
        </p>
      </div>
      <div class="mt-4 flex items-center justify-between text-xs text-muted-foreground">
        <div class="flex gap-2 flex-wrap">
          <span *ngFor="let tag of runbook.tags.slice(0, 3)" 
                class="inline-flex items-center px-2 py-0.5 rounded-md bg-secondary text-secondary-foreground font-mono">
            {{ tag }}
          </span>
          <span *ngIf="runbook.tags.length > 3">+{{ runbook.tags.length - 3 }}</span>
        </div>
        <div class="flex items-center gap-1">
          <lucide-icon [name]="Clock" class="w-3 h-3"></lucide-icon>
          {{ timeAgo }}
        </div>
      </div>
    </div>
  `,
  styles: [`
    .text-primary { color: hsl(187 85% 53%); }
    .border-border { border-color: hsl(222 30% 18%); }
    .text-muted-foreground { color: hsl(215 20% 55%); }
    .bg-secondary { background-color: hsl(222 30% 14%); }
    .text-secondary-foreground { color: hsl(210 40% 98%); }
    .animate-fade-in {
      animation: fade-in 0.3s ease-out;
    }
    @keyframes fade-in {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }
  `]
})
export class RunbookCardComponent {
  @Input({ required: true }) runbook!: Runbook;
  readonly BookOpen = BookOpen;
  readonly Clock = Clock;
  readonly Tag = Tag;

  get timeAgo(): string {
    return formatDistanceToNow(new Date(this.runbook.updatedAt), { addSuffix: true });
  }
}
