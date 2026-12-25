import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { CambioClave } from '../../application/services/corregir-clave.use-case';
import { TipoCorreccion } from '../../domain/model/correccion-clave.entity';
import { Opcion } from '../../domain/model/opcion.enum';
import { OpcionesPreguntaComponent } from './opciones-pregunta.component';

export interface CorregirPreguntaData {
  tipo: TipoCorreccion;
  numeroPregunta: number;
  opcionActual: Opcion;
}

/** Cierra con un `CambioClave`, o sin valor si se cancela. */
@Component({
  selector: 'app-corregir-pregunta-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    OpcionesPreguntaComponent,
  ],
  template: `
    <h2 mat-dialog-title>
      {{ esCasoA ? 'Corregir opción' : 'Dar el punto a todos' }}: pregunta {{ data.numeroPregunta }}
    </h2>
    <mat-dialog-content>
      <div class="o369-stack">
      @if (esCasoA) {
        <p class="o369-subtitle">La clave estaba mal registrada. Se recalculan las fichas ya confirmadas, en todas las sedes.</p>
        <app-opciones-pregunta [numero]="data.numeroPregunta" [(valor)]="opcion" />
      } @else {
        <p class="o369-subtitle">
          La pregunta estaba mal planteada. Se suma 1 punto a las fichas ya confirmadas, en todas las sedes, sin cambiar la clave. No se puede deshacer.
        </p>
      }
      <mat-form-field appearance="outline" subscriptSizing="dynamic">
        <mat-label>Motivo (opcional)</mat-label>
        <input matInput [value]="motivo()" (input)="motivo.set($any($event.target).value)" />
      </mat-form-field>
      </div>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancelar</button>
      <button mat-flat-button [disabled]="!cambio()" [mat-dialog-close]="cambio()">Aplicar</button>
    </mat-dialog-actions>
  `,
})
export class CorregirPreguntaDialogComponent {
  readonly data = inject<CorregirPreguntaData>(MAT_DIALOG_DATA);
  readonly esCasoA = this.data.tipo === TipoCorreccion.ErrorRegistro;
  readonly opcion = signal<Opcion | null>(this.data.opcionActual);
  readonly motivo = signal('');

  /** null mientras no haya un cambio que aplicar. */
  readonly cambio = computed<CambioClave | null>(() => {
    const comun = { numeroPregunta: this.data.numeroPregunta, motivo: this.motivo() };
    if (!this.esCasoA) {
      return { tipo: TipoCorreccion.PreguntaMalPlanteada, ...comun };
    }
    const opcionNueva = this.opcion();
    if (!opcionNueva || opcionNueva === this.data.opcionActual) return null;
    return { tipo: TipoCorreccion.ErrorRegistro, opcionNueva, ...comun };
  });
}
