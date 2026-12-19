import { computed, inject, Injectable, signal } from '@angular/core';
import { finalize, Subscription } from 'rxjs';
import { mensajeDeError } from '../../shared/application/mensaje-error';
import { calcularRanking } from '../domain/model/ranking';
import { Registro } from '../domain/model/registro.entity';
import { RegistrosApi } from '../infrastructure/registros-api/registros-api';

/** Ranking de un bloque, calculado en la web con sus fichas confirmadas. */
@Injectable({ providedIn: 'root' })
export class RankingStore {
  private readonly api = inject(RegistrosApi);

  private readonly confirmadas = signal<Registro[]>([]);
  private readonly cargandoSignal = signal(false);
  private readonly errorSignal = signal<string | null>(null);
  private carga?: Subscription;

  readonly ranking = computed(() => calcularRanking(this.confirmadas()));
  readonly cargando = this.cargandoSignal.asReadonly();
  readonly error = this.errorSignal.asReadonly();

  cargar(bloqueId: number): void {
    this.carga?.unsubscribe();
    this.confirmadas.set([]);
    this.errorSignal.set(null);
    this.cargandoSignal.set(true);
    this.carga = this.api
      .confirmadosDelBloque(bloqueId)
      .pipe(finalize(() => this.cargandoSignal.set(false)))
      .subscribe({
        next: (registros) => this.confirmadas.set(registros),
        error: (e) => this.errorSignal.set(mensajeDeError(e, 'No se pudo cargar el ranking.')),
      });
  }
}
