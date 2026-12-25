import { inject, Injectable, signal } from '@angular/core';
import { finalize, map, Observable, of, Subscription, switchMap } from 'rxjs';
import { mensajeDeError } from '../../shared/application/mensaje-error';
import { Bloque } from '../domain/model/bloque.entity';
import { BloquesApi } from '../infrastructure/bloques-api/bloques-api';
import { ContarConfirmadasUseCase } from './services/contar-confirmadas.use-case';

export interface AvanceBloque {
  bloque: Bloque;
  confirmadas: number;
}

/** Avance por bloque, de solo lectura. No cambia la sede activa ni sus bloques. */
@Injectable()
export class AvanceStore {
  private readonly bloquesApi = inject(BloquesApi);
  private readonly contar = inject(ContarConfirmadasUseCase);

  /** null mientras no haya nada cargado. */
  private readonly avanceSignal = signal<AvanceBloque[] | null>(null);
  private readonly cargandoSignal = signal(false);
  private readonly errorSignal = signal<string | null>(null);
  private carga?: Subscription;

  readonly avance = this.avanceSignal.asReadonly();
  readonly cargando = this.cargandoSignal.asReadonly();
  readonly error = this.errorSignal.asReadonly();

  /** Otras sedes: siempre datos frescos, porque los cambia gente de esa sede. */
  cargarSede(sedeId: number): void {
    this.cargar(this.bloquesApi.listBySede(sedeId), false);
  }

  /** Bloques propios: reutiliza conteos recientes, porque solo los cambia quien los trabaja. */
  cargarBloques(bloques: Bloque[]): void {
    this.cargar(of(bloques), true);
  }

  private cargar(origen: Observable<Bloque[]>, reutilizar: boolean): void {
    this.carga?.unsubscribe();
    this.avanceSignal.set(null);
    this.errorSignal.set(null);
    this.cargandoSignal.set(true);
    this.carga = origen
      .pipe(
        switchMap((bloques) =>
          this.contar
            .execute(bloques.map((b) => b.id), { reutilizar })
            .pipe(map((total) => bloques.map((bloque) => ({ bloque, confirmadas: total[bloque.id] })))),
        ),
        finalize(() => this.cargandoSignal.set(false)),
      )
      .subscribe({
        next: (avance) => this.avanceSignal.set(avance),
        error: (e) => this.errorSignal.set(mensajeDeError(e, 'No se pudo cargar el avance.')),
      });
  }
}
