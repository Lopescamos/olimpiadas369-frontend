import { inject, Injectable } from '@angular/core';
import { catchError, forkJoin, Observable, of, switchMap } from 'rxjs';
import { ImagenesApi } from '../../../imagenes/infrastructure/imagenes-api/imagenes-api';
import { Registro } from '../../domain/model/registro.entity';
import { RegistrosApi } from '../../infrastructure/registros-api/registros-api';

export interface FichaAbierta {
  registro: Registro;
  /** null si no se pudo obtener la foto: los datos se muestran igual. */
  fotoUrl: string | null;
}

/** Trae la ficha con su foto. Si falta confirmarla, la toma a nombre de quien la abre. */
@Injectable({ providedIn: 'root' })
export class AbrirFichaUseCase {
  private readonly registrosApi = inject(RegistrosApi);
  private readonly imagenesApi = inject(ImagenesApi);

  execute(registroId: number): Observable<FichaAbierta> {
    return this.registrosApi.getById(registroId).pipe(
      switchMap((registro) =>
        forkJoin({
          registro: registro.estaConfirmado ? of(registro) : this.tomar(registro),
          fotoUrl: this.imagenesApi.urlCensurada(registro.imagenId).pipe(catchError(() => of(null))),
        }),
      ),
    );
  }

  private tomar(registro: Registro): Observable<Registro> {
    return this.registrosApi
      .tomar(registro.id)
      .pipe(switchMap(() => this.registrosApi.getById(registro.id)));
  }
}
