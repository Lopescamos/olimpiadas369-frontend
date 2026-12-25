import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmDialogComponent } from '../../../shared/presentation/components/confirm-dialog/confirm-dialog.component';
import { BloquesStore } from '../../application/bloques.store';
import { Bloque } from '../../domain/model/bloque.entity';
import { etiquetaExamen } from '../../domain/model/examen';

/** El backend no comprueba si faltan fichas por confirmar: se advierte antes. */
@Component({
  selector: 'app-completar-bloque-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonModule],
  template: `
    @if (!bloque().completado) {
      <button mat-button (click)="completar()">Marcar completado</button>
    }
  `,
})
export class CompletarBloqueButtonComponent {
  readonly bloque = input.required<Bloque>();
  private readonly store = inject(BloquesStore);
  private readonly dialog = inject(MatDialog);

  completar(): void {
    const bloque = this.bloque();
    this.dialog
      .open(ConfirmDialogComponent, {
        data: {
          title: 'Marcar bloque como completado',
          message: `${etiquetaExamen(bloque)}. Hazlo solo si todas sus fichas están confirmadas: el sistema todavía no lo comprueba y no se puede deshacer.`,
          confirmLabel: 'Marcar completado',
        },
      })
      .afterClosed()
      .subscribe((ok) => {
        if (ok) this.store.completar(bloque);
      });
  }
}
