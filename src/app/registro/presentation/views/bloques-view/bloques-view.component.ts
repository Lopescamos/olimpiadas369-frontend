import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { SesionStore } from '../../../../iam/application/sesion.store';
import { ConfirmDialogComponent } from '../../../../shared/presentation/components/confirm-dialog/confirm-dialog.component';
import { EmptyStateComponent } from '../../../../shared/presentation/components/empty-state/empty-state.component';
import { BloquesStore } from '../../../application/bloques.store';
import { SedesStore } from '../../../application/sedes.store';
import { Bloque } from '../../../domain/model/bloque.entity';
import { CURSO_LABEL } from '../../../domain/model/curso.enum';
import { etiquetaExamen, etiquetaGrado } from '../../../domain/model/examen';
import { CrearBloqueDialogComponent } from '../../components/crear-bloque-dialog.component';

const ESTADOS = { LIBRE: 'Libre', TOMADO: 'En curso', COMPLETADO: 'Completado' };

@Component({
  selector: 'app-bloques-view',
  imports: [RouterLink, MatButtonModule, MatIconModule, MatProgressBarModule, EmptyStateComponent],
  template: `
    <div class="o369-page o369-stack">
      <div class="o369-row">
        <div>
          <h1 class="o369-title">Bloques</h1>
          @if (sedes.activa(); as sede) {
            <p class="o369-subtitle">{{ sede.nombre }}</p>
          }
        </div>
        <span class="o369-spacer"></span>
        @if (sesion.esAdmin() && sedes.activa()) {
          <button mat-flat-button (click)="nuevoBloque()"><mat-icon>add</mat-icon> Nuevo bloque</button>
        }
      </div>
      @if (store.cargando() || sedes.cargando()) {
        <mat-progress-bar mode="indeterminate" />
      }
      @if (store.error() ?? sedes.error(); as error) {
        <app-empty-state icon="cloud_off" title="No se pudo cargar" [message]="error">
          <button mat-button (click)="cargar()">Reintentar</button>
        </app-empty-state>
      } @else if (store.bloques().length > 0) {
        <div class="o369-grid">
          @for (b of store.bloques(); track b.id) {
            <article class="o369-card bloque">
              <div class="o369-row">
                <strong>{{ CURSO_LABEL[b.curso] }}</strong>
                <span class="o369-spacer"></span>
                <span class="o369-tag" [class.ok]="b.completado" [class.aviso]="b.estado === 'TOMADO'">
                  {{ ESTADOS[b.estado] }}
                </span>
              </div>
              <div class="o369-muted">{{ grado(b) }}</div>
              <div class="acciones">
                <a mat-button [routerLink]="['/app/bloques', b.id, 'revision']">Revisar fichas</a>
                <a mat-button [routerLink]="['/app/bloques', b.id, 'ranking']">Ranking</a>
                @if (!b.completado) {
                  <a mat-button routerLink="/app/lotes/subir" [queryParams]="{ bloqueId: b.id }">Subir fotos</a>
                  <button mat-button (click)="completar(b)">Completar</button>
                }
              </div>
            </article>
          }
        </div>
      } @else if (!store.cargando() && !sedes.cargando()) {
        @if (sedes.activa()) {
          <app-empty-state icon="view_module" title="Sin bloques en esta sede" message="Un administrador debe crear el primero." />
        } @else {
          <app-empty-state icon="location_on" title="Sin sede activa" message="Elige una sede para ver sus bloques.">
            <a mat-button routerLink="/app/sedes">Ir a Sedes</a>
          </app-empty-state>
        }
      }
    </div>
  `,
  styles: `
    .bloque { display: flex; flex-direction: column; gap: 8px; padding: 16px; }
    .acciones { display: flex; flex-wrap: wrap; margin: 8px -8px 0; }
  `,
})
export class BloquesViewComponent {
  private readonly dialog = inject(MatDialog);
  readonly store = inject(BloquesStore);
  readonly sedes = inject(SedesStore);
  readonly sesion = inject(SesionStore);
  readonly CURSO_LABEL = CURSO_LABEL;
  readonly ESTADOS = ESTADOS;
  readonly grado = etiquetaGrado;

  constructor() {
    this.cargar();
  }

  cargar(): void {
    this.sedes.cargar();
    this.store.cargar();
  }

  nuevoBloque(): void {
    this.dialog
      .open(CrearBloqueDialogComponent)
      .afterClosed()
      .subscribe((bloque) => {
        if (bloque) this.store.crear(bloque);
      });
  }

  /** El backend no comprueba que falten fichas por confirmar: se advierte antes. */
  completar(b: Bloque): void {
    this.dialog
      .open(ConfirmDialogComponent, {
        data: {
          title: 'Completar bloque',
          message: `${etiquetaExamen(b)}. Hazlo solo si todas sus fichas están confirmadas: el sistema todavía no lo comprueba y no se puede deshacer.`,
          confirmLabel: 'Completar',
        },
      })
      .afterClosed()
      .subscribe((ok) => {
        if (ok) this.store.completar(b);
      });
  }
}
