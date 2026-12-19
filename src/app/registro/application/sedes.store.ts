import { computed, inject, Injectable, signal } from '@angular/core';
import { finalize } from 'rxjs';
import { CurrentSedeStore } from '../../shared/application/current-sede.store';
import { mensajeDeError } from '../../shared/application/mensaje-error';
import { NotificationService } from '../../shared/application/notification.service';
import { Sede } from '../domain/model/sede.entity';
import { CrearSedeRequest } from '../infrastructure/sedes-api/sede-response';
import { SedesApi } from '../infrastructure/sedes-api/sedes-api';

export interface NuevaSede {
  nombre: string;
  direccion: string;
  fechaEvento: string;
}

@Injectable({ providedIn: 'root' })
export class SedesStore {
  private readonly api = inject(SedesApi);
  private readonly sedeActual = inject(CurrentSedeStore);
  private readonly notifier = inject(NotificationService);

  private readonly sedesSignal = signal<Sede[]>([]);
  private readonly cargandoSignal = signal(false);
  private readonly errorSignal = signal<string | null>(null);

  readonly sedes = this.sedesSignal.asReadonly();
  readonly cargando = this.cargandoSignal.asReadonly();
  readonly error = this.errorSignal.asReadonly();
  readonly activa = computed(
    () => this.sedes().find((s) => s.id === this.sedeActual.sedeId()) ?? null,
  );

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

  crear({ direccion, ...sede }: NuevaSede): void {
    const payload: CrearSedeRequest = { ...sede, direccion: direccion.trim() || undefined };
    this.api.create(payload).subscribe({
      next: () => {
        this.notifier.success('Sede creada');
        this.cargar();
      },
      error: (e) => this.notifier.error(mensajeDeError(e, 'No se pudo crear la sede.')),
    });
  }

  activar(sede: Sede): void {
    this.sedeActual.setSede(sede.id);
  }
}
