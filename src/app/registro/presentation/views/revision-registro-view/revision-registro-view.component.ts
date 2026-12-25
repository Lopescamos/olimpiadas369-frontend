import { PercentPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject, input, numberAttribute, signal, untracked } from '@angular/core';
import { RouterLink } from '@angular/router';
import { environment } from '../../../../../environments/environment';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTableModule } from '@angular/material/table';
import { ConfirmDialogComponent } from '../../../../shared/presentation/components/confirm-dialog/confirm-dialog.component';
import { BloquesStore } from '../../../application/bloques.store';
import { RevisionStore } from '../../../application/revision.store';
import { ESTADO_REGISTRO_LABEL, EstadoRegistro } from '../../../domain/model/estado-registro.enum';
import { etiquetaExamen } from '../../../domain/model/examen';
import { Registro } from '../../../domain/model/registro.entity';

@Component({
  selector: 'app-revision-registro-view',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PercentPipe, RouterLink, MatButtonModule, MatIconModule, MatProgressBarModule, MatTableModule],
  templateUrl: './revision-registro-view.component.html',
  styleUrl: './revision-registro-view.component.css',
})
export class RevisionRegistroViewComponent {
  readonly bloqueId = input.required({ transform: numberAttribute });
  readonly store = inject(RevisionStore);
  private readonly bloques = inject(BloquesStore);
  private readonly dialog = inject(MatDialog);
  readonly subidaDeFotos = environment.subidaDeFotos;
  readonly ESTADO = ESTADO_REGISTRO_LABEL;
  /** Para pintar la burbuja de "en curso". */
  readonly EN_REVISION = EstadoRegistro.EnRevision;
  readonly columnas = ['alumno', 'colegio', 'puntaje', 'ver'];
  readonly fotoCargada = signal<string | null>(null);
  /** URL que el navegador no pudo mostrar. */
  readonly fotoFallida = signal<string | null>(null);
  readonly bloque = computed(() => {
    const bloque = this.bloques.bloques().find((b) => b.id === this.bloqueId());
    return bloque ? etiquetaExamen(bloque) : '';
  });

  constructor() {
    this.bloques.cargar();
    effect(() => {
      const bloqueId = this.bloqueId();
      untracked(() => this.store.iniciar(bloqueId));
    });
  }

  ver(registro: Registro): void {
    this.store.abrir(registro.id);
    scrollTo({ top: 0 });
  }

  reemplazar(selector: HTMLInputElement): void {
    const archivo = selector.files?.[0];
    selector.value = '';
    if (archivo) this.store.reemplazarFoto(archivo);
  }

  /** Una ficha sin nombre contaría en el ranking y en el Excel: se pide confirmar dos veces. */
  confirmar(registro: Registro): void {
    if (registro.alumno) {
      this.store.confirmar();
      return;
    }
    this.dialog
      .open(ConfirmDialogComponent, {
        data: {
          title: 'La ficha no tiene nombre',
          message:
            'Si la confirmas así, aparecerá sin nombre en el ranking y en el Excel, y no se puede deshacer.',
          confirmLabel: 'Confirmar igual',
          danger: true,
        },
      })
      .afterClosed()
      .subscribe((ok) => {
        if (ok) this.store.confirmar();
      });
  }
}
