import { Injectable } from '@angular/core';
import { PreloadingStrategy, Route } from '@angular/router';
import { Observable, of } from 'rxjs';

/**
 * Baja en segundo plano las pantallas marcadas con `data: { precargar: true }` apenas termina la
 * primera navegación: mientras alguien escribe su contraseña ya se descargan el menú e Inicio, y
 * cambiar de pantalla no espera a la red. Las de administrador se cargan al abrirlas.
 */
@Injectable({ providedIn: 'root' })
export class PrecargaDePantallas implements PreloadingStrategy {
  preload(route: Route, cargar: () => Observable<unknown>): Observable<unknown> {
    return route.data?.['precargar'] ? cargar() : of(null);
  }
}
