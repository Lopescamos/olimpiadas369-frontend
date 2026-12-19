import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { UsuariosStore } from '../../../application/usuarios.store';
import { Rol } from '../../../domain/model/rol.enum';
import { SedesStore } from '../../../../registro/application/sedes.store';

@Component({
  selector: 'app-invitar-usuario-view',
  imports: [
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
  ],
  template: `
    <div class="o369-page o369-stack">
      <h1 class="o369-title">Invitar usuario</h1>
      <p class="o369-subtitle">
        El sistema genera la contraseña y la envía al correo indicado.
      </p>
      <mat-card>
        <form [formGroup]="form" (ngSubmit)="submit()" class="o369-stack" style="padding:16px">
          <mat-form-field appearance="outline">
            <mat-label>Nombre completo</mat-label>
            <input matInput formControlName="nombreCompleto" />
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Correo</mat-label>
            <input matInput type="email" formControlName="correo" />
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Rol</mat-label>
            <mat-select formControlName="rol">
              <mat-option [value]="Rol.Tutor">Tutor</mat-option>
              <mat-option [value]="Rol.Admin">Administrador</mat-option>
            </mat-select>
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Sede (opcional)</mat-label>
            <mat-select formControlName="sedeId">
              <mat-option [value]="null">Sin sede</mat-option>
              @for (s of sedes.sedes(); track s.id) {
                <mat-option [value]="s.id">{{ s.nombre }}</mat-option>
              }
            </mat-select>
          </mat-form-field>
          <div class="o369-row">
            <button mat-button type="button" (click)="volver()">Cancelar</button>
            <span style="flex:1"></span>
            <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid || usuarios.guardando()">
              Enviar invitación
            </button>
          </div>
        </form>
      </mat-card>
    </div>
  `,
})
export class InvitarUsuarioViewComponent {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  readonly usuarios = inject(UsuariosStore);
  readonly sedes = inject(SedesStore);

  readonly Rol = Rol;

  readonly form = this.fb.nonNullable.group({
    nombreCompleto: ['', [Validators.required, Validators.pattern(/\S/)]],
    correo: ['', [Validators.required, Validators.email]],
    rol: [Rol.Tutor, Validators.required],
    sedeId: [null as number | null],
  });

  constructor() {
    this.sedes.cargar();
  }

  submit(): void {
    if (this.form.invalid || this.usuarios.guardando()) return;
    this.usuarios.invitar(this.form.getRawValue(), () => this.volver());
  }

  volver(): void {
    this.router.navigateByUrl('/app/usuarios');
  }
}
