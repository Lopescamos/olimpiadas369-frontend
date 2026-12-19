import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { UsuariosApi } from '../../../infrastructure/usuarios-api/usuarios-api';
import { Rol } from '../../../domain/model/rol.enum';
import { SedesApi } from '../../../../registro/infrastructure/sedes-api/sedes-api';
import { Sede } from '../../../../registro/domain/model/sede.entity';
import { NotificationService } from '../../../../shared/presentation/services/notification.service';

@Component({
  selector: 'app-invitar-usuario-view',
  standalone: true,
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
        El sistema generará automáticamente usuario y contraseña, y los enviará al correo indicado.
      </p>
      <mat-card>
        <form [formGroup]="form" (ngSubmit)="submit()" class="o369-stack" style="padding:16px">
          <mat-form-field appearance="outline">
            <mat-label>Nombre</mat-label>
            <input matInput formControlName="nombre" />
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
            <mat-label>Sede asignada</mat-label>
            <mat-select formControlName="sedeId">
              @for (s of sedes(); track s.id) {
                <mat-option [value]="s.id">{{ s.nombre }}</mat-option>
              }
            </mat-select>
          </mat-form-field>
          <div class="o369-row">
            <button mat-button type="button" (click)="cancelar()">Cancelar</button>
            <span style="flex:1"></span>
            <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid">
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
  private readonly api = inject(UsuariosApi);
  private readonly sedesApi = inject(SedesApi);
  private readonly router = inject(Router);
  private readonly notifier = inject(NotificationService);

  readonly Rol = Rol;
  readonly sedes = signal<Sede[]>([]);

  readonly form = this.fb.nonNullable.group({
    nombre: ['', Validators.required],
    correo: ['', [Validators.required, Validators.email]],
    rol: [Rol.Tutor, Validators.required],
    sedeId: [null as number | null],
  });

  constructor() {
    this.sedesApi.listAll().subscribe((lista) => this.sedes.set(lista));
  }

  submit(): void {
    if (this.form.invalid) return;
    const { nombre, correo, rol, sedeId } = this.form.getRawValue();
    this.api.create({ nombre, correo, rol, sedeId: sedeId ?? undefined }).subscribe({
      next: () => {
        this.notifier.success('Invitación enviada. Se envió usuario y contraseña al correo indicado.');
        this.router.navigateByUrl('/app/usuarios');
      },
      error: () => this.notifier.error('No se pudo enviar la invitación. Verifica los datos.'),
    });
  }

  cancelar(): void {
    this.router.navigateByUrl('/app/usuarios');
  }
}
