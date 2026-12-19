import { BaseAssembler } from '../../../shared/infrastructure/base-assembler';
import { Bloque } from '../../domain/model/bloque.entity';
import { Curso } from '../../domain/model/curso.enum';
import { Nivel } from '../../domain/model/nivel.enum';
import { BloqueResource } from './bloque-response';

export class BloqueAssembler implements BaseAssembler<Bloque, BloqueResource, BloqueResource[]> {
  toEntityFromResource(r: BloqueResource): Bloque {
    return new Bloque(
      r.id,
      r.sedeId,
      r.curso as Curso,
      r.nivel as Nivel,
      r.grado,
      r.completado,
      r.bloqueadoPor ?? null,
      r.claveCargada,
      r.totalRegistros ?? 0,
      r.registrosConfirmados ?? 0,
    );
  }
  toEntitiesFromResponse(response: BloqueResource[]): Bloque[] {
    return (response ?? []).map((r) => this.toEntityFromResource(r));
  }
}
