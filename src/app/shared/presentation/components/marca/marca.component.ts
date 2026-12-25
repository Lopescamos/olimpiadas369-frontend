import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Marca de Olimpiadas 369: tres burbujas de la hoja de respuestas, la última marcada. */
@Component({
  selector: 'app-marca',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg class="simbolo" viewBox="0 0 40 16" aria-hidden="true" focusable="false">
      <circle cx="6" cy="8" r="5" fill="none" stroke="currentColor" stroke-width="1.6" />
      <circle cx="20" cy="8" r="5" fill="none" stroke="currentColor" stroke-width="1.6" />
      <circle cx="34" cy="8" r="5.8" fill="currentColor" />
    </svg>
    @if (conNombre()) {
      <span class="nombre">Olimpiadas <strong>369</strong></span>
    }
  `,
  styles: `
    :host { display: inline-flex; align-items: center; gap: 10px; line-height: 1; }
    .simbolo { width: 40px; height: 16px; flex: none; }
    .nombre { font-size: 15px; font-weight: 500; letter-spacing: -0.005em; white-space: nowrap; }
    .nombre strong { font-weight: 700; }
  `,
})
export class MarcaComponent {
  readonly conNombre = input(true);
}
