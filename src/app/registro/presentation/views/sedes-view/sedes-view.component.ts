import { DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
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
  imports: [DatePipe, MatButtonModule, MatIconModule, MatProgressBarModule, EmptyStateComponent],
  template: `
    <div class="o369-page o369-stack">
      <div class="o369-row">
        <h1 class="o369-title">Sedes</h1>
        <span class="o369-spacer"></span>
        @if (sesion.esAdmin()) {
          <button mat-flat-button (click)="nuevaSede()"><mat-icon>add</mat-icon> Nueva sede</button>
        }
      </div>
      @if (store.cargando()) {
        <mat-progress-bar mode="indeterminate" />
      }
      @if (store.error(); as error) {
        <app-empty-state icon="cloud_off" title="No se pudo cargar" [message]="error">
          <button mat-button (click)="store.cargar()">Reintentar</button>
        </app-empty-state>
      } @else if (store.sedes().length > 0) {
        <div class="o369-grid">
          @for (s of store.sedes(); track s.id) {
            <button type="button" class="o369-card sede" [class.activa]="s === store.activa()" (click)="activar(s)">
              <span class="o369-row">
                <strong>{{ s.nombre }}</strong>
                <span class="o369-spacer"></span>
                <span class="o369-tag">{{ estado(s) }}</span>
              </span>
              <span class="o369-muted">{{ s.fechaEvento | date: 'dd/MM/yyyy' }}</span>
              @if (s.direccion) {
                <span class="o369-muted">{{ s.direccion }}</span>
              }
              @if (s === store.activa()) {
                <span class="o369-tag ok">Sede activa</span>
              }
            </button>
          }
        </div>
      } @else if (!store.cargando()) {
        <app-empty-state icon="location_on" title="No hay sedes registradas" message="Un administrador debe crear la primera." />
      }
    </div>
  `,
  styles: `
    .sede { display: flex; flex-direction: column; align-items: flex-start; gap: 8px; text-align: left; font: inherit; color: inherit; cursor: pointer; }
    .sede > .o369-row { width: 100%; }
    .sede:hover { border-color: var(--o369-text-muted); }
    .sede.activa { border-color: var(--o369-primary); }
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
