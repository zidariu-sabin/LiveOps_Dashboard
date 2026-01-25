import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { LucideAngularModule, Clock, Hash } from 'lucide-angular';
import { SeverityBadgeComponent, IncidentSeverity } from './severity-badge.component';
import { StatusBadgeComponent, IncidentStatus } from './status-badge.component';
import { formatDistanceToNow } from 'date-fns';

export interface Incident {
  id: string;
  title: string;
  description: string;
  status: IncidentStatus;
  severity: IncidentSeverity;
  createdAt: string;
}

@Component({
  selector: 'app-incident-card',
  standalone: true,
  imports: [CommonModule, RouterModule, LucideAngularModule, SeverityBadgeComponent, StatusBadgeComponent],
  template: `
    <div [routerLink]="['/incidents', incident.id]" 
         class="group glass-card p-4 rounded-lg border border-border/50 hover:border-primary/50 transition-all duration-200 cursor-pointer animate-fade-in flex justify-between items-start bg-[hsl(222,47%,8%)]/80 backdrop-blur-sm">
      <div class="space-y-1">
        <div class="flex items-center gap-3 text-xs text-muted-foreground font-mono">
          <span class="flex items-center gap-1">
            <lucide-icon [name]="Hash" class="w-3 h-3"></lucide-icon>
            {{ incident.id }}
          </span>
          <span class="flex items-center gap-1">
            <lucide-icon [name]="Clock" class="w-3 h-3"></lucide-icon>
            {{ timeAgo }}
          </span>
        </div>
        <h3 class="font-medium text-[hsl(210,40%,98%)] group-hover:text-primary transition-colors truncate max-w-md">
          {{ incident.title }}
        </h3>
        <p class="text-sm text-muted-foreground line-clamp-2 max-w-xl">
          {{ incident.description }}
        </p>
      </div>
      <div class="flex flex-col gap-2 items-end">
        <app-severity-badge [severity]="incident.severity"></app-severity-badge>
        <app-status-badge [status]="incident.status"></app-status-badge>
      </div>
    </div>
  `,
  styles: [`
    .text-primary { color: hsl(187 85% 53%); }
    .border-border { border-color: hsl(222 30% 18%); }
    .text-muted-foreground { color: hsl(215 20% 55%); }
    .animate-fade-in {
      animation: fade-in 0.3s ease-out;
    }
    @keyframes fade-in {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }
  `]
})
export class IncidentCardComponent {
  @Input({ required: true }) incident!: Incident;
  readonly Clock = Clock;
  readonly Hash = Hash;

  get timeAgo(): string {
    return formatDistanceToNow(new Date(this.incident.createdAt), { addSuffix: true });
  }
}
