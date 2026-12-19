import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { CurrentSedeStore } from '../../shared/application/current-sede.store';
import { mensajeDeError } from '../../shared/application/mensaje-error';
import { NotificationService } from '../../shared/application/notification.service';
import { SesionVencidaService } from '../../shared/application/sesion-vencida.service';
import { Sesion } from '../domain/model/sesion';
import { AuthenticationApi } from '../infrastructure/authentication-api/authentication-api';
import { toSesionFromToken } from '../infrastructure/authentication-api/sesion-assembler';
import { TokenStorage } from '../infrastructure/authentication-api/token-storage';
import { UsuariosApi } from '../infrastructure/usuarios-api/usuarios-api';

@Injectable({ providedIn: 'root' })
export class SesionStore {
  private readonly authApi = inject(AuthenticationApi);
  private readonly usuariosApi = inject(UsuariosApi);
  private readonly tokens = inject(TokenStorage);
  private readonly sede = inject(CurrentSedeStore);
  private readonly notifier = inject(NotificationService);
  private readonly router = inject(Router);

  private readonly sesion = signal<Sesion | null>(null);
  private readonly nombre = signal<string | null>(null);
  private readonly iniciandoSignal = signal(false);

  readonly iniciando = this.iniciandoSignal.asReadonly();
  readonly usuarioId = computed(() => this.sesion()?.usuarioId ?? null);
  readonly esAdmin = computed(() => this.sesion()?.esAdmin ?? false);
  /** El correo sirve de respaldo mientras llega el nombre, o si no se pudo obtener. */
  readonly nombreVisible = computed(() => this.nombre() ?? this.sesion()?.correo ?? '');

  constructor() {
    inject(SesionVencidaService).avisos$.subscribe(() => this.alVencer());
    const token = this.tokens.leer();
    if (token) this.abrir(token);
  }

  /** Incluye la vigencia: un token vencido no cuenta como sesión. */
  estaAutenticado(): boolean {
    return this.sesion()?.estaVigente() ?? false;
  }

  iniciar(correo: string, password: string): void {
    this.iniciandoSignal.set(true);
    this.authApi
      .login({ correo, password })
      .pipe(finalize(() => this.iniciandoSignal.set(false)))
      .subscribe({
        next: (token) => {
          this.tokens.guardar(token);
          this.abrir(token);
          this.router.navigateByUrl('/app/dashboard');
        },
        error: (e) =>
          this.notifier.error(
            mensajeDeError(e, 'No se pudo iniciar sesión.', {
              UNAUTHORIZED: 'Correo o contraseña incorrectos.',
              FORBIDDEN: 'Tu cuenta está desactivada. Pide a un administrador que la reactive.',
            }),
          ),
      });
  }

  cerrar(): void {
    this.limpiar();
    this.sede.clear();
    this.router.navigateByUrl('/login');
  }

  private abrir(token: string): void {
    const sesion = toSesionFromToken(token);
    if (!sesion?.estaVigente()) {
      this.limpiar();
      return;
    }
    this.sesion.set(sesion);
    this.nombre.set(null);
    this.usuariosApi.getById(sesion.usuarioId).subscribe({
      next: (usuario) => {
        if (this.usuarioId() === usuario.id) this.nombre.set(usuario.nombreCompleto);
      },
      // Sin nombre se muestra el correo; no hace falta interrumpir.
      error: () => undefined,
    });
  }

  /** Varias peticiones pueden fallar a la vez: solo la primera avisa. */
  private alVencer(): void {
    if (!this.sesion()) return;
    this.limpiar();
    this.notifier.info('Tu sesión venció. Vuelve a iniciar sesión.');
    this.router.navigateByUrl('/login');
  }

  private limpiar(): void {
    this.tokens.borrar();
    this.sesion.set(null);
    this.nombre.set(null);
  }
}
