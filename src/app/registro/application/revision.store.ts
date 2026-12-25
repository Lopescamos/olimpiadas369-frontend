import { computed, inject, Injectable, signal } from '@angular/core';
import { finalize, Subscription } from 'rxjs';
import { ReemplazarFotoUseCase } from '../../imagenes/application/services/reemplazar-foto.use-case';
import { motivoDeRechazo } from '../../imagenes/domain/model/foto-en-cola';
import { mensajeDeError } from '../../shared/application/mensaje-error';
import { NotificationService } from '../../shared/application/notification.service';
import { ApiError } from '../../shared/domain/model/api-error';
import { Registro } from '../domain/model/registro.entity';
import { RegistrosApi } from '../infrastructure/registros-api/registros-api';
import { FichasPorRevisarStore } from './fichas-por-revisar.store';
import { AbrirFichaUseCase, FichaAbierta } from './services/abrir-ficha.use-case';
import { ContarConfirmadasUseCase } from './services/contar-confirmadas.use-case';

/** Revisión de las fichas de un bloque. */
@Injectable({ providedIn: 'root' })
export class RevisionStore {
  private readonly api = inject(RegistrosApi);
  private readonly abrirFicha = inject(AbrirFichaUseCase);
  private readonly reemplazarFotoUseCase = inject(ReemplazarFotoUseCase);
  private readonly fichas = inject(FichasPorRevisarStore);
  private readonly notifier = inject(NotificationService);
  private readonly contar = inject(ContarConfirmadasUseCase);

  private readonly bloqueSignal = signal<number | null>(null);
  private readonly confirmadasSignal = signal<Registro[]>([]);
  private readonly actualSignal = signal<FichaAbierta | null>(null);
  private readonly cargandoSignal = signal(false);
  private readonly guardandoSignal = signal(false);
  private readonly errorSignal = signal<string | null>(null);
  private apertura?: Subscription;
  private cargaConfirmadas?: Subscription;

  readonly confirmadas = this.confirmadasSignal.asReadonly();
  readonly actual = this.actualSignal.asReadonly();
  readonly cargando = this.cargandoSignal.asReadonly();
  readonly guardando = this.guardandoSignal.asReadonly();
  readonly error = this.errorSignal.asReadonly();
  /** Números de las fichas sin confirmar que se subieron desde este navegador. */
  readonly pendientes = computed(() => {
    const bloqueId = this.bloqueSignal();
    return bloqueId === null ? [] : this.fichas.delBloque(bloqueId);
  });

  iniciar(bloqueId: number): void {
    this.apertura?.unsubscribe();
    this.bloqueSignal.set(bloqueId);
    this.actualSignal.set(null);
    this.confirmadasSignal.set([]);
    this.errorSignal.set(null);
    this.cargarConfirmadas();
    this.abrirSiguiente();
  }

  abrir(registroId: number): void {
    this.apertura?.unsubscribe();
    this.errorSignal.set(null);
    this.cargandoSignal.set(true);
    this.apertura = this.abrirFicha
      .execute(registroId)
      .pipe(finalize(() => this.cargandoSignal.set(false)))
      .subscribe({
        next: (ficha) => {
          this.actualSignal.set(ficha);
          if (ficha.registro.estaConfirmado) this.olvidar(registroId);
        },
        error: (e) => {
          this.actualSignal.set(null);
          if (e instanceof ApiError && e.status === 404) this.olvidar(registroId);
          this.errorSignal.set(mensajeDeError(e, `No se pudo abrir la ficha ${registroId}.`));
        },
      });
  }

  confirmar(): void {
    const registro = this.actual()?.registro;
    if (!registro || registro.estaConfirmado || this.guardando()) return;
    this.guardandoSignal.set(true);
    this.api
      .confirmar(registro.id)
      .pipe(finalize(() => this.guardandoSignal.set(false)))
      .subscribe({
        next: () => {
          this.notifier.success('Ficha confirmada');
          this.fichas.quitar(registro.bloqueId, registro.id);
          this.contar.olvidar(registro.bloqueId);
          if (registro.bloqueId !== this.bloqueSignal()) return;
          this.cargarConfirmadas();
          this.actualSignal.set(null);
          this.abrirSiguiente();
        },
        error: (e) => this.notifier.error(mensajeDeError(e, 'No se pudo confirmar la ficha.')),
      });
  }

  reemplazarFoto(archivo: File): void {
    const registro = this.actual()?.registro;
    if (!registro || registro.estaConfirmado || this.guardando()) return;
    const motivo = motivoDeRechazo(archivo);
    if (motivo) {
      this.notifier.error(`No se puede usar esa foto: ${motivo}.`);
      return;
    }
    this.guardandoSignal.set(true);
    this.reemplazarFotoUseCase
      .execute(registro.imagenId, archivo)
      .pipe(finalize(() => this.guardandoSignal.set(false)))
      .subscribe({
        next: (nuevaFichaId) => {
          this.fichas.quitar(registro.bloqueId, registro.id);
          this.fichas.agregar(registro.bloqueId, nuevaFichaId);
          this.notifier.success(`Foto reemplazada. Ahora es la ficha ${nuevaFichaId}.`);
          if (registro.bloqueId === this.bloqueSignal()) this.abrir(nuevaFichaId);
        },
        error: (e) => this.notifier.error(mensajeDeError(e, 'No se pudo reemplazar la foto.')),
      });
  }

  private abrirSiguiente(): void {
    const [siguiente] = this.pendientes();
    if (siguiente !== undefined) this.abrir(siguiente);
  }

  private olvidar(registroId: number): void {
    const bloqueId = this.bloqueSignal();
    if (bloqueId !== null) this.fichas.quitar(bloqueId, registroId);
  }

  private cargarConfirmadas(): void {
    const bloqueId = this.bloqueSignal();
    if (bloqueId === null) return;
    this.cargaConfirmadas?.unsubscribe();
    this.cargaConfirmadas = this.api.confirmadosDelBloque(bloqueId).subscribe({
      next: (registros) => {
        this.confirmadasSignal.set(registros);
        // Inicio reutiliza este conteo en vez de volver a pedir la lista.
        this.contar.anotar(bloqueId, registros.length);
      },
      error: (e) =>
        this.errorSignal.set(mensajeDeError(e, 'No se pudo cargar las fichas confirmadas.')),
    });
  }
}
