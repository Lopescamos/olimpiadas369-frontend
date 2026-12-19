import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { LoginRequest, TokenResource } from './authentication-response';

@Injectable({ providedIn: 'root' })
export class AuthenticationApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}${environment.endpoints.authentication}`;

  login(payload: LoginRequest): Observable<string> {
    return this.http.post<TokenResource>(`${this.baseUrl}/login`, payload).pipe(map((r) => r.token));
  }
}
