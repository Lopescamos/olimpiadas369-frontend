import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { BaseApiEndpoint } from '../../../shared/infrastructure/base-api-endpoint';
import { Sede } from '../../domain/model/sede.entity';
import { SedeAssembler } from './sede-assembler';
import { SedeResource } from './sede-response';

export class SedesApiEndpoint extends BaseApiEndpoint<Sede, SedeResource, SedeResource[], SedeAssembler> {
  constructor(http: HttpClient) {
    super(http, `${environment.apiBaseUrl}${environment.endpoints.sedes}`, new SedeAssembler());
  }
}
