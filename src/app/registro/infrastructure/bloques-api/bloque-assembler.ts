import { BaseAssembler } from '../../../shared/infrastructure/base-assembler';
import { Bloque } from '../../domain/model/bloque.entity';
import { Curso } from '../../domain/model/curso.enum';
import { Grado } from '../../domain/model/grado.enum';
import { Nivel } from '../../domain/model/nivel.enum';
import { BloqueResource } from './bloque-response';

export class BloqueAssembler implements BaseAssembler<Bloque, BloqueResource, BloqueResource[]> {
  toEntityFromResource(r: BloqueResource): Bloque {
    return new Bloque(
      r.id,
      r.sedeId,
      r.curso as Curso,
      r.nivel as Nivel,
      r.grado as Grado,
      r.tutorAsignadoId ?? null,
      r.bloqueadoDesde ? new Date(r.bloqueadoDesde) : null,
      r.completado,
    );
  }

  toEntitiesFromResponse(response: BloqueResource[]): Bloque[] {
    return response.map((r) => this.toEntityFromResource(r));
  }
}
