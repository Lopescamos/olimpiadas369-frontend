import { Injectable } from '@angular/core';

const TOKEN_KEY = 'o369-auth-token';

@Injectable({ providedIn: 'root' })
export class TokenStorage {
  leer(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  guardar(token: string): void {
    localStorage.setItem(TOKEN_KEY, token);
  }

  borrar(): void {
    localStorage.removeItem(TOKEN_KEY);
  }
}
