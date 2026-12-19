import { inject, Injectable } from '@angular/core';
import { concat, last, Observable, of } from 'rxjs';
import { Usuario } from '../../domain/model/usuario.entity';
import { UsuariosApi } from '../../infrastructure/usuarios-api/usuarios-api';

/**
 * Para quien ya colaboró antes: reactiva su cuenta si hace falta y la asocia a la sede del nuevo
 * evento, sin crear otra ni perder su historial (US-02, RF-07).
 */
@Injectable({ providedIn: 'root' })
export class ReincorporarUsuarioUseCase {
  private readonly usuariosApi = inject(UsuariosApi);

  execute(usuario: Usuario, sedeId: number | null): Observable<unknown> {
    const pasos: Observable<unknown>[] = [of(null)];
    if (!usuario.estaActivo) pasos.push(this.usuariosApi.reactivar(usuario.id));
    if (sedeId !== null) pasos.push(this.usuariosApi.asignarSede(usuario.id, sedeId));
    return concat(...pasos).pipe(last());
  }
}
