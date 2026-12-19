import { BreakpointObserver } from '@angular/cdk/layout';
import { Component, inject, linkedSignal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { map } from 'rxjs';
import { SesionStore } from '../../../../iam/application/sesion.store';

@Component({
  selector: 'app-app-shell-layout',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatToolbarModule,
    MatSidenavModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
    MatMenuModule,
  ],
  templateUrl: './app-shell-layout.component.html',
  styleUrls: ['./app-shell-layout.component.css'],
})
export class AppShellLayoutComponent {
  readonly sesion = inject(SesionStore);

  readonly esCelular = toSignal(
    inject(BreakpointObserver)
      .observe('(max-width: 768px)')
      .pipe(map((estado) => estado.matches)),
    { initialValue: false },
  );
  /** Abierto por defecto en laptop y cerrado en celular. */
  readonly opened = linkedSignal(() => !this.esCelular());

  toggle(): void {
    this.opened.update((v) => !v);
  }

  alNavegar(): void {
    if (this.esCelular()) this.opened.set(false);
  }

  logout(): void {
    this.sesion.cerrar();
  }
}
