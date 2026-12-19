import { computed, inject, Injectable, signal } from '@angular/core';
import { catchError, concatMap, EMPTY, finalize, from, Observable, of, switchMap, tap } from 'rxjs';
import { SesionStore } from '../../iam/application/sesion.store';
import { FichasPorRevisarStore } from '../../registro/application/fichas-por-revisar.store';
import { mensajeDeError } from '../../shared/application/mensaje-error';
import { NotificationService } from '../../shared/application/notification.service';
import { FotoEnCola, motivoDeRechazo } from '../domain/model/foto-en-cola';
import { AbrirLoteUseCase } from './services/abrir-lote.use-case';
import { SubirFotoUseCase } from './services/subir-foto.use-case';

/** Cola de fotos de un bloque. Sigue subiendo aunque se cambie de pantalla dentro de la web. */
@Injectable({ providedIn: 'root' })
export class CapturaStore {
  private readonly abrirLote = inject(AbrirLoteUseCase);
  private readonly subirFoto = inject(SubirFotoUseCase);
  private readonly fichas = inject(FichasPorRevisarStore);
  private readonly sesion = inject(SesionStore);
  private readonly notifier = inject(NotificationService);

  private readonly bloqueSignal = signal<number | null>(null);
  private readonly fotosSignal = signal<FotoEnCola[]>([]);
  private readonly subiendoSignal = signal(false);
  private loteId: number | null = null;
  private ultimoOrden = 0;
  private ultimaClave = 0;

  readonly bloqueId = this.bloqueSignal.asReadonly();
  readonly fotos = this.fotosSignal.asReadonly();
  readonly subiendo = this.subiendoSignal.asReadonly();
  readonly listas = computed(() => this.fotos().filter((f) => f.estado === 'LISTA').length);
  readonly conError = computed(() => this.fotos().filter((f) => f.estado === 'ERROR').length);
  readonly porSubir = computed(() => this.fotos().length - this.listas());

  /** Prepara la cola de un bloque. Devuelve false si otro bloque todavía está subiendo. */
  preparar(bloqueId: number): boolean {
    if (this.subiendo()) return this.bloqueId() === bloqueId;
    if (this.bloqueId() !== bloqueId || this.porSubir() === 0) {
      this.bloqueSignal.set(bloqueId);
      this.fotosSignal.set([]);
      this.loteId = null;
      this.ultimoOrden = 0;
    }
    return true;
  }

  agregar(archivos: File[]): void {
    const rechazos: string[] = [];
    const nuevas: FotoEnCola[] = [];
    for (const archivo of archivos) {
      const motivo = motivoDeRechazo(archivo);
      if (motivo) {
        rechazos.push(`${archivo.name}: ${motivo}`);
      } else {
        const clave = ++this.ultimaClave;
        nuevas.push({ clave, archivo, estado: 'PENDIENTE', orden: null, imagenId: null, error: null });
      }
    }
    this.fotosSignal.update((fotos) => [...fotos, ...nuevas]);
    if (rechazos.length > 0) this.notifier.error(`No se agregaron: ${rechazos.join('; ')}.`);
  }

  /** Solo quita las que nunca se subieron: las demás ya existen en el servidor. */
  quitar(foto: FotoEnCola): void {
    if (this.subiendo() || foto.imagenId !== null) return;
    this.fotosSignal.update((fotos) => fotos.filter((f) => f.clave !== foto.clave));
  }

  /** Sube las que faltan, de a una, y reintenta las que fallaron. Una que falle no frena al resto. */
  subir(): void {
    const bloqueId = this.bloqueId();
    const tutorId = this.sesion.usuarioId();
    const claves = this.fotos()
      .filter((f) => f.estado !== 'LISTA')
      .map((f) => f.clave);
    if (this.subiendo() || bloqueId === null || tutorId === null || claves.length === 0) return;

    this.subiendoSignal.set(true);
    const lote =
      this.loteId !== null
        ? of(this.loteId)
        : this.abrirLote
            .execute(bloqueId, tutorId, claves.length)
            .pipe(tap((id) => (this.loteId = id)));
    lote
      .pipe(
        switchMap((loteId) =>
          from(claves).pipe(concatMap((clave) => this.subirUna(bloqueId, loteId, clave))),
        ),
        finalize(() => this.subiendoSignal.set(false)),
      )
      .subscribe({
        error: (e) => this.notifier.error(mensajeDeError(e, 'No se pudo abrir el lote.')),
        complete: () => this.avisarResultado(),
      });
  }

  private subirUna(bloqueId: number, loteId: number, clave: number): Observable<unknown> {
    const foto = this.fotos().find((f) => f.clave === clave);
    if (!foto) return EMPTY;
    const orden = foto.orden ?? ++this.ultimoOrden;
    this.cambiar(clave, { estado: 'SUBIENDO', orden, error: null });
    return this.subirFoto
      .execute({ loteId, orden, archivo: foto.archivo, imagenId: foto.imagenId })
      .pipe(
        tap((avance) => {
          if (avance.etapa === 'SUBIDA') {
            this.cambiar(clave, { estado: 'PROCESANDO', imagenId: avance.imagenId });
          } else {
            this.cambiar(clave, { estado: 'LISTA' });
            this.fichas.agregar(bloqueId, avance.registroId);
          }
        }),
        catchError((e) => {
          this.cambiar(clave, { estado: 'ERROR', error: mensajeDeError(e, 'No se pudo subir.') });
          return EMPTY;
        }),
      );
  }

  private cambiar(clave: number, cambios: Partial<FotoEnCola>): void {
    this.fotosSignal.update((fotos) =>
      fotos.map((f) => (f.clave === clave ? { ...f, ...cambios } : f)),
    );
  }

  private avisarResultado(): void {
    const fallidas = this.conError();
    if (fallidas > 0) {
      this.notifier.error(`Fotos con error: ${fallidas}. Puedes reintentarlas.`);
    } else {
      this.notifier.success(`Fotos subidas y procesadas: ${this.listas()}.`);
    }
  }
}
