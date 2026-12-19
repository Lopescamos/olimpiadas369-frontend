import { inject, Injectable } from '@angular/core';
import { catchError, map, Observable, of, switchMap } from 'rxjs';
import { Rol } from '../../domain/model/rol.enum';
import { Usuario } from '../../domain/model/usuario.entity';
import { UsuariosApi } from '../../infrastructure/usuarios-api/usuarios-api';

export interface Invitacion {
  nombreCompleto: string;
  correo: string;
  rol: Rol;
  sedeId: number | null;
}

export interface ResultadoInvitacion {
  usuario: Usuario;
  /** null si no se pidió sede. */
  sedeAsignada: boolean | null;
}

/**
 * Crea la cuenta y la asocia a la sede. Son dos llamadas: si falla la segunda, la cuenta ya
 * existe y el correo ya salió, así que no se trata como un error de la invitación.
 */
@Injectable({ providedIn: 'root' })
export class InvitarUsuarioUseCase {
  private readonly usuariosApi = inject(UsuariosApi);

  execute({ sedeId, ...datos }: Invitacion): Observable<ResultadoInvitacion> {
    return this.usuariosApi.invitar(datos).pipe(
      switchMap((usuario) => {
        if (sedeId === null) return of({ usuario, sedeAsignada: null });
        return this.usuariosApi.asignarSede(usuario.id, sedeId).pipe(
          map(() => ({ usuario, sedeAsignada: true })),
          catchError(() => of({ usuario, sedeAsignada: false })),
        );
      }),
    );
  }
}
