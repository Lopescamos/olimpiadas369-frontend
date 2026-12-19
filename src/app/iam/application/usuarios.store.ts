import { computed, inject, Injectable, signal } from '@angular/core';
import { finalize, Observable } from 'rxjs';
import { mensajeDeError } from '../../shared/application/mensaje-error';
import { NotificationService } from '../../shared/application/notification.service';
import { normalizar } from '../../shared/domain/normalizar';
import { Rol } from '../domain/model/rol.enum';
import { Usuario } from '../domain/model/usuario.entity';
import { UsuariosApi } from '../infrastructure/usuarios-api/usuarios-api';
import { Invitacion, InvitarUsuarioUseCase } from './services/invitar-usuario.use-case';

@Injectable({ providedIn: 'root' })
export class UsuariosStore {
  private readonly api = inject(UsuariosApi);
  private readonly invitarUsuario = inject(InvitarUsuarioUseCase);
  private readonly notifier = inject(NotificationService);

  private readonly usuariosSignal = signal<Usuario[]>([]);
  private readonly cargandoSignal = signal(false);
  private readonly guardandoSignal = signal(false);
  private readonly errorSignal = signal<string | null>(null);

  readonly usuarios = this.usuariosSignal.asReadonly();
  readonly cargando = this.cargandoSignal.asReadonly();
  readonly guardando = this.guardandoSignal.asReadonly();
  readonly error = this.errorSignal.asReadonly();

  readonly busqueda = signal('');
  readonly filtrados = computed(() => {
    const texto = normalizar(this.busqueda());
    return this.usuarios().filter((u) => normalizar(u.nombreCompleto).includes(texto));
  });

  cargar(): void {
    this.cargandoSignal.set(true);
    this.errorSignal.set(null);
    this.api
      .getAll()
      .pipe(finalize(() => this.cargandoSignal.set(false)))
      .subscribe({
        next: (usuarios) => this.usuariosSignal.set(usuarios),
        error: (e) => this.errorSignal.set(mensajeDeError(e, 'No se pudo cargar los usuarios.')),
      });
  }

  /** `alCrear` corre solo si la cuenta se creó. */
  invitar(invitacion: Invitacion, alCrear: () => void): void {
    this.guardandoSignal.set(true);
    this.invitarUsuario
      .execute(invitacion)
      .pipe(finalize(() => this.guardandoSignal.set(false)))
      .subscribe({
        next: ({ sedeAsignada }) => {
          if (sedeAsignada === false) {
            this.notifier.error(
              'Invitación enviada, pero no se pudo asignar la sede. Asígnala desde la lista.',
            );
          } else {
            this.notifier.success('Invitación enviada con las credenciales al correo indicado.');
          }
          alCrear();
        },
        error: (e) =>
          this.notifier.error(
            mensajeDeError(e, 'No se pudo enviar la invitación.', {
              USUARIO_CONFLICT:
                'Ese correo ya tiene una cuenta. Búscala en Usuarios para reactivarla o asignarle la sede.',
            }),
          ),
      });
  }

  actualizar(usuario: Usuario, cambios: { nombreCompleto: string; rol: Rol }): void {
    this.ejecutar(this.api.actualizar(usuario.id, cambios), 'Usuario actualizado');
  }

  desactivar(usuario: Usuario): void {
    this.ejecutar(this.api.desactivar(usuario.id), 'Usuario desactivado');
  }

  reactivar(usuario: Usuario): void {
    this.ejecutar(this.api.reactivar(usuario.id), 'Usuario reactivado');
  }

  asignarSede(usuario: Usuario, sedeId: number): void {
    this.ejecutar(this.api.asignarSede(usuario.id, sedeId), 'Sede asignada');
  }

  private ejecutar(operacion: Observable<unknown>, exito: string): void {
    operacion.subscribe({
      next: () => {
        this.notifier.success(exito);
        this.cargar();
      },
      error: (e) => this.notifier.error(mensajeDeError(e, 'No se pudo guardar el cambio.')),
    });
  }
}
