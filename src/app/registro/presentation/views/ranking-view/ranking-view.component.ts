import { ChangeDetectionStrategy, Component, computed, effect, inject, input, numberAttribute, untracked } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTableModule } from '@angular/material/table';
import { ExportacionStore } from '../../../../exportacion/application/exportacion.store';
import { EmptyStateComponent } from '../../../../shared/presentation/components/empty-state/empty-state.component';
import { BloquesStore } from '../../../application/bloques.store';
import { RankingStore } from '../../../application/ranking.store';
import { CompletarBloqueButtonComponent } from '../../components/completar-bloque-button.component';
import { etiquetaExamen } from '../../../domain/model/examen';

@Component({
  selector: 'app-ranking-view',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    MatTableModule,
    CompletarBloqueButtonComponent,
    EmptyStateComponent,
  ],
  template: `
    <div class="o369-page o369-stack">
      <header class="o369-encabezado">
        <div>
          <h1 class="o369-title">Ranking</h1>
          @if (bloque(); as b) {
            <p class="o369-subtitle">{{ etiqueta(b) }}</p>
          }
        </div>
        @if (bloque(); as b) {
          <div class="o369-acciones">
            <app-completar-bloque-button [bloque]="b" />
            @if (store.ranking().length > 0) {
              <button mat-stroked-button [disabled]="exportacion.exportando()" (click)="exportacion.exportarBloque(b)">
                <mat-icon>table_view</mat-icon> Exportar a Excel
              </button>
            }
          </div>
        }
      </header>
      @if (store.cargando()) {
        <mat-progress-bar mode="indeterminate" />
      }
      @if (store.error(); as error) {
        <app-empty-state icon="cloud_off" title="No se pudo cargar" [message]="error">
          <button mat-stroked-button (click)="store.cargar(bloqueId())">Reintentar</button>
        </app-empty-state>
      } @else if (store.ranking().length > 0) {
        <p class="o369-nota" [class.aviso]="bloque()?.completado === false">
          <mat-icon aria-hidden="true">{{ bloque()?.completado === false ? 'schedule' : 'info' }}</mat-icon>
          <span>
            @if (bloque()?.completado === false) {
              <strong>Provisional:</strong> el bloque no está completado.
            }
            Los empates comparten puesto; todavía no se desempata por hora de finalización.
          </span>
        </p>
        <div class="o369-card o369-tabla">
          <table mat-table [dataSource]="store.ranking()" class="full-width">
            <ng-container matColumnDef="puesto">
              <th mat-header-cell *matHeaderCellDef class="col-puesto">Puesto</th>
              <td mat-cell *matCellDef="let p" class="col-puesto">
                <span class="puesto" [class.podio]="p.puesto <= 3">{{ p.puesto }}</span>
              </td>
            </ng-container>
            <ng-container matColumnDef="alumno">
              <th mat-header-cell *matHeaderCellDef>Alumno</th>
              <td mat-cell *matCellDef="let p" class="alumno">{{ p.registro.alumno ?? 'Sin nombre' }}</td>
            </ng-container>
            <ng-container matColumnDef="colegio">
              <th mat-header-cell *matHeaderCellDef class="o369-solo-ancho">Colegio</th>
              <td mat-cell *matCellDef="let p" class="o369-solo-ancho o369-muted">{{ p.registro.colegio ?? '—' }}</td>
            </ng-container>
            <ng-container matColumnDef="correctas">
              <th mat-header-cell *matHeaderCellDef class="num o369-solo-ancho">Correctas</th>
              <td mat-cell *matCellDef="let p" class="num o369-solo-ancho">{{ p.registro.correctas }}</td>
            </ng-container>
            <ng-container matColumnDef="puntaje">
              <th mat-header-cell *matHeaderCellDef class="num">Puntaje</th>
              <td mat-cell *matCellDef="let p" class="num puntaje">{{ p.registro.puntaje }}</td>
            </ng-container>
            <tr mat-header-row *matHeaderRowDef="columnas"></tr>
            <tr mat-row *matRowDef="let fila; columns: columnas" [class.fila-podio]="fila.puesto <= 3"></tr>
          </table>
        </div>
      } @else if (!store.cargando()) {
        <app-empty-state icon="leaderboard" title="Aún no hay ranking" message="Aparecerá cuando haya fichas confirmadas." />
      }
    </div>
  `,
  styles: `
    .col-puesto { width: 72px; }
    .puesto { display: inline-grid; place-items: center; width: 30px; height: 30px; border-radius: 50%; border: 1.5px solid #c3cad5; box-sizing: border-box; font-size: 13px; font-weight: 650; color: var(--o369-text-muted); }
    .puesto.podio { background: var(--o369-ink); border-color: var(--o369-ink); color: #ffffff; }
    .alumno { font-weight: 500; color: var(--o369-ink); }
    .num { text-align: right; }
    .puntaje { font-size: 16px; font-weight: 700; color: var(--o369-ink); }
    .fila-podio { background: #f8fafd; }
    @media (max-width: 600px) { .col-puesto { width: 48px; } }
  `,
})
export class RankingViewComponent {
  readonly bloqueId = input.required({ transform: numberAttribute });
  readonly store = inject(RankingStore);
  readonly exportacion = inject(ExportacionStore);
  private readonly bloques = inject(BloquesStore);
  readonly etiqueta = etiquetaExamen;
  readonly columnas = ['puesto', 'alumno', 'colegio', 'correctas', 'puntaje'];
  readonly bloque = computed(() => this.bloques.bloques().find((b) => b.id === this.bloqueId()));

  constructor() {
    this.bloques.cargar();
    effect(() => {
      const bloqueId = this.bloqueId();
      untracked(() => this.store.cargar(bloqueId));
    });
  }
}
