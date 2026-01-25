import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { LucideAngularModule, Edit, Clock, Tag } from 'lucide-angular';
import { format } from 'date-fns';

@Component({
  selector: 'app-runbook-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, LucideAngularModule],
  template: `
    <div class="space-y-6">
      <!-- Breadcrumb (Simple Text for now) -->
      <nav class="text-sm text-muted-foreground flex items-center gap-2">
        <a routerLink="/runbooks" class="hover:text-foreground transition-colors">Runbooks</a>
        <span>&gt;</span>
        <span class="text-foreground font-mono">RUN-001</span>
      </nav>

      <!-- Header -->
      <div class="flex items-start justify-between">
        <div>
            <h1 class="text-3xl font-bold text-foreground mb-2">Database Recovery Procedures</h1>
            <div class="flex items-center gap-2 text-sm text-muted-foreground">
                <lucide-icon [name]="Clock" class="w-4 h-4"></lucide-icon>
                Updated {{ updatedDate }}
            </div>
        </div>
        <button class="border border-border bg-transparent hover:bg-secondary text-foreground px-4 py-2 rounded-md flex items-center gap-2 font-medium transition-colors">
            <lucide-icon [name]="Edit" class="w-4 h-4"></lucide-icon>
            Edit
        </button>
      </div>

      <!-- Tags -->
      <div class="flex gap-2">
        <lucide-icon [name]="Tag" class="w-4 h-4 text-muted-foreground mt-1"></lucide-icon>
        <span class="inline-flex items-center px-2 py-0.5 rounded-md bg-secondary text-secondary-foreground font-mono text-xs">database</span>
        <span class="inline-flex items-center px-2 py-0.5 rounded-md bg-secondary text-secondary-foreground font-mono text-xs">recovery</span>
        <span class="inline-flex items-center px-2 py-0.5 rounded-md bg-secondary text-secondary-foreground font-mono text-xs">postgresql</span>
      </div>

      <!-- Content Card -->
      <div class="bg-card border border-border rounded-lg overflow-hidden shadow-sm">
        <div class="border-b border-border p-4 bg-secondary/30">
            <span class="text-sm text-muted-foreground">Created Jan 10, 2024</span>
        </div>
        <div class="p-6 prose prose-invert max-w-none">
            <!-- Mock Markdown Content -->
            <h2 class="text-xl font-semibold text-foreground mt-6 mb-3 border-b border-border pb-2">Overview</h2>
            <p class="text-muted-foreground leading-relaxed mb-4">
                This runbook describes the procedure for recovering the primary PostgreSQL cluster in case of catastrophic failure or data corruption.
            </p>

            <h3 class="text-lg font-medium text-foreground mt-4 mb-2">Prerequisites</h3>
            <ul class="list-disc list-inside space-y-1 mb-4 text-muted-foreground">
                <li>Access to the AWS Console</li>
                <li><code>kubectl</code> access to the production cluster</li>
                <li>PGP keys for decrypting secrets</li>
            </ul>

            <h3 class="text-lg font-medium text-foreground mt-4 mb-2">Steps</h3>
            <ol class="list-decimal list-inside space-y-1 mb-4 text-muted-foreground">
                <li>Identify the failure mode (Hardware vs Software).</li>
                <li>Stop the application pods to prevent further writes.</li>
                <li>Restore the latest snapshot to a new instance.</li>
            </ol>

            <div class="rounded-lg my-4 bg-secondary/50 p-4 font-mono text-sm text-foreground overflow-x-auto">
                kubectl scale deployment api-server --replicas=0
            </div>

            <blockquote class="border-l-4 border-primary pl-4 italic text-muted-foreground my-4">
                Ensure you have notified the stakeholders before initiating recovery.
            </blockquote>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .text-foreground { color: hsl(210 40% 98%); }
    .text-muted-foreground { color: hsl(215 20% 55%); }
    .bg-card { background-color: hsl(222 47% 8%); }
    .bg-secondary { background-color: hsl(222 30% 14%); }
    .text-secondary-foreground { color: hsl(210 40% 98%); }
    .border-border { border-color: hsl(222 30% 18%); }
    .border-primary { border-color: hsl(187 85% 53%); }
  `]
})
export class RunbookDetailComponent {
  readonly Edit = Edit;
  readonly Clock = Clock;
  readonly Tag = Tag;

  get updatedDate() {
    return format(new Date(Date.now() - 1000 * 60 * 60 * 24 * 5), 'MMM d, yyyy');
  }
}
