import { BaseEntity } from '../../../shared/infrastructure/base-entity';

export class Sede implements BaseEntity {
  private _id: number;
  private _nombre: string;
  private _direccion: string | null;
  private _activa: boolean;

  constructor(props: { id: number; nombre: string; direccion?: string | null; activa?: boolean }) {
    this._id = props.id;
    this._nombre = props.nombre;
    this._direccion = props.direccion ?? null;
    this._activa = props.activa ?? true;
  }

  get id() { return this._id; }
  get nombre() { return this._nombre; }
  get direccion() { return this._direccion; }
  get activa() { return this._activa; }
}
