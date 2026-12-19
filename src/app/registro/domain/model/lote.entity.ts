import { BaseEntity } from '../../../shared/infrastructure/base-entity';
import { EstadoLote } from './estado-lote.enum';

export class Lote implements BaseEntity {
  constructor(
    public readonly id: number,
    public readonly bloqueId: number,
    public readonly estado: EstadoLote,
    public readonly totalFotos: number,
    public readonly fotosSubidas: number,
    public readonly creadoEn: Date,
  ) {}

  get avance(): number {
    if (this.totalFotos === 0) return 0;
    return this.fotosSubidas / this.totalFotos;
  }
}
