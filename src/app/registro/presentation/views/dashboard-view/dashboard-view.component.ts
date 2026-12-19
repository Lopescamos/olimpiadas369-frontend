import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { SesionStore } from '../../../../iam/application/sesion.store';
import { BloquesStore } from '../../../application/bloques.store';
import { SedesStore } from '../../../application/sedes.store';
import { CURSO_LABEL } from '../../../domain/model/curso.enum';
import { etiquetaGrado } from '../../../domain/model/examen';

@Component({
  selector: 'app-dashboard-view',
  imports: [RouterLink, MatButtonModule],
  template: `
    <div class="o369-page o369-stack">
      <h1 class="o369-title">Hola, {{ sesion.nombreVisible() }}</h1>
      @if (bloques.error() ?? sedes.error(); as error) {
        <p class="o369-error">{{ error }}</p>
      }
      @if (sedes.activa(); as sede) {
        <p class="o369-subtitle">Sede activa: <strong>{{ sede.nombre }}</strong></p>
        <div class="o369-grid">
          @for (r of resumen(); track r.titulo) {
            <div class="o369-card">
              <div class="o369-muted">{{ r.titulo }}</div>
              <div class="valor">{{ r.total }}</div>
            </div>
          }
        </div>
        <h2 class="o369-title seccion">Mis bloques pendientes</h2>
        @if (mios().length > 0) {
          <div class="o369-grid">
            @for (b of mios(); track b.id) {
              <a class="o369-card bloque" [routerLink]="['/app/bloques', b.id, 'revision']">
                <strong>{{ CURSO_LABEL[b.curso] }}</strong>
                <span class="o369-muted">{{ grado(b) }}</span>
              </a>
            }
          </div>
        } @else if (!bloques.cargando()) {
          <p class="o369-muted">
            No tienes bloques asignados pendientes. <a routerLink="/app/bloques">Ver todos los bloques</a>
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
    .bloque:hover { border-color: var(--o369-primary); }
  `,
})
export class DashboardViewComponent {
  readonly sesion = inject(SesionStore);
  readonly sedes = inject(SedesStore);
  readonly bloques = inject(BloquesStore);
  readonly CURSO_LABEL = CURSO_LABEL;
  readonly grado = etiquetaGrado;

  readonly resumen = computed(() => [
    { titulo: 'Bloques libres', total: this.bloques.libres().length },
    { titulo: 'Bloques en curso', total: this.bloques.tomados().length },
    { titulo: 'Bloques completados', total: this.bloques.completados().length },
  ]);
  readonly mios = computed(() =>
    this.bloques
      .bloques()
      .filter((b) => !b.completado && b.tutorAsignadoId === this.sesion.usuarioId()),
  );

  constructor() {
    this.sedes.cargar();
    this.bloques.cargar();
  }
}
