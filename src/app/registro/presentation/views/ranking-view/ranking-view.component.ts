import { Component, inject, Input, OnInit, signal } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { BloquesApi } from '../../../infrastructure/bloques-api/bloques-api';
import { EmptyStateComponent } from '../../../../shared/presentation/components/empty-state/empty-state.component';

interface RankingRow {
  posicion: number;
  registroId: number;
  nombre: string;
  apellidos: string;
  colegio: string;
  puntaje: number;
  horaFinalizacion: string | null;
}

@Component({
  selector: 'app-ranking-view',
  standalone: true,
  imports: [MatCardModule, MatTableModule, MatIconModule, EmptyStateComponent],
  template: `
    <div class="o369-page o369-stack">
      <h1 class="o369-title">Ranking del bloque</h1>
      <p class="o369-subtitle">
        Orden por puntaje; desempate por hora de finalización. El ranking se calcula al vuelo
        una vez el bloque se marca como completado.
      </p>

      @if (ranking().length === 0) {
        <app-empty-state
          icon="emoji_events"
          title="Aún no hay ranking"
          message="Marca el bloque como completado para generar el ranking final."
        />
      } @else {
        <mat-card>
          <table mat-table [dataSource]="ranking()" class="full-width">
            <ng-container matColumnDef="posicion">
              <th mat-header-cell *matHeaderCellDef>#</th>
              <td mat-cell *matCellDef="let r">
                @if (r.posicion <= 3) {
                  <mat-icon class="medal medal-{{r.posicion}}">emoji_events</mat-icon>
                }
                {{ r.posicion }}
              </td>
            </ng-container>
            <ng-container matColumnDef="alumno">
              <th mat-header-cell *matHeaderCellDef>Alumno</th>
              <td mat-cell *matCellDef="let r">{{ r.apellidos }}, {{ r.nombre }}</td>
            </ng-container>
            <ng-container matColumnDef="colegio">
              <th mat-header-cell *matHeaderCellDef>Colegio</th>
              <td mat-cell *matCellDef="let r">{{ r.colegio }}</td>
            </ng-container>
            <ng-container matColumnDef="puntaje">
              <th mat-header-cell *matHeaderCellDef>Puntaje</th>
              <td mat-cell *matCellDef="let r"><strong>{{ r.puntaje }}</strong></td>
            </ng-container>
            <ng-container matColumnDef="hora">
              <th mat-header-cell *matHeaderCellDef>Hora</th>
              <td mat-cell *matCellDef="let r">{{ r.horaFinalizacion ?? '—' }}</td>
            </ng-container>
            <tr mat-header-row *matHeaderRowDef="columns"></tr>
            <tr mat-row *matRowDef="let row; columns: columns"></tr>
          </table>
        </mat-card>
      }
    </div>
  `,
  styles: [
    `
      .medal { color: var(--o369-text-muted); vertical-align: middle; margin-right: 4px; }
      .medal-1 { color: #d4af37; }
      .medal-2 { color: #9ca3af; }
      .medal-3 { color: #b87333; }
    `,
  ],
})
export class RankingViewComponent implements OnInit {
  @Input() bloqueId!: string;

  private readonly api = inject(BloquesApi);
  readonly ranking = signal<RankingRow[]>([]);
  readonly columns = ['posicion', 'alumno', 'colegio', 'puntaje', 'hora'];

  ngOnInit(): void {
    this.api.ranking(Number(this.bloqueId)).subscribe((lista) => this.ranking.set(lista));
  }
}
