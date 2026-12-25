import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { SedesStore } from '../../../registro/application/sedes.store';
import { Rol, ROL_LABEL } from '../../domain/model/rol.enum';
import { Usuario } from '../../domain/model/usuario.entity';

const IMPORTS = [
  ReactiveFormsModule,
  MatDialogModule,
  MatFormFieldModule,
  MatInputModule,
  MatSelectModule,
  MatButtonModule,
];

/** Cierra con `{ nombreCompleto, rol }`, o sin valor si se cancela. */
@Component({
  selector: 'app-editar-usuario-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: IMPORTS,
  template: `
    <h2 mat-dialog-title>Editar usuario</h2>
    <mat-dialog-content>
      <form [formGroup]="form" class="o369-stack o369-dialog-form">
        <mat-form-field appearance="outline" subscriptSizing="dynamic">
          <mat-label>Nombre completo</mat-label>
          <input matInput formControlName="nombreCompleto" />
        </mat-form-field>
        <mat-form-field appearance="outline" subscriptSizing="dynamic">
          <mat-label>Rol</mat-label>
          <mat-select formControlName="rol">
            @for (rol of roles; track rol) {
              <mat-option [value]="rol">{{ ROL_LABEL[rol] }}</mat-option>
            }
          </mat-select>
        </mat-form-field>
        <p class="o369-subtitle">Si cambias el rol, se aplica cuando la persona vuelva a iniciar sesión.</p>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancelar</button>
      <button mat-flat-button [disabled]="form.invalid" [mat-dialog-close]="form.getRawValue()">
        Guardar
      </button>
    </mat-dialog-actions>
  `,
})
export class EditarUsuarioDialogComponent {
  private readonly usuario = inject<Usuario>(MAT_DIALOG_DATA);
  readonly ROL_LABEL = ROL_LABEL;
  readonly roles = Object.values(Rol);
  readonly form = inject(FormBuilder).nonNullable.group({
    nombreCompleto: [this.usuario.nombreCompleto, [Validators.required, Validators.pattern(/\S/)]],
    rol: [this.usuario.rol, Validators.required],
  });
}

/** Cierra con el id de la sede, o sin valor si se cancela. */
@Component({
  selector: 'app-asignar-sede-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: IMPORTS,
  template: `
    <h2 mat-dialog-title>Asignar sede</h2>
    <mat-dialog-content>
      <p>{{ usuario.nombreCompleto }}</p>
      <mat-form-field appearance="outline" class="full-width" subscriptSizing="dynamic">
        <mat-label>Sede</mat-label>
        <mat-select [formControl]="sedeId">
          @for (sede of sedes.sedes(); track sede.id) {
            <mat-option [value]="sede.id">{{ sede.nombre }}</mat-option>
          }
        </mat-select>
      </mat-form-field>
      @if (sedes.error(); as error) {
        <p class="o369-error">{{ error }}</p>
      }
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancelar</button>
      <button mat-flat-button [disabled]="sedeId.invalid" [mat-dialog-close]="sedeId.value">
        Asignar
      </button>
    </mat-dialog-actions>
  `,
})
export class AsignarSedeDialogComponent {
  readonly usuario = inject<Usuario>(MAT_DIALOG_DATA);
  readonly sedes = inject(SedesStore);
  readonly sedeId = new FormControl<number | null>(null, Validators.required);

  constructor() {
    this.sedes.cargar();
  }
}
