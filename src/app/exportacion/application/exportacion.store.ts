import { inject, Injectable, signal } from '@angular/core';
import { finalize } from 'rxjs';
import { Bloque } from '../../registro/domain/model/bloque.entity';
import { mensajeDeError } from '../../shared/application/mensaje-error';
import { NotificationService } from '../../shared/application/notification.service';
import { ApiError } from '../../shared/domain/model/api-error';
import { DescargasService } from '../../shared/infrastructure/descargas.service';
import { ExportacionApi } from '../infrastructure/exportacion-api/exportacion-api';

@Injectable({ providedIn: 'root' })
export class ExportacionStore {
  private readonly api = inject(ExportacionApi);
  private readonly descargas = inject(DescargasService);
  private readonly notifier = inject(NotificationService);

  private readonly exportandoSignal = signal(false);
  readonly exportando = this.exportandoSignal.asReadonly();

  exportarBloque(bloque: Bloque): void {
    if (this.exportando()) return;
    this.exportandoSignal.set(true);
    this.api
      .bloque(bloque.id)
      .pipe(finalize(() => this.exportandoSignal.set(false)))
      .subscribe({
        next: (excel) => {
          this.descargas.guardar(excel, nombreDeArchivo(bloque));
          this.notifier.success('Excel generado');
        },
        error: (e) => this.notifier.error(motivo(e)),
      });
  }
}

function nombreDeArchivo({ id, curso, nivel, grado }: Bloque): string {
  return `olimpiadas369-bloque-${id}-${curso}-${nivel}-${grado}.xlsx`.toLowerCase();
}

/** Esta ruta responde el 422 en texto plano, sin `code`: solo se distingue por el estado. */
function motivo(error: unknown): string {
  if (error instanceof ApiError && error.status === 422) {
    return 'Este bloque todavía no tiene fichas confirmadas.';
  }
  return mensajeDeError(error, 'No se pudo generar el Excel.');
}
