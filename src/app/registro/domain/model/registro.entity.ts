import { BaseEntity } from '../../../shared/infrastructure/base-entity';
import { EstadoRegistro } from './estado-registro.enum';
import { Opcion } from './opcion.enum';

export interface RespuestaAlumno {
  numero: number;
  marcada: Opcion | null;
  anulada: boolean;
  confianza: number;
}

export class Registro implements BaseEntity {
  constructor(
    public readonly id: number,
    public readonly bloqueId: number,
    public readonly loteId: number,
    public readonly imagenId: number | null,
    public readonly nombre: string,
    public readonly apellidos: string,
    public readonly colegio: string,
    public readonly estado: EstadoRegistro,
    public readonly correctas: number,
    public readonly incorrectas: number,
    public readonly puntaje: number,
    public readonly horaFinalizacion: string | null,
    public readonly respuestas: RespuestaAlumno[],
    public readonly observaciones: string | null,
    public readonly confianzaGlobal: number,
  ) {}

  get requiereRevision(): boolean {
    return this.estado !== EstadoRegistro.Confirmado || this.confianzaGlobal < 0.8;
  }
}
