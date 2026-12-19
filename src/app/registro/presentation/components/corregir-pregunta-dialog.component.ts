import { Component, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatRadioModule } from '@angular/material/radio';
import { CambioClave } from '../../application/services/corregir-clave.use-case';
import { TipoCorreccion } from '../../domain/model/correccion-clave.entity';
import { Opcion } from '../../domain/model/opcion.enum';
import { OpcionesPreguntaComponent } from './opciones-pregunta.component';

export interface CorregirPreguntaData {
  numeroPregunta: number;
  opcionActual: Opcion;
  /** Ya se dio el punto a todos por esta pregunta: repetirlo lo sumaría otra vez. */
  yaInvalidada: boolean;
}

/** Cierra con un `CambioClave`, o sin valor si se cancela. */
@Component({
  selector: 'app-corregir-pregunta-dialog',
  imports: [
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatRadioModule,
    OpcionesPreguntaComponent,
  ],
  template: `
    <h2 mat-dialog-title>Corregir pregunta {{ data.numeroPregunta }}</h2>
    <mat-dialog-content class="o369-stack">
      <mat-radio-group [value]="tipo()" (change)="tipo.set($event.value)" class="tipos">
        <mat-radio-button [value]="Tipo.ErrorRegistro">La clave estaba mal registrada</mat-radio-button>
        <mat-radio-button [value]="Tipo.PreguntaMalPlanteada" [disabled]="data.yaInvalidada">
          La pregunta estaba mal planteada
        </mat-radio-button>
      </mat-radio-group>
      @if (data.yaInvalidada) {
        <p class="o369-subtitle">Ya se dio el punto a todos por esta pregunta.</p>
      }
      @if (tipo() === Tipo.ErrorRegistro) {
        <p class="o369-subtitle">Elige la respuesta correcta. Se recalculan las fichas ya confirmadas.</p>
        <app-opciones-pregunta [numero]="data.numeroPregunta" [(valor)]="opcion" />
      } @else {
        <p class="o369-subtitle">
          Se suma 1 punto a todas las fichas ya confirmadas, sin cambiar la clave. No se puede deshacer.
        </p>
      }
      <mat-form-field appearance="outline">
        <mat-label>Motivo (opcional)</mat-label>
        <input matInput [value]="motivo()" (input)="motivo.set($any($event.target).value)" />
      </mat-form-field>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancelar</button>
      <button mat-flat-button [disabled]="!cambio()" [mat-dialog-close]="cambio()">Aplicar</button>
    </mat-dialog-actions>
  `,
  styles: `
    .tipos { display: flex; flex-direction: column; }
  `,
})
export class CorregirPreguntaDialogComponent {
  readonly data = inject<CorregirPreguntaData>(MAT_DIALOG_DATA);
  readonly Tipo = TipoCorreccion;
  readonly tipo = signal(TipoCorreccion.ErrorRegistro);
  readonly opcion = signal<Opcion | null>(this.data.opcionActual);
  readonly motivo = signal('');

  /** null mientras no haya un cambio que aplicar. */
  readonly cambio = computed<CambioClave | null>(() => {
    const comun = { numeroPregunta: this.data.numeroPregunta, motivo: this.motivo() };
    if (this.tipo() === TipoCorreccion.PreguntaMalPlanteada) {
      return { tipo: TipoCorreccion.PreguntaMalPlanteada, ...comun };
    }
    const opcionNueva = this.opcion();
    if (!opcionNueva || opcionNueva === this.data.opcionActual) return null;
    return { tipo: TipoCorreccion.ErrorRegistro, opcionNueva, ...comun };
  });
}
