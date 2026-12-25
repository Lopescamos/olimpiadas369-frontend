import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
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
  changeDetection: ChangeDetectionStrategy.OnPush,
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
      <header class="o369-encabezado">
        <div>
          <h1 class="o369-title">Exportar a Excel</h1>
          <p class="o369-subtitle">Incluye todas las fichas confirmadas del bloque, ordenadas por puntaje.</p>
        </div>
      </header>
      @if (bloques.cargando() || sedes.cargando() || store.exportando()) {
        <mat-progress-bar mode="indeterminate" />
      }
      @if (bloques.error() ?? sedes.error(); as error) {
        <p class="o369-error" role="alert">{{ error }}</p>
      }
      @if (sedes.activa(); as sede) {
        <section class="o369-card exportar" aria-labelledby="exportar-titulo">
          <div>
            <h2 id="exportar-titulo" class="o369-seccion sin-margen">Un bloque de {{ sede.nombre }}</h2>
            <p class="o369-subtitle">El archivo se descarga en este equipo. Puedes exportar de nuevo cuando quieras.</p>
          </div>
          <div class="exportar-form">
            <mat-form-field appearance="outline" class="selector" subscriptSizing="dynamic">
              <mat-label>Bloque</mat-label>
              <mat-select [value]="bloqueId()" (valueChange)="bloqueId.set($event)">
                @for (b of bloques.bloques(); track b.id) {
                  <mat-option [value]="b.id">{{ etiqueta(b) }}{{ b.completado ? '' : ' (sin completar)' }}</mat-option>
                }
              </mat-select>
            </mat-form-field>
            <button mat-flat-button [disabled]="!bloque() || store.exportando()" (click)="exportar()">
              <mat-icon>download</mat-icon> Exportar
            </button>
          </div>
          @if (bloque(); as b) {
            @if (!b.completado) {
              <p class="o369-nota aviso">
                <mat-icon aria-hidden="true">schedule</mat-icon>
                <span>Este bloque no está completado: el Excel puede cambiar si se confirman más fichas.</span>
              </p>
            }
          }
        </section>
      } @else if (!sedes.cargando() && !sedes.error()) {
        <app-empty-state icon="location_on" title="Sin sede activa" message="Elige una sede para exportar sus bloques.">
          <a mat-flat-button routerLink="/app/sedes">Ir a Sedes</a>
        </app-empty-state>
      }
    </div>
  `,
  styles: `
    .exportar { display: flex; flex-direction: column; gap: 20px; max-width: 760px; }
    .sin-margen { margin: 0; }
    .exportar-form { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; }
    .selector { flex: 1 1 280px; }
    @media (max-width: 600px) { .exportar-form > button { flex: 1 1 100%; } }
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
