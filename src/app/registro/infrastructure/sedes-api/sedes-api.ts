import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { BaseApiEndpoint } from '../../../shared/infrastructure/base-api-endpoint';
import { Sede } from '../../domain/model/sede.entity';
import { SedeAssembler } from './sede-assembler';
import { SedeResource } from './sede-response';

@Injectable({ providedIn: 'root' })
export class SedesApi extends BaseApiEndpoint<Sede, SedeResource, SedeResource[], SedeAssembler> {
  constructor() {
    super(
      inject(HttpClient),
      `${environment.apiBaseUrl}${environment.endpoints.sedes}`,
      new SedeAssembler(),
    );
  }
}
