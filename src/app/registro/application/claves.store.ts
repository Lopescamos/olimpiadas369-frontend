import { inject, Injectable, signal } from '@angular/core';
import { finalize, forkJoin, map, Observable, of, Subscription, switchMap } from 'rxjs';
import { mensajeDeError } from '../../shared/application/mensaje-error';
import { NotificationService } from '../../shared/application/notification.service';
import { ClaveRespuestas } from '../domain/model/clave-respuestas.entity';
import { CorreccionClave } from '../domain/model/correccion-clave.entity';
import { Examen } from '../domain/model/examen';
import { Opcion } from '../domain/model/opcion.enum';
import { ClaveRespuestasApi } from '../infrastructure/clave-respuestas-api/clave-respuestas-api';
import { CambioClave, CorregirClaveUseCase } from './services/corregir-clave.use-case';

/** `clave: null` significa que ese examen todavía no tiene clave. */
export interface ResultadoClave {
  examen: Examen;
  clave: ClaveRespuestas | null;
  correcciones: CorreccionClave[];
}

@Injectable({ providedIn: 'root' })
export class ClavesStore {
  private readonly api = inject(ClaveRespuestasApi);
  private readonly corregirClave = inject(CorregirClaveUseCase);
  private readonly notifier = inject(NotificationService);

  private readonly resultadoSignal = signal<ResultadoClave | null>(null);
  private readonly cargandoSignal = signal(false);
  private readonly guardandoSignal = signal(false);
  private readonly errorSignal = signal<string | null>(null);
  private busqueda?: Subscription;

  readonly resultado = this.resultadoSignal.asReadonly();
  readonly cargando = this.cargandoSignal.asReadonly();
  readonly guardando = this.guardandoSignal.asReadonly();
  readonly error = this.errorSignal.asReadonly();

  buscar(examen: Examen): void {
    this.limpiar();
    this.cargandoSignal.set(true);
    this.busqueda = this.leer(examen)
      .pipe(finalize(() => this.cargandoSignal.set(false)))
      .subscribe({
        next: (resultado) => this.resultadoSignal.set(resultado),
        error: (e) => this.errorSignal.set(mensajeDeError(e, 'No se pudo buscar la clave.')),
      });
  }

  limpiar(): void {
    this.busqueda?.unsubscribe();
    this.resultadoSignal.set(null);
    this.errorSignal.set(null);
  }

  crear(examen: Examen, respuestas: Opcion[]): void {
    this.guardar(this.api.crear(examen, respuestas), {
      examen,
      exito: () => 'Clave creada',
      fallo: 'No se pudo crear la clave.',
      porCodigo: { CLAVE_RESPUESTAS_CONFLICT: 'Ya existe una clave para ese curso y grado.' },
    });
  }

  corregir(clave: ClaveRespuestas, cambio: CambioClave): void {
    this.guardar(this.corregirClave.execute(clave.id, cambio), {
      examen: clave,
      exito: (c) =>
        c
          ? `Corrección aplicada. Fichas confirmadas que cambiaron: ${c.fichasRecalculadas}.`
          : 'Corrección aplicada.',
      fallo: 'No se pudo aplicar la corrección.',
    });
  }

  private guardar<T>(
    operacion: Observable<T>,
    opciones: {
      examen: Examen;
      exito: (resultado: T) => string;
      fallo: string;
      porCodigo?: Record<string, string>;
    },
  ): void {
    this.guardandoSignal.set(true);
    operacion.pipe(finalize(() => this.guardandoSignal.set(false))).subscribe({
      next: (resultado) => {
        this.notifier.success(opciones.exito(resultado));
        const { curso, nivel, grado } = opciones.examen;
        this.buscar({ curso, nivel, grado });
      },
      error: (e) =>
        this.notifier.error(mensajeDeError(e, opciones.fallo, opciones.porCodigo)),
    });
  }

  private leer(examen: Examen): Observable<ResultadoClave> {
    return this.api.getByExamen(examen).pipe(
      switchMap((clave) =>
        forkJoin({
          clave: of(clave),
          correcciones: clave ? this.api.correcciones(clave.id) : of([]),
        }),
      ),
      map((datos) => ({ examen, ...datos })),
    );
  }
}
