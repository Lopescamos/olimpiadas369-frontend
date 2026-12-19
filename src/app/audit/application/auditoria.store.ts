import { inject, Injectable, signal } from '@angular/core';
import { finalize, Observable, Subscription } from 'rxjs';
import { mensajeDeError } from '../../shared/application/mensaje-error';
import { AuditoriaAccion } from '../domain/model/auditoria-accion.entity';
import { AuditoriaApi } from '../infrastructure/auditoria-api/auditoria-api';

/** La API no lista todo el historial: siempre se busca por usuario o por entidad. */
@Injectable({ providedIn: 'root' })
export class AuditoriaStore {
  private readonly api = inject(AuditoriaApi);

  /** null mientras no se haya buscado nada. */
  private readonly accionesSignal = signal<AuditoriaAccion[] | null>(null);
  private readonly cargandoSignal = signal(false);
  private readonly errorSignal = signal<string | null>(null);
  private busqueda?: Subscription;

  readonly acciones = this.accionesSignal.asReadonly();
  readonly cargando = this.cargandoSignal.asReadonly();
  readonly error = this.errorSignal.asReadonly();

  buscarPorUsuario(usuarioId: number): void {
    this.buscar(this.api.porUsuario(usuarioId));
  }

  buscarPorEntidad(entidad: string, entidadId: number): void {
    this.buscar(this.api.porEntidad(entidad, entidadId));
  }

  limpiar(): void {
    this.busqueda?.unsubscribe();
    this.accionesSignal.set(null);
    this.errorSignal.set(null);
  }

  private buscar(consulta: Observable<AuditoriaAccion[]>): void {
    this.limpiar();
    this.cargandoSignal.set(true);
    this.busqueda = consulta.pipe(finalize(() => this.cargandoSignal.set(false))).subscribe({
      next: (acciones) =>
        this.accionesSignal.set(
          [...acciones].sort((a, b) => b.fecha.getTime() - a.fecha.getTime()),
        ),
      error: (e) => this.errorSignal.set(mensajeDeError(e, 'No se pudo consultar la auditoría.')),
    });
  }
}
