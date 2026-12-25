import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { environment } from '../../../../../environments/environment';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { SesionStore } from '../../../../iam/application/sesion.store';
import { EmptyStateComponent } from '../../../../shared/presentation/components/empty-state/empty-state.component';
import { BloquesStore } from '../../../application/bloques.store';
import { SedesStore } from '../../../application/sedes.store';
import { ESTADO_BLOQUE_LABEL } from '../../../domain/model/bloque.entity';
import { CURSO_LABEL } from '../../../domain/model/curso.enum';
import { etiquetaGrado } from '../../../domain/model/examen';
import { CompletarBloqueButtonComponent } from '../../components/completar-bloque-button.component';
import { CrearBloqueDialogComponent } from '../../components/crear-bloque-dialog.component';

@Component({
  selector: 'app-bloques-view',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    CompletarBloqueButtonComponent,
    EmptyStateComponent,
  ],
  template: `
    <div class="o369-page o369-stack">
      <header class="o369-encabezado">
        <div>
          <h1 class="o369-title">Bloques</h1>
          @if (sedes.activa(); as sede) {
            <p class="o369-subtitle">{{ sede.nombre }}. Un bloque es un curso y grado de esta sede.</p>
          }
        </div>
        @if (sesion.esAdmin() && sedes.activa()) {
          <div class="o369-acciones">
            <button mat-flat-button (click)="nuevoBloque()"><mat-icon>add</mat-icon> Nuevo bloque</button>
          </div>
        }
      </header>
      @if (store.cargando() || sedes.cargando()) {
        <mat-progress-bar mode="indeterminate" />
      }
      @if (store.error() ?? sedes.error(); as error) {
        <app-empty-state icon="cloud_off" title="No se pudo cargar" [message]="error">
          <button mat-stroked-button (click)="cargar()">Reintentar</button>
        </app-empty-state>
      } @else if (store.bloques().length > 0) {
        <ul class="o369-lista" [class.con-subida]="subidaDeFotos">
          @for (b of store.bloques(); track b.id) {
            <li class="o369-fila bloque">
              <span class="o369-fila-texto">
                <span class="o369-fila-titulo">{{ CURSO_LABEL[b.curso] }}</span>
                <span class="o369-fila-detalle">{{ grado(b) }}</span>
              </span>
              <span class="o369-tag estado" [class.ok]="b.completado" [class.aviso]="b.estado === 'TOMADO'">
                {{ ESTADOS[b.estado] }}
              </span>
              <span class="acciones">
                <a mat-stroked-button [routerLink]="['/app/bloques', b.id, 'revision']">Revisar fichas</a>
                <a mat-button [routerLink]="['/app/bloques', b.id, 'ranking']">Ranking</a>
                @if (subidaDeFotos && !b.completado) {
                  <a mat-button routerLink="/app/lotes/subir" [queryParams]="{ bloqueId: b.id }">Subir fotos</a>
                }
                <app-completar-bloque-button [bloque]="b" />
              </span>
            </li>
          }
        </ul>
      } @else if (!store.cargando() && !sedes.cargando()) {
        @if (sedes.activa()) {
          <app-empty-state icon="view_agenda" title="Sin bloques en esta sede" message="Un administrador debe crear el primero." />
        } @else {
          <app-empty-state icon="location_on" title="Sin sede activa" message="Elige una sede para ver sus bloques.">
            <a mat-flat-button routerLink="/app/sedes">Ir a Sedes</a>
          </app-empty-state>
        }
      }
    </div>
  `,
  styles: `
    .bloque { flex-wrap: wrap; }
    .bloque .o369-fila-texto { flex: 1 1 180px; }
    .acciones { display: flex; flex-wrap: wrap; gap: 4px; align-items: center; justify-content: flex-end; margin-left: auto; }
    /* En pantallas anchas las acciones ocupan una columna fija: estado y botones quedan alineados entre filas. */
    @media (min-width: 1100px) {
      .bloque { flex-wrap: nowrap; }
      .acciones { flex: none; width: 25rem; justify-content: flex-start; margin-left: 0; }
      .con-subida .acciones { width: 31.5rem; }
    }
    @media (max-width: 760px) {
      .acciones { flex-basis: calc(100% + 8px); justify-content: flex-start; margin: 4px 0 0 -8px; }
      .acciones > a[mat-stroked-button] { order: -1; flex: 1 1 100%; margin: 0 0 4px 8px; }
    }
  `,
})
export class BloquesViewComponent {
  private readonly dialog = inject(MatDialog);
  readonly store = inject(BloquesStore);
  readonly sedes = inject(SedesStore);
  readonly sesion = inject(SesionStore);
  readonly CURSO_LABEL = CURSO_LABEL;
  readonly ESTADOS = ESTADO_BLOQUE_LABEL;
  readonly subidaDeFotos = environment.subidaDeFotos;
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
}
