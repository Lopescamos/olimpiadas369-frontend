import { inject, Injectable } from '@angular/core';
import { Observable, switchMap } from 'rxjs';
import { VisionApi } from '../../../vision/infrastructure/vision-api/vision-api';
import { ImagenesApi } from '../../infrastructure/imagenes-api/imagenes-api';

/**
 * Sube otra foto y la procesa. Emite el id de la ficha **nueva**: el backend no actualiza la
 * anterior, que queda sin confirmar. Por eso no debe usarse con fichas ya confirmadas.
 */
@Injectable({ providedIn: 'root' })
export class ReemplazarFotoUseCase {
  private readonly imagenesApi = inject(ImagenesApi);
  private readonly visionApi = inject(VisionApi);

  execute(imagenId: number, archivo: File): Observable<number> {
    return this.imagenesApi
      .reemplazar(imagenId, archivo)
      .pipe(switchMap((nuevaImagenId) => this.visionApi.procesarImagen(nuevaImagenId)));
  }
}
