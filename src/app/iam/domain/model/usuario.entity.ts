import { BaseEntity } from '../../../shared/infrastructure/base-entity';
import { EstadoUsuario } from './estado-usuario.enum';
import { Rol } from './rol.enum';

export class Usuario implements BaseEntity {
  private _id: number;
  private _nombre: string;
  private _correo: string;
  private _rol: Rol;
  private _estado: EstadoUsuario;
  private _sedeIds: number[];

  constructor(props: {
    id: number;
    nombre: string;
    correo: string;
    rol: Rol;
    estado: EstadoUsuario;
    sedeIds: number[];
  }) {
    this._id = props.id;
    this._nombre = props.nombre;
    this._correo = props.correo;
    this._rol = props.rol;
    this._estado = props.estado;
    this._sedeIds = props.sedeIds;
  }

  get id() { return this._id; }
  get nombre() { return this._nombre; }
  get correo() { return this._correo; }
  get rol() { return this._rol; }
  get estado() { return this._estado; }
  get sedeIds() { return this._sedeIds; }

  get esAdmin(): boolean { return this._rol === Rol.Admin; }
  get estaActivo(): boolean { return this._estado === EstadoUsuario.Activo; }
}
