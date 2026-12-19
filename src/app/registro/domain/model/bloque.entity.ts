import { BaseEntity } from '../../../shared/domain/model/base-entity';
import { Curso } from './curso.enum';
import { Examen } from './examen';
import { Grado } from './grado.enum';
import { Nivel } from './nivel.enum';

export type EstadoBloque = 'LIBRE' | 'TOMADO' | 'COMPLETADO';

export const ESTADO_BLOQUE_LABEL: Record<EstadoBloque, string> = {
  LIBRE: 'Libre',
  TOMADO: 'En curso',
  COMPLETADO: 'Completado',
};

export class Bloque implements BaseEntity, Examen {
  constructor(
    readonly id: number,
    readonly sedeId: number,
    readonly curso: Curso,
    readonly nivel: Nivel,
    readonly grado: Grado,
    readonly tutorAsignadoId: number | null,
    readonly bloqueadoDesde: Date | null,
    readonly completado: boolean,
  ) {}

  get estado(): EstadoBloque {
    if (this.completado) return 'COMPLETADO';
    return this.bloqueadoDesde ? 'TOMADO' : 'LIBRE';
  }
}
