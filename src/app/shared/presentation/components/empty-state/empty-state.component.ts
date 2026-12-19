import { Component, Input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [MatIconModule],
  template: `
    <div class="empty">
      <mat-icon>{{ icon }}</mat-icon>
      <div class="title">{{ title }}</div>
      @if (message) {
        <div class="message">{{ message }}</div>
      }
      <ng-content />
    </div>
  `,
  styles: [
    `
      .empty {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: var(--o369-space-6) var(--o369-space-4);
        color: var(--o369-text-muted);
        text-align: center;
      }
      mat-icon {
        font-size: 48px;
        width: 48px;
        height: 48px;
        margin-bottom: var(--o369-space-3);
      }
      .title {
        font-weight: 600;
        color: var(--o369-text);
        margin-bottom: var(--o369-space-1);
      }
      .message {
        font-size: 14px;
      }
    `,
  ],
})
export class EmptyStateComponent {
  @Input() icon = 'inbox';
  @Input() title = 'Sin datos';
  @Input() message?: string;
}
