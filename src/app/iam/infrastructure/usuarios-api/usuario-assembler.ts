import { BaseAssembler } from '../../../shared/infrastructure/base-assembler';
import { EstadoUsuario } from '../../domain/model/estado-usuario.enum';
import { Rol } from '../../domain/model/rol.enum';
import { Usuario } from '../../domain/model/usuario.entity';
import { UsuarioResource } from './usuario-response';

export class UsuarioAssembler implements BaseAssembler<Usuario, UsuarioResource, UsuarioResource[]> {
  toEntityFromResource(r: UsuarioResource): Usuario {
    return new Usuario({
      id: r.id,
      nombre: r.nombre,
      correo: r.correo,
      rol: (r.rol as Rol) ?? Rol.Tutor,
      estado: (r.estado as EstadoUsuario) ?? EstadoUsuario.Activo,
      sedeIds: r.sedeIds ?? [],
    });
  }

  toEntitiesFromResponse(response: UsuarioResource[]): Usuario[] {
    return (response ?? []).map((r) => this.toEntityFromResource(r));
  }
}
