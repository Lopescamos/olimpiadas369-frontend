import { Component, computed, effect, inject, input, numberAttribute, untracked } from '@angular/core';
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
      <div class="o369-row">
        <div>
          <h1 class="o369-title">Ranking</h1>
          @if (bloque(); as b) {
            <p class="o369-subtitle">{{ etiqueta(b) }}</p>
          }
        </div>
        <span class="o369-spacer"></span>
        @if (bloque(); as b) {
          <app-completar-bloque-button [bloque]="b" />
          @if (store.ranking().length > 0) {
            <button mat-button [disabled]="exportacion.exportando()" (click)="exportacion.exportarBloque(b)">
              <mat-icon>file_download</mat-icon> Exportar a Excel
            </button>
          }
        }
      </div>
      @if (store.cargando()) {
        <mat-progress-bar mode="indeterminate" />
      }
      @if (store.error(); as error) {
        <app-empty-state icon="cloud_off" title="No se pudo cargar" [message]="error">
          <button mat-button (click)="store.cargar(bloqueId())">Reintentar</button>
        </app-empty-state>
      } @else if (store.ranking().length > 0) {
        <p class="o369-subtitle">
          @if (bloque()?.completado === false) {
            Provisional: el bloque no está completado.
          }
          Los empates comparten puesto; todavía no se desempata por hora de finalización.
        </p>
        <div class="o369-card o369-tabla">
          <table mat-table [dataSource]="store.ranking()" class="full-width">
            <ng-container matColumnDef="puesto">
              <th mat-header-cell *matHeaderCellDef>Puesto</th>
              <td mat-cell *matCellDef="let p">{{ p.puesto }}</td>
            </ng-container>
            <ng-container matColumnDef="alumno">
              <th mat-header-cell *matHeaderCellDef>Alumno</th>
              <td mat-cell *matCellDef="let p">{{ p.registro.alumno ?? 'Sin nombre' }}</td>
            </ng-container>
            <ng-container matColumnDef="colegio">
              <th mat-header-cell *matHeaderCellDef class="o369-solo-ancho">Colegio</th>
              <td mat-cell *matCellDef="let p" class="o369-solo-ancho">{{ p.registro.colegio ?? '—' }}</td>
            </ng-container>
            <ng-container matColumnDef="correctas">
              <th mat-header-cell *matHeaderCellDef>Correctas</th>
              <td mat-cell *matCellDef="let p">{{ p.registro.correctas }}</td>
            </ng-container>
            <ng-container matColumnDef="puntaje">
              <th mat-header-cell *matHeaderCellDef>Puntaje</th>
              <td mat-cell *matCellDef="let p"><strong>{{ p.registro.puntaje }}</strong></td>
            </ng-container>
            <tr mat-header-row *matHeaderRowDef="columnas"></tr>
            <tr mat-row *matRowDef="let fila; columns: columnas"></tr>
          </table>
        </div>
      } @else if (!store.cargando()) {
        <app-empty-state icon="leaderboard" title="Aún no hay ranking" message="Aparecerá cuando haya fichas confirmadas." />
      }
    </div>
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
