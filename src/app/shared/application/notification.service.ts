import { inject, Injectable, Injector } from '@angular/core';
import type { MatSnackBar, MatSnackBarConfig } from '@angular/material/snack-bar';

/**
 * Mensajes transitorios al usuario — sin emojis, estilo minimalista.
 * El snackbar de Material se carga la primera vez que hace falta: así no pesa en el arranque.
 */
@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly injector = inject(Injector);
  private snack?: Promise<MatSnackBar>;

  success(message: string): void {
    this.mostrar(message, { duration: 3500, panelClass: ['o369-snack-success'] });
  }

  error(message: string): void {
    this.mostrar(message, { duration: 5000, panelClass: ['o369-snack-error'] });
  }

  info(message: string): void {
    this.mostrar(message, { duration: 6000 });
  }

  private mostrar(message: string, config: MatSnackBarConfig): void {
    this.snack ??= import('@angular/material/snack-bar').then((m) => this.injector.get(m.MatSnackBar));
    this.snack
      .then((snack) => snack.open(message, 'Cerrar', config))
      // Si la red cortó la descarga, el siguiente aviso lo vuelve a intentar.
      .catch(() => (this.snack = undefined));
  }
}
