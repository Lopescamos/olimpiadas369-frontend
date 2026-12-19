import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, map, Observable, of, throwError } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ApiError } from '../../../shared/domain/model/api-error';
import { ClaveRespuestas } from '../../domain/model/clave-respuestas.entity';
import { CorreccionClave, TipoCorreccion } from '../../domain/model/correccion-clave.entity';
import { Curso } from '../../domain/model/curso.enum';
import { Examen } from '../../domain/model/examen';
import { Grado } from '../../domain/model/grado.enum';
import { Nivel } from '../../domain/model/nivel.enum';
import { Opcion } from '../../domain/model/opcion.enum';
import {
  ClaveRespuestasResource,
  CorreccionClaveResource,
  CorregirClaveRequest,
  InvalidarPreguntaRequest,
} from './clave-respuestas-response';

@Injectable({ providedIn: 'root' })
export class ClaveRespuestasApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}${environment.endpoints.clavesRespuestas}`;

  /** null si ese examen todavía no tiene clave: el backend responde 404. */
  getByExamen({ curso, nivel, grado }: Examen): Observable<ClaveRespuestas | null> {
    return this.http
      .get<ClaveRespuestasResource>(this.baseUrl, { params: { curso, nivel, grado } })
      .pipe(
        map(toClave),
        catchError((e) =>
          e instanceof ApiError && e.status === 404 ? of(null) : throwError(() => e),
        ),
      );
  }

  crear({ curso, nivel, grado }: Examen, respuestas: Opcion[]): Observable<number> {
    const detalles = respuestas.map((opcionCorrecta, i) => ({
      numeroPregunta: i + 1,
      opcionCorrecta,
    }));
    return this.http.post<number>(this.baseUrl, { curso, nivel, grado, detalles });
  }

  /** Caso A. Responde el id de la corrección. */
  corregir(claveId: number, payload: CorregirClaveRequest): Observable<number> {
    return this.http.put<number>(`${this.baseUrl}/${claveId}`, payload);
  }

  /** Caso B. Responde el id de la corrección. */
  invalidarPregunta(claveId: number, payload: InvalidarPreguntaRequest): Observable<number> {
    return this.http.post<number>(`${this.baseUrl}/${claveId}/pregunta-invalida`, payload);
  }

  correcciones(claveId: number): Observable<CorreccionClave[]> {
    return this.http
      .get<CorreccionClaveResource[]>(`${this.baseUrl}/${claveId}/correcciones`)
      .pipe(map((lista) => lista.map(toCorreccion)));
  }
}

function toClave(r: ClaveRespuestasResource): ClaveRespuestas {
  const respuestas = [...r.detalles]
    .sort((a, b) => a.numeroPregunta - b.numeroPregunta)
    .map((d) => d.opcionCorrecta as Opcion);
  return new ClaveRespuestas(
    r.id,
    r.curso as Curso,
    r.nivel as Nivel,
    r.grado as Grado,
    r.version,
    respuestas,
  );
}

function toCorreccion(r: CorreccionClaveResource): CorreccionClave {
  return new CorreccionClave(
    r.id,
    r.tipo as TipoCorreccion,
    r.numeroPregunta,
    (r.opcionAnterior as Opcion) ?? null,
    (r.opcionNueva as Opcion) ?? null,
    r.motivo ?? null,
    r.fichasRecalculadas ?? 0,
  );
}
