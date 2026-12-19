import { inject, Injectable } from '@angular/core';
import { catchError, map, Observable, of, switchMap } from 'rxjs';
import { CorreccionClave, TipoCorreccion } from '../../domain/model/correccion-clave.entity';
import { Opcion } from '../../domain/model/opcion.enum';
import { ClaveRespuestasApi } from '../../infrastructure/clave-respuestas-api/clave-respuestas-api';

export type CambioClave =
  | {
      tipo: TipoCorreccion.ErrorRegistro;
      numeroPregunta: number;
      opcionNueva: Opcion;
      motivo: string;
    }
  | { tipo: TipoCorreccion.PreguntaMalPlanteada; numeroPregunta: number; motivo: string };

/**
 * Aplica la corrección y busca su resultado: el backend responde solo el id, y cuántas fichas
 * cambiaron está en el historial. Emite null si se aplicó pero no se pudo leer el historial.
 */
@Injectable({ providedIn: 'root' })
export class CorregirClaveUseCase {
  private readonly api = inject(ClaveRespuestasApi);

  execute(claveId: number, cambio: CambioClave): Observable<CorreccionClave | null> {
    return this.aplicar(claveId, cambio).pipe(
      switchMap((correccionId) =>
        this.api.correcciones(claveId).pipe(
          map((lista) => lista.find((c) => c.id === correccionId) ?? null),
          catchError(() => of(null)),
        ),
      ),
    );
  }

  private aplicar(claveId: number, cambio: CambioClave): Observable<number> {
    const { numeroPregunta } = cambio;
    const motivo = cambio.motivo.trim() || undefined;
    return cambio.tipo === TipoCorreccion.ErrorRegistro
      ? this.api.corregir(claveId, { numeroPregunta, opcionNueva: cambio.opcionNueva, motivo })
      : this.api.invalidarPregunta(claveId, { numeroPregunta, motivo });
  }
}
