import { Component, computed, effect, inject, untracked } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { SesionStore } from '../../../../iam/application/sesion.store';
import { AvanceStore } from '../../../application/avance.store';
import { BloquesStore } from '../../../application/bloques.store';
import { SedesStore } from '../../../application/sedes.store';
import { ESTADO_BLOQUE_LABEL } from '../../../domain/model/bloque.entity';
import { CURSO_LABEL } from '../../../domain/model/curso.enum';
import { etiquetaGrado } from '../../../domain/model/examen';

/** Trabajo propio. El avance de los demás bloques de la sede solo lo ve un administrador. */
@Component({
  selector: 'app-dashboard-view',
  imports: [RouterLink, MatButtonModule, MatProgressBarModule],
  providers: [AvanceStore],
  template: `
    <div class="o369-page o369-stack">
      <h1 class="o369-title">Hola, {{ sesion.nombreVisible() }}</h1>
      @if (sedes.cargando() || bloques.cargando() || avance.cargando()) {
        <mat-progress-bar mode="indeterminate" />
      }
      @if (sedes.error() ?? bloques.error() ?? avance.error(); as error) {
        <p class="o369-error" role="alert">{{ error }}</p>
      }
      @if (sedes.activa(); as sede) {
        <p class="o369-subtitle">Sede activa: <strong>{{ sede.nombre }}</strong></p>
        @if (sesion.esAdmin()) {
          <div class="o369-grid">
            @for (r of resumen(); track r.titulo) {
              <div class="o369-card">
                <div class="o369-muted">{{ r.titulo }}</div>
                <div class="valor">{{ r.total }}</div>
              </div>
            }
          </div>
        }
        <h2 class="o369-title seccion">Mis bloques</h2>
        @if (mios().length > 0) {
          <div class="o369-grid">
            @for (b of mios(); track b.id) {
              <a class="o369-card bloque" [routerLink]="['/app/bloques', b.id, 'revision']">
                <span class="o369-row">
                  <strong>{{ CURSO_LABEL[b.curso] }}</strong>
                  <span class="o369-spacer"></span>
                  <span class="o369-tag" [class.ok]="b.completado" [class.aviso]="b.estado === 'TOMADO'">{{ ESTADO[b.estado] }}</span>
                </span>
                <span class="o369-muted">{{ grado(b) }}</span>
                @if (confirmadas().get(b.id); as total) {
                  <span class="o369-muted">Fichas confirmadas: {{ total }}</span>
                }
              </a>
            }
          </div>
        } @else if (!bloques.cargando()) {
          <p class="o369-muted">
            No tienes bloques asignados en esta sede. <a routerLink="/app/bloques">Ver los bloques</a>
          </p>
        }
      } @else if (!sedes.cargando() && !sedes.error()) {
        <p class="o369-subtitle">Elige una sede para empezar.</p>
        <div><a mat-flat-button routerLink="/app/sedes">Ir a Sedes</a></div>
      }
    </div>
  `,
  styles: `
    .valor { font-size: 32px; font-weight: 600; margin-top: 4px; }
    .seccion { font-size: 16px; margin: 8px 0 0; }
    .bloque { display: flex; flex-direction: column; gap: 4px; color: inherit; text-decoration: none; }
    .bloque > .o369-row { width: 100%; }
    .bloque:hover { border-color: var(--o369-primary); }
  `,
})
export class DashboardViewComponent {
  readonly sesion = inject(SesionStore);
  readonly sedes = inject(SedesStore);
  readonly bloques = inject(BloquesStore);
  readonly avance = inject(AvanceStore);
  readonly CURSO_LABEL = CURSO_LABEL;
  readonly ESTADO = ESTADO_BLOQUE_LABEL;
  readonly grado = etiquetaGrado;

  readonly resumen = computed(() => [
    { titulo: 'Bloques libres', total: this.bloques.libres().length },
    { titulo: 'Bloques en curso', total: this.bloques.tomados().length },
    { titulo: 'Bloques completados', total: this.bloques.completados().length },
  ]);
  /** Primero los pendientes. */
  readonly mios = computed(() =>
    this.bloques
      .bloques()
      .filter((b) => b.tutorAsignadoId === this.sesion.usuarioId())
      .sort((a, b) => Number(a.completado) - Number(b.completado)),
  );
  readonly confirmadas = computed(
    () => new Map((this.avance.avance() ?? []).map((a) => [a.bloque.id, `${a.confirmadas}`])),
  );

  constructor() {
    this.sedes.cargar();
    this.bloques.cargar();
    effect(() => {
      const mios = this.mios();
      untracked(() => this.avance.cargarBloques(mios));
    });
  }
}
