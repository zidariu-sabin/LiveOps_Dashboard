import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, Info, AlertCircle, AlertTriangle, Flame } from 'lucide-angular';

export type IncidentSeverity = 'low' | 'medium' | 'high' | 'critical';

@Component({
  selector: 'app-severity-badge',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border"
      [ngClass]="badgeClass">
      <lucide-icon *ngIf="showIcon" [name]="iconName" class="w-3 h-3 mr-1"></lucide-icon>
      {{ severity | titlecase }}
    </span>
  `,
  styles: [`
    .severity-low {
      border-color: hsl(142 71% 45% / 0.3);
      background-color: hsl(142 71% 45% / 0.1);
      color: hsl(142 71% 45%);
    }
    .severity-medium {
      border-color: hsl(48 96% 53% / 0.3);
      background-color: hsl(48 96% 53% / 0.1);
      color: hsl(48 96% 53%);
    }
    .severity-high {
      border-color: hsl(25 95% 53% / 0.3);
      background-color: hsl(25 95% 53% / 0.1);
      color: hsl(25 95% 53%);
    }
    .severity-critical {
      border-color: hsl(0 72% 51% / 0.3);
      background-color: hsl(0 72% 51% / 0.1);
      color: hsl(0 72% 51%);
      animation: pulse-critical 2s ease-in-out infinite;
    }
    @keyframes pulse-critical {
      0%, 100% { box-shadow: 0 0 0 0 hsl(0 72% 51% / 0.4); }
      50% { box-shadow: 0 0 0 4px hsl(0 72% 51% / 0); }
    }
  `]
})
export class SeverityBadgeComponent {
  @Input() severity: IncidentSeverity = 'low';
  @Input() showIcon = true;

  get badgeClass(): string {
    return `severity-${this.severity}`;
  }

  get iconName() {
    switch (this.severity) {
      case 'low': return Info;
      case 'medium': return AlertCircle;
      case 'high': return AlertTriangle;
      case 'critical': return Flame;
      default: return Info;
    }
  }
}
