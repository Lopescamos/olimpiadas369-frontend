import { BaseAssembler } from '../../../shared/infrastructure/base-assembler';
import { Sede } from '../../domain/model/sede.entity';
import { SedeResource } from './sede-response';

export class SedeAssembler implements BaseAssembler<Sede, SedeResource, SedeResource[]> {
  toEntityFromResource(r: SedeResource): Sede {
    return new Sede(r.id, r.nombre, r.direccion ?? null, r.fechaEvento, r.estado);
  }

  toEntitiesFromResponse(response: SedeResource[]): Sede[] {
    return response.map((r) => this.toEntityFromResource(r));
  }
}
