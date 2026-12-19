import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { BaseApi } from '../../../shared/infrastructure/base-api';
import { CreateSedeRequest, UpdateSedeRequest } from './sede-response';
import { SedesApiEndpoint } from './sedes-api-endpoint';

@Injectable({ providedIn: 'root' })
export class SedesApi extends BaseApi {
  private readonly endpoint: SedesApiEndpoint;
  constructor() {
    super();
    this.endpoint = new SedesApiEndpoint(inject(HttpClient));
  }

  listAll() { return this.endpoint.getAll(); }
  getById(id: number) { return this.endpoint.getById(id); }
  create(payload: CreateSedeRequest) { return this.endpoint.create<CreateSedeRequest>(payload); }
  update(id: number, payload: UpdateSedeRequest) { return this.endpoint.update<UpdateSedeRequest>(id, payload); }
  delete(id: number) { return this.endpoint.delete(id); }
}
