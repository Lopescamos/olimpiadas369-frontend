import { inject, Injectable } from '@angular/core';
import { concat, map, Observable, of, switchMap } from 'rxjs';
import { VisionApi } from '../../../vision/infrastructure/vision-api/vision-api';
import { ImagenesApi } from '../../infrastructure/imagenes-api/imagenes-api';

export type AvanceFoto =
  | { etapa: 'SUBIDA'; imagenId: number }
  | { etapa: 'PROCESADA'; registroId: number };

/**
 * Sube la foto y pide procesarla: el backend no encadena los dos pasos. Avisa cuando termina
 * cada uno, para poder reintentar solo el que falló.
 */
@Injectable({ providedIn: 'root' })
export class SubirFotoUseCase {
  private readonly imagenesApi = inject(ImagenesApi);
  private readonly visionApi = inject(VisionApi);

  /** Con `imagenId`, la foto ya está subida y solo falta procesarla. */
  execute(foto: {
    loteId: number;
    orden: number;
    archivo: File;
    imagenId: number | null;
  }): Observable<AvanceFoto> {
    const subida =
      foto.imagenId !== null
        ? of(foto.imagenId)
        : this.imagenesApi.subir(foto.loteId, foto.orden, foto.archivo);
    return subida.pipe(
      switchMap((imagenId) =>
        concat(
          of<AvanceFoto>({ etapa: 'SUBIDA', imagenId }),
          this.visionApi
            .procesarImagen(imagenId)
            .pipe(map((registroId): AvanceFoto => ({ etapa: 'PROCESADA', registroId }))),
        ),
      ),
    );
  }
}
