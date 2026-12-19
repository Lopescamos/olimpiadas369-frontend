import { BaseEntity } from '../../../shared/domain/model/base-entity';
import { EstadoUsuario } from './estado-usuario.enum';
import { Rol } from './rol.enum';

export class Usuario implements BaseEntity {
  constructor(
    readonly id: number,
    readonly nombreCompleto: string,
    readonly correo: string,
    readonly rol: Rol,
    readonly estado: EstadoUsuario,
    readonly desactivadoEn: Date | null,
  ) {}

  get estaActivo(): boolean {
    return this.estado === EstadoUsuario.Activo;
  }
}
