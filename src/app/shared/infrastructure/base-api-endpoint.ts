import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { BaseAssembler } from './base-assembler';
import { BaseResource } from './base-response';

/**
 * Operaciones comunes a los recursos de la API. Los POST del backend responden solo el id;
 * los que devuelven otra cosa tienen su propio método.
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

  getById(id: number): Observable<TEntity> {
    return this.http
      .get<TResource>(`${this.baseUrl}/${id}`)
      .pipe(map((resource) => this.assembler.toEntityFromResource(resource)));
  }

  create<TPayload>(payload: TPayload): Observable<number> {
    return this.http.post<number>(this.baseUrl, payload);
  }
}
