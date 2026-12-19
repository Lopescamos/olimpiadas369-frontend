import { BaseEntity } from '../../../shared/domain/model/base-entity';

/** Catálogo global de colegios — no depende de la sede. */
export class Colegio implements BaseEntity {
  constructor(public readonly id: number, public readonly nombre: string) {}
}
