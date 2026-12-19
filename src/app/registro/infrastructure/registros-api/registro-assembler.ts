import { BaseAssembler } from '../../../shared/infrastructure/base-assembler';
import { EstadoRegistro } from '../../domain/model/estado-registro.enum';
import { Registro } from '../../domain/model/registro.entity';
import { RegistroResource } from './registro-response';

export class RegistroAssembler implements BaseAssembler<Registro, RegistroResource, RegistroResource[]> {
  toEntityFromResource(r: RegistroResource): Registro {
    return new Registro(
      r.id,
      r.bloqueId,
      r.imagenId,
      r.nombre ?? null,
      r.apellidos ?? null,
      r.colegioTextoExtraido ?? null,
      r.correctas ?? 0,
      r.incorrectas ?? 0,
      r.anuladas ?? 0,
      r.blancos ?? 0,
      r.puntaje ?? 0,
      r.estado as EstadoRegistro,
      r.tieneObservacion ?? false,
      r.confianzaPromedio ?? null,
    );
  }

  toEntitiesFromResponse(response: RegistroResource[]): Registro[] {
    return response.map((r) => this.toEntityFromResource(r));
  }
}
