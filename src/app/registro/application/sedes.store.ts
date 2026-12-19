import { inject, Injectable, signal } from '@angular/core';
import { finalize } from 'rxjs';
import { mensajeDeError } from '../../shared/application/mensaje-error';
import { Sede } from '../domain/model/sede.entity';
import { SedesApi } from '../infrastructure/sedes-api/sedes-api';

@Injectable({ providedIn: 'root' })
export class SedesStore {
  private readonly api = inject(SedesApi);

  private readonly sedesSignal = signal<Sede[]>([]);
  private readonly cargandoSignal = signal(false);
  private readonly errorSignal = signal<string | null>(null);

  readonly sedes = this.sedesSignal.asReadonly();
  readonly cargando = this.cargandoSignal.asReadonly();
  readonly error = this.errorSignal.asReadonly();

  cargar(): void {
    this.cargandoSignal.set(true);
    this.errorSignal.set(null);
    this.api
      .getAll()
      .pipe(finalize(() => this.cargandoSignal.set(false)))
      .subscribe({
        next: (sedes) => this.sedesSignal.set(sedes),
        error: (e) => this.errorSignal.set(mensajeDeError(e, 'No se pudo cargar las sedes.')),
      });
  }
}
