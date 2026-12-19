import { Injectable, signal } from '@angular/core';

/**
 * Sede activa del tutor/admin para la sesión actual. Scoping por sede
 * (ver 9.11/9.12 del contexto de negocio) — nunca se mezcla información
 * entre sedes. Persiste en localStorage para que al refrescar se mantenga.
 */
const STORAGE_KEY = 'o369-current-sede-id';

@Injectable({ providedIn: 'root' })
export class CurrentSedeService {
  readonly sedeId = signal<number | null>(this.readInitial());

  private readInitial(): number | null {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? Number(raw) : null;
  }

  setSede(id: number): void {
    localStorage.setItem(STORAGE_KEY, String(id));
    this.sedeId.set(id);
  }

  clear(): void {
    localStorage.removeItem(STORAGE_KEY);
    this.sedeId.set(null);
  }
}
