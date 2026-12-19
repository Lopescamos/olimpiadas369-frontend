import { Injectable, signal } from '@angular/core';

const STORAGE_KEY = 'o369-fichas-por-revisar';

/**
 * Números de las fichas creadas desde este navegador que faltan confirmar, por bloque.
 *
 * Existe porque la API no puede listar las fichas sin confirmar. Cuando exista
 * `GET /registros?bloqueId=&estado=`, este store se reemplaza por esa consulta.
 * Guarda solo números, ningún dato del alumno.
 */
@Injectable({ providedIn: 'root' })
export class FichasPorRevisarStore {
  private readonly porBloque = signal<Record<number, number[]>>(leer());

  /** Se puede usar dentro de `computed`: lee un signal. */
  delBloque(bloqueId: number): number[] {
    return this.porBloque()[bloqueId] ?? [];
  }

  agregar(bloqueId: number, registroId: number): void {
    this.guardar(bloqueId, [...new Set([...this.delBloque(bloqueId), registroId])]);
  }

  quitar(bloqueId: number, registroId: number): void {
    this.guardar(
      bloqueId,
      this.delBloque(bloqueId).filter((id) => id !== registroId),
    );
  }

  private guardar(bloqueId: number, ids: number[]): void {
    const { [bloqueId]: _, ...resto } = this.porBloque();
    const nuevo = ids.length > 0 ? { ...resto, [bloqueId]: ids } : resto;
    this.porBloque.set(nuevo);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nuevo));
  }
}

function leer(): Record<number, number[]> {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as Record<number, number[]>;
  } catch {
    return {};
  }
}
