import { Component, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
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
  imports: [
    MatButtonModule,
    MatFormFieldModule,
    MatProgressBarModule,
    MatSelectModule,
    MatTableModule,
    EmptyStateComponent,
  ],
  providers: [AvanceStore],
  template: `
    <div class="o369-page o369-stack">
      <div>
        <h1 class="o369-title">Avance de otras sedes</h1>
        <p class="o369-subtitle">Solo lectura. Tu sede activa no cambia.</p>
      </div>
      <mat-form-field appearance="outline">
        <mat-label>Sede</mat-label>
        <mat-select [value]="sedeId()" (valueChange)="observar($event)">
          @for (s of otras(); track s.id) {
            <mat-option [value]="s.id">{{ s.nombre }}</mat-option>
          }
        </mat-select>
      </mat-form-field>
      @if (sedes.cargando() || store.cargando()) {
        <mat-progress-bar mode="indeterminate" />
      }
      @if (store.error() ?? sedes.error(); as error) {
        <app-empty-state icon="cloud_off" title="No se pudo cargar" [message]="error">
          <button mat-button (click)="reintentar()">Reintentar</button>
        </app-empty-state>
      }
      @if (store.avance(); as avance) {
        @if (avance.length > 0) {
          <p class="o369-subtitle">Fichas confirmadas en la sede: <strong>{{ total() }}</strong></p>
          <div class="o369-card o369-tabla">
            <table mat-table [dataSource]="avance" class="full-width">
              <ng-container matColumnDef="bloque">
                <th mat-header-cell *matHeaderCellDef>Bloque</th>
                <td mat-cell *matCellDef="let a">{{ etiqueta(a.bloque) }}</td>
              </ng-container>
              <ng-container matColumnDef="estado">
                <th mat-header-cell *matHeaderCellDef>Estado</th>
                <td mat-cell *matCellDef="let a">{{ estado(a.bloque) }}</td>
              </ng-container>
              <ng-container matColumnDef="confirmadas">
                <th mat-header-cell *matHeaderCellDef>Confirmadas</th>
                <td mat-cell *matCellDef="let a">{{ a.confirmadas }}</td>
              </ng-container>
              <tr mat-header-row *matHeaderRowDef="columnas"></tr>
              <tr mat-row *matRowDef="let fila; columns: columnas"></tr>
            </table>
          </div>
        } @else {
          <app-empty-state icon="view_module" title="Esa sede no tiene bloques" />
        }
      }
    </div>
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
