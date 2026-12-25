import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-empty-state',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [MatIconModule],
  template: `
    <div class="empty">
      <span class="icono" aria-hidden="true"><mat-icon>{{ icon }}</mat-icon></span>
      <div class="title">{{ title }}</div>
      @if (message) {
        <div class="message">{{ message }}</div>
      }
      <div class="acciones"><ng-content /></div>
    </div>
  `,
  styles: [
    `
      :host { display: block; }
      .empty {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 48px 24px;
        text-align: center;
        background: var(--o369-surface);
        border: 1px dashed #c9d0da;
        border-radius: var(--o369-radius);
      }
      .icono {
        display: inline-grid;
        place-items: center;
        width: 48px;
        height: 48px;
        border-radius: 50%;
        border: 1.5px solid var(--o369-border);
        color: var(--o369-text-muted);
        margin-bottom: 16px;
      }
      .icono mat-icon { font-size: 24px; width: 24px; height: 24px; }
      .title {
        font-weight: 600;
        font-size: 16px;
        color: var(--o369-ink);
      }
      .message {
        margin-top: 4px;
        max-width: 42ch;
        font-size: 14px;
        color: var(--o369-text-muted);
        text-wrap: pretty;
      }
      .acciones:not(:empty) { margin-top: 16px; }
    `,
  ],
})
export class EmptyStateComponent {
  @Input() icon = 'inbox';
  @Input() title = 'Sin datos';
  @Input() message?: string;
}
