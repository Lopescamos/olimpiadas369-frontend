import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

/** Cierra con una `NuevaSede`, o sin valor si se cancela. */
@Component({
  selector: 'app-crear-sede-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>Nueva sede</h2>
    <mat-dialog-content>
      <form [formGroup]="form" class="o369-stack o369-dialog-form">
        <mat-form-field appearance="outline" subscriptSizing="dynamic">
          <mat-label>Nombre de la sede</mat-label>
          <input matInput formControlName="nombre" maxlength="120" />
        </mat-form-field>
        <mat-form-field appearance="outline" subscriptSizing="dynamic">
          <mat-label>Fecha del evento</mat-label>
          <input matInput type="date" formControlName="fechaEvento" />
        </mat-form-field>
        <mat-form-field appearance="outline" subscriptSizing="dynamic">
          <mat-label>Dirección (opcional)</mat-label>
          <input matInput formControlName="direccion" maxlength="255" />
        </mat-form-field>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancelar</button>
      <button mat-flat-button [disabled]="form.invalid" [mat-dialog-close]="form.getRawValue()">
        Crear
      </button>
    </mat-dialog-actions>
  `,
})
export class CrearSedeDialogComponent {
  readonly form = inject(FormBuilder).nonNullable.group({
    nombre: ['', [Validators.required, Validators.pattern(/\S/)]],
    fechaEvento: ['', Validators.required],
    direccion: [''],
  });
}
