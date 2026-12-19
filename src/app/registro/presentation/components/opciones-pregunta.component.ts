import { Component, input, model } from '@angular/core';
import { Opcion, OPCIONES } from '../../domain/model/opcion.enum';

/** Las cinco opciones A-E de una pregunta, como grupo de una sola elección. */
@Component({
  selector: 'app-opciones-pregunta',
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
    button { width: 36px; height: 36px; border-radius: 50%; border: 1px solid var(--o369-border); background: var(--o369-surface); color: var(--o369-text); font: inherit; font-weight: 500; cursor: pointer; }
    button:disabled { cursor: default; color: var(--o369-text-muted); }
    button.elegida { background: var(--o369-primary); border-color: var(--o369-primary); color: #fff; }
  `,
})
export class OpcionesPreguntaComponent {
  readonly numero = input.required<number>();
  readonly valor = model<Opcion | null>(null);
  readonly soloLectura = input(false);
  readonly opciones = OPCIONES;
}
