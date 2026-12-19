import { BaseAssembler } from '../../../shared/infrastructure/base-assembler';
import { EstadoUsuario } from '../../domain/model/estado-usuario.enum';
import { Rol } from '../../domain/model/rol.enum';
import { Usuario } from '../../domain/model/usuario.entity';
import { UsuarioResource } from './usuario-response';

export class UsuarioAssembler implements BaseAssembler<Usuario, UsuarioResource, UsuarioResource[]> {
  toEntityFromResource(r: UsuarioResource): Usuario {
    return new Usuario(
      r.id,
      r.nombreCompleto,
      r.correo,
      r.rol as Rol,
      r.estado as EstadoUsuario,
      r.desactivadoEn ? new Date(r.desactivadoEn) : null,
    );
  }

  toEntitiesFromResponse(response: UsuarioResource[]): Usuario[] {
    return response.map((r) => this.toEntityFromResource(r));
  }
}
