import { computed, Injectable, signal } from '@angular/core';
import { AuthenticationApi } from '../infrastructure/authentication-api/authentication-api';
import { Rol } from '../domain/model/rol.enum';

interface CurrentUserState {
  id: number;
  nombre: string;
  correo: string;
  rol: Rol;
}

@Injectable({ providedIn: 'root' })
export class CurrentUserService {
  private readonly state = signal<CurrentUserState | null>(this.readInitial());

  readonly displayName = computed(() => this.state()?.nombre ?? 'Invitado');
  readonly rol = computed(() => this.state()?.rol ?? null);
  readonly isAdmin = computed(() => this.state()?.rol === Rol.Admin);
  readonly isAuthenticated = computed(() => this.state() !== null);

  constructor(private readonly auth: AuthenticationApi) {
    const stored = auth.getStoredUser();
    if (stored) {
      this.state.set({
        id: stored.usuarioId,
        nombre: stored.nombre,
        correo: stored.correo,
        rol: stored.rol as Rol,
      });
    }
  }

  refresh(): void {
    this.state.set(this.readInitial());
  }

  clear(): void {
    this.state.set(null);
  }

  private readInitial(): CurrentUserState | null {
    const u = this.auth?.getStoredUser?.();
    if (!u) return null;
    return { id: u.usuarioId, nombre: u.nombre, correo: u.correo, rol: u.rol as Rol };
  }
}
