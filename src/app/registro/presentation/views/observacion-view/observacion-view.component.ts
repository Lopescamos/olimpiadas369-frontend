import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { EmptyStateComponent } from '../../../../shared/presentation/components/empty-state/empty-state.component';
import { AvanceStore } from '../../../application/avance.store';
import { SedesStore } from '../../../application/sedes.store';
import { ESTADO_BLOQUE_LABEL } from '../../../domain/model/bloque.entity';
import { etiquetaExamen } from '../../../domain/model/examen';

/** Solo administradores. Ver el avance de otra sede no la activa ni permite editar ni exportar. */
@Component({
  selector: 'app-observacion-view',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatProgressBarModule,
    MatSelectModule,
    MatTableModule,
    EmptyStateComponent,
  ],
  providers: [AvanceStore],
  template: `
    <div class="o369-page o369-stack">
      <header class="o369-encabezado">
        <div>
          <h1 class="o369-title">Avance de otras sedes</h1>
          <p class="o369-subtitle">Solo lectura. Tu sede activa no cambia y no se mezclan datos entre sedes.</p>
        </div>
        <span class="o369-tag sin-burbuja solo-lectura"><mat-icon aria-hidden="true">visibility</mat-icon>Solo lectura</span>
      </header>
      <div class="o369-card o369-filtros">
        <mat-form-field appearance="outline" subscriptSizing="dynamic">
          <mat-label>Sede a observar</mat-label>
          <mat-select [value]="sedeId()" (valueChange)="observar($event)">
            @for (s of otras(); track s.id) {
              <mat-option [value]="s.id">{{ s.nombre }}</mat-option>
            }
          </mat-select>
        </mat-form-field>
        @if (store.avance(); as avance) {
          @if (avance.length > 0) {
            <div class="total">
              <span class="o369-muted">Fichas confirmadas</span>
              <strong class="o369-num">{{ total() }}</strong>
            </div>
          }
        }
      </div>
      @if (sedes.cargando() || store.cargando()) {
        <mat-progress-bar mode="indeterminate" />
      }
      @if (store.error() ?? sedes.error(); as error) {
        <app-empty-state icon="cloud_off" title="No se pudo cargar" [message]="error">
          <button mat-stroked-button (click)="reintentar()">Reintentar</button>
        </app-empty-state>
      }
      @if (store.avance(); as avance) {
        @if (avance.length > 0) {
          <div class="o369-card o369-tabla">
            <table mat-table [dataSource]="avance" class="full-width">
              <ng-container matColumnDef="bloque">
                <th mat-header-cell *matHeaderCellDef>Bloque</th>
                <td mat-cell *matCellDef="let a" class="bloque">{{ etiqueta(a.bloque) }}</td>
              </ng-container>
              <ng-container matColumnDef="estado">
                <th mat-header-cell *matHeaderCellDef>Estado</th>
                <td mat-cell *matCellDef="let a">
                  <span class="o369-tag" [class.ok]="a.bloque.completado" [class.aviso]="a.bloque.estado === 'TOMADO'">{{ estado(a.bloque) }}</span>
                </td>
              </ng-container>
              <ng-container matColumnDef="confirmadas">
                <th mat-header-cell *matHeaderCellDef class="num">Confirmadas</th>
                <td mat-cell *matCellDef="let a" class="num cifra">{{ a.confirmadas }}</td>
              </ng-container>
              <tr mat-header-row *matHeaderRowDef="columnas"></tr>
              <tr mat-row *matRowDef="let fila; columns: columnas"></tr>
            </table>
          </div>
        } @else {
          <app-empty-state icon="view_agenda" title="Esa sede no tiene bloques" />
        }
      } @else if (!store.cargando() && !store.error()) {
        <app-empty-state icon="travel_explore" title="Elige una sede" message="Verás cuántas fichas lleva confirmadas cada bloque de esa sede." />
      }
    </div>
  `,
  styles: `
    .solo-lectura { gap: 6px; padding: 4px 10px; }
    .solo-lectura mat-icon { font-size: 16px; width: 16px; height: 16px; }
    .total { display: flex; flex-direction: column; justify-content: center; min-height: 56px; padding: 0 8px; }
    .total span { font-size: 12.5px; }
    .total strong { font-size: 24px; line-height: 1.15; font-weight: 700; color: var(--o369-ink); }
    .bloque { font-weight: 500; color: var(--o369-ink); }
    .num { text-align: right; }
    .cifra { font-weight: 650; font-size: 15px; }
  `,
})
export class ObservacionViewComponent {
  readonly sedes = inject(SedesStore);
  readonly store = inject(AvanceStore);
  readonly sedeId = signal<number | null>(null);
  readonly otras = computed(() => this.sedes.sedes().filter((s) => s !== this.sedes.activa()));
  readonly total = computed(() => (this.store.avance() ?? []).reduce((n, a) => n + a.confirmadas, 0));
  readonly columnas = ['bloque', 'estado', 'confirmadas'];
  readonly etiqueta = etiquetaExamen;
  readonly estado = (bloque: { estado: keyof typeof ESTADO_BLOQUE_LABEL }) =>
    ESTADO_BLOQUE_LABEL[bloque.estado];

  constructor() {
    this.sedes.cargar();
  }

  observar(sedeId: number): void {
    this.sedeId.set(sedeId);
    this.store.cargarSede(sedeId);
  }

  reintentar(): void {
    const sedeId = this.sedeId();
    if (this.sedes.error()) this.sedes.cargar();
    if (sedeId !== null) this.store.cargarSede(sedeId);
  }
}
