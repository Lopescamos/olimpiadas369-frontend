import { inject, Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

/** Mensajes transitorios al usuario — sin emojis, estilo minimalista. */
@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly snack = inject(MatSnackBar);

  success(message: string): void {
    this.snack.open(message, 'Cerrar', { duration: 3500, panelClass: ['o369-snack-success'] });
  }

  error(message: string): void {
    this.snack.open(message, 'Cerrar', { duration: 5000, panelClass: ['o369-snack-error'] });
  }

  info(message: string): void {
    this.snack.open(message, 'Cerrar', { duration: 6000 });
  }
}
