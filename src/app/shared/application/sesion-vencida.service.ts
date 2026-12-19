import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

/** Avisa que la API rechazó el token, sin que `shared` dependa de `iam`. */
@Injectable({ providedIn: 'root' })
export class SesionVencidaService {
  private readonly avisos = new Subject<void>();
  readonly avisos$ = this.avisos.asObservable();

  avisar(): void {
    this.avisos.next();
  }
}
