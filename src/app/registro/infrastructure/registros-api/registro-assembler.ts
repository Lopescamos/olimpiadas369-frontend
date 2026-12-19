import { BaseAssembler } from '../../../shared/infrastructure/base-assembler';
import { Registro } from '../../domain/model/registro.entity';
import { EstadoRegistro } from '../../domain/model/estado-registro.enum';
import { Opcion } from '../../domain/model/opcion.enum';
import { RegistroResource } from './registro-response';

export class RegistroAssembler implements BaseAssembler<Registro, RegistroResource, RegistroResource[]> {
  toEntityFromResource(r: RegistroResource): Registro {
    return new Registro(
      r.id,
      r.bloqueId,
      r.loteId,
      r.imagenId,
      r.nombre,
      r.apellidos,
      r.colegio,
      r.estado as EstadoRegistro,
      r.correctas,
      r.incorrectas,
      r.puntaje,
      r.horaFinalizacion,
      (r.respuestas ?? []).map((rr) => ({
        numero: rr.numero,
        marcada: (rr.marcada as Opcion) ?? null,
        anulada: rr.anulada,
        confianza: rr.confianza,
      })),
      r.observaciones,
      r.confianzaGlobal,
    );
  }
  toEntitiesFromResponse(response: RegistroResource[]): Registro[] {
    return (response ?? []).map((r) => this.toEntityFromResource(r));
  }
}
