import { BreakpointObserver } from '@angular/cdk/layout';
import { ChangeDetectionStrategy, Component, computed, inject, linkedSignal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { map } from 'rxjs';
import { SesionStore } from '../../../../iam/application/sesion.store';
import { SedesStore } from '../../../../registro/application/sedes.store';
import { MarcaComponent } from '../../components/marca/marca.component';

@Component({
  selector: 'app-app-shell-layout',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatSidenavModule,
    MatIconModule,
    MatButtonModule,
    MatMenuModule,
    MarcaComponent,
  ],
  templateUrl: './app-shell-layout.component.html',
  styleUrls: ['./app-shell-layout.component.css'],
})
export class AppShellLayoutComponent {
  readonly sesion = inject(SesionStore);
  /** Solo se lee la sede activa ya cargada; el riel no pide datos por su cuenta. */
  readonly sedes = inject(SedesStore);

  readonly esCelular = toSignal(
    inject(BreakpointObserver)
      .observe('(max-width: 768px)')
      .pipe(map((estado) => estado.matches)),
    { initialValue: false },
  );
  /** Abierto por defecto en laptop y cerrado en celular. */
  readonly opened = linkedSignal(() => !this.esCelular());
  readonly inicial = computed(() => (this.sesion.nombreVisible() ?? '').trim().charAt(0).toUpperCase() || '?');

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
