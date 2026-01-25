import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export type IncidentStatus = 'new' | 'triaged' | 'investigating' | 'mitigated' | 'closed';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border"
      [ngClass]="badgeClass">
      <span class="w-1.5 h-1.5 rounded-full mr-1.5" [ngClass]="dotClass"></span>
      {{ status | titlecase }}
    </span>
  `,
  styles: [`
    .status-new {
        border-color: hsl(217 91% 60% / 0.3);
        color: hsl(217 91% 60%);
    }
    .status-triaged {
        border-color: hsl(271 81% 56% / 0.3);
        color: hsl(271 81% 56%);
    }
    .status-investigating {
        border-color: hsl(48 96% 53% / 0.3);
        color: hsl(48 96% 53%);
    }
    .status-mitigated {
        border-color: hsl(142 71% 45% / 0.3);
        color: hsl(142 71% 45%);
    }
    .status-closed {
        border-color: hsl(215 20% 45% / 0.3);
        color: hsl(215 20% 45%);
    }

    .dot-new { background-color: hsl(217 91% 60%); }
    .dot-triaged { background-color: hsl(271 81% 56%); }
    .dot-investigating { 
        background-color: hsl(48 96% 53%);
        animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
    }
    .dot-mitigated { background-color: hsl(142 71% 45%); }
    .dot-closed { background-color: hsl(215 20% 45%); }

    @keyframes pulse {
        0%, 100% { opacity: 1; }
        50% { opacity: .5; }
    }
  `]
})
export class StatusBadgeComponent {
  @Input() status: IncidentStatus = 'new';

  get badgeClass(): string {
    return `status-${this.status}`;
  }

  get dotClass(): string {
    return `dot-${this.status}`;
  }
}
