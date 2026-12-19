import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { BaseApi } from '../../../shared/infrastructure/base-api';
import { Usuario } from '../../domain/model/usuario.entity';
import {
  AssignUsuarioToSedeRequest,
  CreateUsuarioRequest,
  UpdateUsuarioRequest,
} from './usuario-response';
import { UsuariosApiEndpoint } from './usuarios-api-endpoint';

@Injectable({ providedIn: 'root' })
export class UsuariosApi extends BaseApi {
  private readonly endpoint: UsuariosApiEndpoint;

  constructor() {
    super();
    this.endpoint = new UsuariosApiEndpoint(inject(HttpClient));
  }

  listAll() { return this.endpoint.getAll(); }
  getById(id: number) { return this.endpoint.getById(id); }
  create(payload: CreateUsuarioRequest) { return this.endpoint.create<CreateUsuarioRequest>(payload); }
  update(id: number, payload: UpdateUsuarioRequest) { return this.endpoint.update<UpdateUsuarioRequest>(id, payload); }
  activate(id: number): ReturnType<UsuariosApiEndpoint['activate']> { return this.endpoint.activate(id); }
  deactivate(id: number) { return this.endpoint.deactivate(id); }
  assignToSede(id: number, payload: AssignUsuarioToSedeRequest) { return this.endpoint.assignToSede(id, payload); }

  searchByNombre(query: string): Promise<Usuario[]> {
    const q = query.toLowerCase().trim();
    return new Promise((resolve) => {
      this.listAll().subscribe((lista) =>
        resolve(lista.filter((u) => u.nombre.toLowerCase().includes(q))),
      );
    });
  }
}
