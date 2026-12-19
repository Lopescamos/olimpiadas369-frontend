import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { BaseAssembler } from './base-assembler';
import { BaseResource } from './base-response';

/**
 * Endpoint CRUD genérico. Cada infrastructure/<x>-api instancia uno concreto.
 * Los contextos con operaciones custom (confirm, aplicar-clave, etc.) extienden
 * y agregan métodos propios.
 */
export abstract class BaseApiEndpoint<
  TEntity,
  TResource extends BaseResource,
  TListResponse,
  TAssembler extends BaseAssembler<TEntity, TResource, TListResponse>,
> {
  protected constructor(
    protected readonly http: HttpClient,
    protected readonly baseUrl: string,
    protected readonly assembler: TAssembler,
  ) {}

  getAll(): Observable<TEntity[]> {
    return this.http
      .get<TListResponse>(this.baseUrl)
      .pipe(map((response) => this.assembler.toEntitiesFromResponse(response)));
  }

  getById(id: number | string): Observable<TEntity> {
    return this.http
      .get<TResource>(`${this.baseUrl}/${id}`)
      .pipe(map((resource) => this.assembler.toEntityFromResource(resource)));
  }

  create<TPayload = unknown>(payload: TPayload): Observable<TEntity> {
    return this.http
      .post<TResource>(this.baseUrl, payload)
      .pipe(map((resource) => this.assembler.toEntityFromResource(resource)));
  }

  update<TPayload = unknown>(id: number | string, payload: TPayload): Observable<TEntity> {
    return this.http
      .put<TResource>(`${this.baseUrl}/${id}`, payload)
      .pipe(map((resource) => this.assembler.toEntityFromResource(resource)));
  }

  delete(id: number | string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
