import { computed, inject, Injectable, signal } from '@angular/core';
import { finalize, Observable, Subscription } from 'rxjs';
import { CurrentSedeStore } from '../../shared/application/current-sede.store';
import { mensajeDeError } from '../../shared/application/mensaje-error';
import { NotificationService } from '../../shared/application/notification.service';
import { Bloque, EstadoBloque } from '../domain/model/bloque.entity';
import { Examen } from '../domain/model/examen';
import { CrearBloqueRequest } from '../infrastructure/bloques-api/bloque-response';
import { BloquesApi } from '../infrastructure/bloques-api/bloques-api';

export interface NuevoBloque extends Examen {
  tutorAsignadoId: number | null;
}

/** Bloques de la sede activa. */
@Injectable({ providedIn: 'root' })
export class BloquesStore {
  private readonly api = inject(BloquesApi);
  private readonly sede = inject(CurrentSedeStore);
  private readonly notifier = inject(NotificationService);

  private readonly bloquesSignal = signal<Bloque[]>([]);
  private readonly cargandoSignal = signal(false);
  private readonly errorSignal = signal<string | null>(null);
  private carga?: Subscription;

  /** Vacío si los bloques cargados son de otra sede. */
  readonly bloques = computed(() =>
    this.bloquesSignal().filter((b) => b.sedeId === this.sede.sedeId()),
  );
  readonly cargando = this.cargandoSignal.asReadonly();
  readonly error = this.errorSignal.asReadonly();

  readonly libres = computed(() => this.porEstado('LIBRE'));
  readonly tomados = computed(() => this.porEstado('TOMADO'));
  readonly completados = computed(() => this.porEstado('COMPLETADO'));

  cargar(): void {
    // Si se cambia de sede a mitad de una carga, la respuesta anterior ya no interesa.
    this.carga?.unsubscribe();
    this.errorSignal.set(null);
    const sedeId = this.sede.sedeId();
    if (sedeId === null) return;
    this.cargandoSignal.set(true);
    this.carga = this.api
      .listBySede(sedeId)
      .pipe(finalize(() => this.cargandoSignal.set(false)))
      .subscribe({
        next: (bloques) => this.bloquesSignal.set(bloques),
        error: (e) => this.errorSignal.set(mensajeDeError(e, 'No se pudo cargar los bloques.')),
      });
  }

  crear({ tutorAsignadoId, ...examen }: NuevoBloque): void {
    const sedeId = this.sede.sedeId();
    if (sedeId === null) return;
    const payload: CrearBloqueRequest = { sedeId, ...examen, tutorAsignadoId: tutorAsignadoId ?? undefined };
    this.ejecutar(this.api.create(payload), 'Bloque creado', 'No se pudo crear el bloque.', {
      BLOQUE_CONFLICT: 'Ese bloque ya existe en esta sede.',
      BUSINESS_RULE_VIOLATION:
        'Falta la clave de respuestas de ese curso y grado. Cárgala primero en Claves de respuestas.',
    });
  }

  completar(bloque: Bloque): void {
    this.ejecutar(
      this.api.completar(bloque.id),
      'Bloque marcado como completado',
      'No se pudo completar el bloque.',
    );
  }

  private ejecutar(
    operacion: Observable<number>,
    exito: string,
    fallo: string,
    porCodigo: Record<string, string> = {},
  ): void {
    operacion.subscribe({
      next: () => {
        this.notifier.success(exito);
        this.cargar();
      },
      error: (e) => this.notifier.error(mensajeDeError(e, fallo, porCodigo)),
    });
  }

  private porEstado(estado: EstadoBloque): Bloque[] {
    return this.bloques().filter((b) => b.estado === estado);
  }
}
