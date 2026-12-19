import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { LoginRequest, TokenResource } from './authentication-response';

export const AUTH_TOKEN_STORAGE_KEY = 'o369-auth-token';
export const AUTH_USER_STORAGE_KEY = 'o369-auth-user';

@Injectable({ providedIn: 'root' })
export class AuthenticationApi {
  private readonly http = inject(HttpClient);
  private readonly endpointUrl = `${environment.apiBaseUrl}${environment.endpoints.authentication}`;

  signIn(payload: LoginRequest): Observable<TokenResource> {
    return this.http
      .post<TokenResource>(`${this.endpointUrl}/login`, payload)
      .pipe(tap((res) => this.storeSession(res)));
  }

  getToken(): string | null {
    return localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
  }

  getStoredUser(): TokenResource | null {
    const raw = localStorage.getItem(AUTH_USER_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as TokenResource) : null;
  }

  clearToken(): void {
    localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
    localStorage.removeItem(AUTH_USER_STORAGE_KEY);
  }

  private storeSession(res: TokenResource): void {
    localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, res.token);
    localStorage.setItem(AUTH_USER_STORAGE_KEY, JSON.stringify(res));
  }
}
