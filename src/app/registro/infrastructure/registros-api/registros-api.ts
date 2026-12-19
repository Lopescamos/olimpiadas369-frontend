import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Registro } from '../../domain/model/registro.entity';
import { RegistroAssembler } from './registro-assembler';
import { RegistroResource } from './registro-response';

@Injectable({ providedIn: 'root' })
export class RegistrosApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}${environment.endpoints.registros}`;
  private readonly assembler = new RegistroAssembler();

  getById(id: number): Observable<Registro> {
    return this.http
      .get<RegistroResource>(`${this.baseUrl}/${id}`)
      .pipe(map((r) => this.assembler.toEntityFromResource(r)));
  }

  confirmadosDelBloque(bloqueId: number): Observable<Registro[]> {
    return this.http
      .get<RegistroResource[]>(`${this.baseUrl}/confirmados`, { params: { bloqueId } })
      .pipe(map((r) => this.assembler.toEntitiesFromResponse(r)));
  }

  /** Pasa la ficha a revisión a nombre de quien llama. Responde el id. */
  tomar(id: number): Observable<number> {
    return this.http.post<number>(`${this.baseUrl}/${id}/tomar`, null);
  }

  /** Recalcula el puntaje y confirma la ficha. Responde el id. */
  confirmar(id: number): Observable<number> {
    return this.http.post<number>(`${this.baseUrl}/${id}/confirmar`, null);
  }
}
