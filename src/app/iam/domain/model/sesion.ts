import { Rol } from './rol.enum';

/** Quién inició sesión, según el token. El nombre no viene en el token. */
export class Sesion {
  constructor(
    readonly usuarioId: number,
    readonly correo: string,
    readonly rol: Rol,
    readonly expiraEn: Date,
  ) {}

  get esAdmin(): boolean {
    return this.rol === Rol.Admin;
  }

  estaVigente(ahora = new Date()): boolean {
    return this.expiraEn > ahora;
  }
}
