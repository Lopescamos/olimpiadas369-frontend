import { BaseEntity } from '../../../shared/infrastructure/base-entity';
import { Curso } from './curso.enum';
import { Nivel } from './nivel.enum';

export class Bloque implements BaseEntity {
  constructor(
    public readonly id: number,
    public readonly sedeId: number,
    public readonly curso: Curso,
    public readonly nivel: Nivel,
    public readonly grado: string,
    public readonly completado: boolean,
    public readonly bloqueadoPor: number | null,
    public readonly claveCargada: boolean,
    public readonly totalRegistros: number,
    public readonly registrosConfirmados: number,
  ) {}

  get avance(): number {
    if (this.totalRegistros === 0) return 0;
    return this.registrosConfirmados / this.totalRegistros;
  }

  get listoParaCapturar(): boolean {
    return this.claveCargada;
  }
}
