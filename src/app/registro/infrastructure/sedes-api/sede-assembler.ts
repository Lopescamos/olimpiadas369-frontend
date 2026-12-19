import { BaseAssembler } from '../../../shared/infrastructure/base-assembler';
import { Sede } from '../../domain/model/sede.entity';
import { SedeResource } from './sede-response';

export class SedeAssembler implements BaseAssembler<Sede, SedeResource, SedeResource[]> {
  toEntityFromResource(r: SedeResource): Sede {
    return new Sede({ id: r.id, nombre: r.nombre, direccion: r.direccion ?? null, activa: r.activa ?? true });
  }
  toEntitiesFromResponse(response: SedeResource[]): Sede[] {
    return (response ?? []).map((r) => this.toEntityFromResource(r));
  }
}
