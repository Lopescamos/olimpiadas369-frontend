import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { SesionStore } from '../../../../iam/application/sesion.store';
import { EmptyStateComponent } from '../../../../shared/presentation/components/empty-state/empty-state.component';
import { SedesStore } from '../../../application/sedes.store';
import { Sede } from '../../../domain/model/sede.entity';
import { CrearSedeDialogComponent } from '../../components/crear-sede-dialog.component';

const ESTADOS: Record<string, string> = {
  PROGRAMADA: 'Programada',
  EN_CURSO: 'En curso',
  CERRADA: 'Cerrada',
};

@Component({
  selector: 'app-sedes-view',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, MatButtonModule, MatIconModule, MatProgressBarModule, EmptyStateComponent],
  template: `
    <div class="o369-page o369-stack">
      <header class="o369-encabezado">
        <div>
          <h1 class="o369-title">Sedes</h1>
          <p class="o369-subtitle">Elige la sede donde trabajas hoy. Todo lo demás queda dentro de ella.</p>
        </div>
        @if (sesion.esAdmin()) {
          <div class="o369-acciones">
            <button mat-flat-button (click)="nuevaSede()"><mat-icon>add</mat-icon> Nueva sede</button>
          </div>
        }
      </header>
      @if (store.cargando()) {
        <mat-progress-bar mode="indeterminate" />
      }
      @if (store.error(); as error) {
        <app-empty-state icon="cloud_off" title="No se pudo cargar" [message]="error">
          <button mat-stroked-button (click)="store.cargar()">Reintentar</button>
        </app-empty-state>
      } @else if (store.sedes().length > 0) {
        <ul class="o369-lista">
          @for (s of store.sedes(); track s.id) {
            @let activa = s === store.activa();
            <li>
              <button type="button" class="o369-fila sede" [class.activa]="activa" [attr.aria-current]="activa ? 'true' : null" (click)="activar(s)">
                <span class="radio" [class.marcado]="activa" aria-hidden="true"></span>
                <span class="o369-fila-texto">
                  <span class="o369-fila-titulo">{{ s.nombre }}</span>
                  <span class="o369-fila-detalle">
                    {{ s.fechaEvento | date: 'dd/MM/yyyy' }}@if (s.direccion) { · {{ s.direccion }} }
                  </span>
                </span>
                @if (activa) {
                  <span class="o369-tag ok">Sede activa</span>
                }
                <span class="o369-tag sin-burbuja o369-solo-ancho">{{ estado(s) }}</span>
                <mat-icon class="o369-chevron" aria-hidden="true">chevron_right</mat-icon>
              </button>
            </li>
          }
        </ul>
      } @else if (!store.cargando()) {
        <app-empty-state icon="location_on" title="No hay sedes registradas" message="Un administrador debe crear la primera." />
      }
    </div>
  `,
  styles: `
    .radio { flex: none; width: 18px; height: 18px; border-radius: 50%; border: 1.5px solid #9aa4b3; box-sizing: border-box; display: grid; place-items: center; }
    .radio.marcado { border-color: var(--o369-primary); }
    .radio.marcado::after { content: ''; width: 10px; height: 10px; border-radius: 50%; background: var(--o369-primary); }
    .sede.activa { background: #f6f9fd; }
  `,
})
export class SedesViewComponent {
  private readonly dialog = inject(MatDialog);
  private readonly router = inject(Router);
  readonly store = inject(SedesStore);
  readonly sesion = inject(SesionStore);

  constructor() {
    this.store.cargar();
  }

  estado(s: Sede): string {
    return ESTADOS[s.estado] ?? s.estado;
  }

  activar(s: Sede): void {
    this.store.activar(s);
    this.router.navigateByUrl('/app/bloques');
  }

  nuevaSede(): void {
    this.dialog
      .open(CrearSedeDialogComponent)
      .afterClosed()
      .subscribe((sede) => {
        if (sede) this.store.crear(sede);
      });
  }
}
