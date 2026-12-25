import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { UsuariosStore } from '../../../iam/application/usuarios.store';
import { Curso } from '../../domain/model/curso.enum';
import { Grado } from '../../domain/model/grado.enum';
import { Nivel } from '../../domain/model/nivel.enum';
import { ExamenFieldsComponent } from './examen-fields.component';

/** Cierra con un `NuevoBloque`, o sin valor si se cancela. Solo lo abre un administrador. */
@Component({
  selector: 'app-crear-bloque-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatSelectModule,
    MatButtonModule,
    ExamenFieldsComponent,
  ],
  template: `
    <h2 mat-dialog-title>Nuevo bloque</h2>
    <mat-dialog-content>
      <div class="o369-stack o369-dialog-form">
        <app-examen-fields [form]="examen" />
        <mat-form-field appearance="outline" subscriptSizing="dynamic">
          <mat-label>Tutor asignado (opcional)</mat-label>
          <mat-select [formControl]="tutorAsignadoId">
            <mat-option [value]="null">Sin asignar</mat-option>
            @for (u of activos(); track u.id) {
              <mat-option [value]="u.id">{{ u.nombreCompleto }}</mat-option>
            }
          </mat-select>
        </mat-form-field>
      </div>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancelar</button>
      <button mat-flat-button [disabled]="examen.invalid" [mat-dialog-close]="valor()">Crear</button>
    </mat-dialog-actions>
  `,
})
export class CrearBloqueDialogComponent {
  private readonly usuarios = inject(UsuariosStore);
  readonly activos = computed(() => this.usuarios.usuarios().filter((u) => u.estaActivo));

  readonly examen = new FormGroup({
    curso: new FormControl(Curso.Matematica, { nonNullable: true }),
    nivel: new FormControl(Nivel.Primaria, { nonNullable: true }),
    grado: new FormControl<Grado | null>(null, Validators.required),
  });
  readonly tutorAsignadoId = new FormControl<number | null>(null);

  constructor() {
    this.usuarios.cargar();
  }

  valor() {
    return { ...this.examen.getRawValue(), tutorAsignadoId: this.tutorAsignadoId.value };
  }
}
