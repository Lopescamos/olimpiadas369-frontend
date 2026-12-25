import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { Opcion, OPCIONES } from '../../domain/model/opcion.enum';

/** Las cinco opciones A-E de una pregunta, como burbujas de la hoja de respuestas. */
@Component({
  selector: 'app-opciones-pregunta',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="opciones" role="radiogroup" [attr.aria-label]="'Pregunta ' + numero()">
      @for (opcion of opciones; track opcion) {
        <button
          type="button"
          role="radio"
          [attr.aria-checked]="valor() === opcion"
          [class.elegida]="valor() === opcion"
          [disabled]="soloLectura()"
          (click)="valor.set(opcion)"
        >
          {{ opcion }}
        </button>
      }
    </div>
  `,
  styles: `
    .opciones { display: flex; gap: 6px; }
    button {
      display: inline-grid; place-items: center;
      width: 34px; height: 34px; padding: 0;
      border-radius: 50%; border: 1.5px solid #b4bdca; box-sizing: border-box;
      background: var(--o369-surface); color: #4c5667;
      font: inherit; font-size: 13px; font-weight: 600;
      cursor: pointer;
      transition: background-color 150ms ease-out, border-color 150ms ease-out, color 150ms ease-out;
    }
    button:hover:enabled { border-color: var(--o369-primary); color: var(--o369-primary); background: var(--o369-primary-soft); }
    button:disabled { cursor: default; border-color: #d3d9e1; color: #8e98a8; }
    button.elegida, button.elegida:hover:enabled { background: var(--o369-ink); border-color: var(--o369-ink); color: #ffffff; }
    button.elegida:disabled { background: var(--o369-ink); border-color: var(--o369-ink); color: #ffffff; }
    @media (pointer: coarse) {
      button { width: 40px; height: 40px; }
    }
  `,
})
export class OpcionesPreguntaComponent {
  readonly numero = input.required<number>();
  readonly valor = model<Opcion | null>(null);
  readonly soloLectura = input(false);
  readonly opciones = OPCIONES;
}
