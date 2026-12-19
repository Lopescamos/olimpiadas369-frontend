import { BaseResource } from './base-response';

export interface BaseAssembler<TEntity, TResource extends BaseResource, TListResponse> {
  toEntityFromResource(resource: TResource): TEntity;
  toEntitiesFromResponse(response: TListResponse): TEntity[];
  toResourceFromEntity?(entity: TEntity): TResource;
}
