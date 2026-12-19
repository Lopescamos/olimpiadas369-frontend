import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { BloquesStore } from '../../../../registro/application/bloques.store';
import { SedesStore } from '../../../../registro/application/sedes.store';
import { etiquetaExamen } from '../../../../registro/domain/model/examen';
import { EmptyStateComponent } from '../../../../shared/presentation/components/empty-state/empty-state.component';
import { ExportacionStore } from '../../../application/exportacion.store';

@Component({
  selector: 'app-exportacion-view',
  imports: [
    RouterLink,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatProgressBarModule,
    MatSelectModule,
    EmptyStateComponent,
  ],
  template: `
    <div class="o369-page o369-stack">
      <div>
        <h1 class="o369-title">Exportar a Excel</h1>
        <p class="o369-subtitle">Incluye todas las fichas confirmadas del bloque, ordenadas por puntaje.</p>
      </div>
      @if (bloques.cargando() || sedes.cargando() || store.exportando()) {
        <mat-progress-bar mode="indeterminate" />
      }
      @if (bloques.error() ?? sedes.error(); as error) {
        <p class="o369-error" role="alert">{{ error }}</p>
      }
      @if (sedes.activa(); as sede) {
        <section class="o369-card o369-row">
          <mat-form-field appearance="outline" class="selector">
            <mat-label>Bloque de {{ sede.nombre }}</mat-label>
            <mat-select [value]="bloqueId()" (valueChange)="bloqueId.set($event)">
              @for (b of bloques.bloques(); track b.id) {
                <mat-option [value]="b.id">{{ etiqueta(b) }}{{ b.completado ? '' : ' (sin completar)' }}</mat-option>
              }
            </mat-select>
          </mat-form-field>
          <button mat-flat-button [disabled]="!bloque() || store.exportando()" (click)="exportar()">
            <mat-icon>file_download</mat-icon> Exportar
          </button>
        </section>
      } @else if (!sedes.cargando() && !sedes.error()) {
        <app-empty-state icon="location_on" title="Sin sede activa" message="Elige una sede para exportar sus bloques.">
          <a mat-button routerLink="/app/sedes">Ir a Sedes</a>
        </app-empty-state>
      }
    </div>
  `,
  styles: `
    .selector { flex: 1 1 280px; }
  `,
})
export class ExportacionViewComponent {
  readonly store = inject(ExportacionStore);
  readonly bloques = inject(BloquesStore);
  readonly sedes = inject(SedesStore);
  readonly etiqueta = etiquetaExamen;
  readonly bloqueId = signal<number | null>(null);
  readonly bloque = computed(() => this.bloques.bloques().find((b) => b.id === this.bloqueId()));

  constructor() {
    this.sedes.cargar();
    this.bloques.cargar();
  }

  exportar(): void {
    const bloque = this.bloque();
    if (bloque) this.store.exportarBloque(bloque);
  }
}
