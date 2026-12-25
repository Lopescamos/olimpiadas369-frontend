import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmDialogComponent } from '../../../../shared/presentation/components/confirm-dialog/confirm-dialog.component';
import { UsuariosStore } from '../../../application/usuarios.store';
import { Rol } from '../../../domain/model/rol.enum';
import { Usuario } from '../../../domain/model/usuario.entity';
import { SedesStore } from '../../../../registro/application/sedes.store';

@Component({
  selector: 'app-invitar-usuario-view',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
  ],
  template: `
    <div class="o369-page o369-stack">
      <header class="o369-encabezado">
        <div>
          <button mat-button type="button" class="volver" (click)="volver()">
            <mat-icon>arrow_back</mat-icon> Usuarios
          </button>
          <h1 class="o369-title">Invitar usuario</h1>
          <p class="o369-subtitle">El sistema genera la contraseña y la envía al correo indicado.</p>
        </div>
      </header>
      <form [formGroup]="form" (ngSubmit)="submit()" class="o369-card formulario">
        <div class="campos">
          <mat-form-field appearance="outline" class="ancho-completo" subscriptSizing="dynamic">
            <mat-label>Nombre completo</mat-label>
            <input matInput formControlName="nombreCompleto" autocomplete="name" />
          </mat-form-field>
          <mat-form-field appearance="outline" class="ancho-completo" subscriptSizing="dynamic">
            <mat-label>Correo</mat-label>
            <input matInput type="email" formControlName="correo" autocomplete="email" />
          </mat-form-field>
          <mat-form-field appearance="outline" subscriptSizing="dynamic">
            <mat-label>Rol</mat-label>
            <mat-select formControlName="rol">
              <mat-option [value]="Rol.Tutor">Tutor</mat-option>
              <mat-option [value]="Rol.Admin">Administrador</mat-option>
            </mat-select>
          </mat-form-field>
          <mat-form-field appearance="outline" subscriptSizing="dynamic">
            <mat-label>Sede (opcional)</mat-label>
            <mat-select formControlName="sedeId">
              <mat-option [value]="null">Sin sede</mat-option>
              @for (s of sedes.sedes(); track s.id) {
                <mat-option [value]="s.id">{{ s.nombre }}</mat-option>
              }
            </mat-select>
          </mat-form-field>
        </div>
        <div class="pie">
          <button mat-button type="button" (click)="volver()">Cancelar</button>
          <button mat-flat-button type="submit" [disabled]="form.invalid || usuarios.guardando()">
            <mat-icon>send</mat-icon> Enviar invitación
          </button>
        </div>
      </form>
    </div>
  `,
  styles: `
    .volver { margin: 0 0 8px -12px; color: var(--o369-text-muted); }
    .formulario { max-width: 720px; padding: 0; }
    .campos { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; padding: 24px; }
    .ancho-completo { grid-column: 1 / -1; }
    .pie { display: flex; justify-content: flex-end; gap: 8px; padding: 16px 24px; border-top: 1px solid var(--o369-border); background: var(--o369-surface-alt); border-radius: 0 0 var(--o369-radius) var(--o369-radius); }
    @media (max-width: 600px) {
      .campos { grid-template-columns: 1fr; padding: 16px; }
      .pie { padding: 12px 16px; }
    }
  `,
})
export class InvitarUsuarioViewComponent {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);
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
    const invitacion = this.form.getRawValue();
    this.usuarios.invitar(
      invitacion,
      () => this.volver(),
      (existente) => this.ofrecerReincorporar(existente, invitacion.sedeId),
    );
  }

  private ofrecerReincorporar(usuario: Usuario, sedeId: number | null): void {
    const sede = this.sedes.sedes().find((s) => s.id === sedeId);
    if (usuario.estaActivo && !sede) {
      this.usuarios.avisarCuentaActiva(usuario);
      return;
    }
    const acciones = [
      usuario.estaActivo ? null : 'reactivar su cuenta',
      sede ? `asignarla a ${sede.nombre}` : null,
    ].filter(Boolean);
    this.dialog
      .open(ConfirmDialogComponent, {
        data: {
          title: 'Esa persona ya tiene cuenta',
          message: `${usuario.nombreCompleto} (${usuario.correo}) ya colaboró antes. ¿Quieres ${acciones.join(' y ')}? Conserva su contraseña, su rol y su historial.`,
          confirmLabel: usuario.estaActivo ? 'Asignar' : 'Reactivar',
        },
      })
      .afterClosed()
      .subscribe((ok) => {
        if (ok) this.usuarios.reincorporar(usuario, sede?.id ?? null, () => this.volver());
      });
  }

  volver(): void {
    this.router.navigateByUrl('/app/usuarios');
  }
}
