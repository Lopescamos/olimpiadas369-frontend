import { ChangeDetectionStrategy, Component, computed, effect, inject, untracked } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { SesionStore } from '../../../../iam/application/sesion.store';
import { EmptyStateComponent } from '../../../../shared/presentation/components/empty-state/empty-state.component';
import { AvanceStore } from '../../../application/avance.store';
import { BloquesStore } from '../../../application/bloques.store';
import { SedesStore } from '../../../application/sedes.store';
import { ESTADO_BLOQUE_LABEL } from '../../../domain/model/bloque.entity';
import { CURSO_LABEL } from '../../../domain/model/curso.enum';
import { etiquetaGrado } from '../../../domain/model/examen';

/** Trabajo propio. El avance de los demás bloques de la sede solo lo ve un administrador. */
@Component({
  selector: 'app-dashboard-view',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, MatButtonModule, MatIconModule, MatProgressBarModule, EmptyStateComponent],
  providers: [AvanceStore],
  template: `
    <div class="o369-page o369-stack">
      <header class="o369-encabezado">
        <div>
          <h1 class="o369-title">Hola, {{ sesion.nombreVisible() }}</h1>
          <p class="o369-subtitle">Tus bloques y lo que llevas confirmado en la sede activa.</p>
        </div>
      </header>
      @if (sedes.cargando() || bloques.cargando() || avance.cargando()) {
        <mat-progress-bar mode="indeterminate" />
      }
      @if (sedes.error() ?? bloques.error() ?? avance.error(); as error) {
        <p class="o369-error" role="alert">{{ error }}</p>
      }
      @if (sedes.activa()) {
        @if (sesion.esAdmin()) {
          <section aria-labelledby="resumen-titulo">
            <h2 id="resumen-titulo" class="o369-seccion primera">Bloques de la sede</h2>
            <dl class="resumen">
              @for (r of resumen(); track r.titulo) {
                <div class="resumen-item">
                  <dt><span class="burbuja" [class.aviso]="r.tono === 'aviso'" [class.ok]="r.tono === 'ok'" aria-hidden="true"></span>{{ r.titulo }}</dt>
                  <dd class="o369-num">{{ r.total }}</dd>
                </div>
              }
            </dl>
          </section>
        }
        <section aria-labelledby="mios-titulo" class="o369-stack seccion-mios">
          <h2 id="mios-titulo" class="o369-seccion" [class.primera]="!sesion.esAdmin()">Mis bloques</h2>
          @if (mios().length > 0) {
            <ul class="o369-lista">
              @for (b of mios(); track b.id) {
                <li>
                  <a class="o369-fila" [routerLink]="['/app/bloques', b.id, 'revision']">
                    <span class="o369-fila-texto">
                      <span class="o369-fila-titulo">{{ CURSO_LABEL[b.curso] }}</span>
                      <span class="o369-fila-detalle">{{ grado(b) }}</span>
                    </span>
                    @if (confirmadas().get(b.id); as total) {
                      <span class="o369-fila-cifra"><strong>{{ total }}</strong>confirmadas</span>
                    }
                    <span class="o369-tag" [class.ok]="b.completado" [class.aviso]="b.estado === 'TOMADO'">{{ ESTADO[b.estado] }}</span>
                    <mat-icon class="o369-chevron" aria-hidden="true">chevron_right</mat-icon>
                  </a>
                </li>
              }
            </ul>
          } @else if (!bloques.cargando()) {
            <app-empty-state icon="view_agenda" title="No tienes bloques asignados" message="Cuando un administrador te asigne un bloque de esta sede, aparecerá aquí.">
              <a mat-stroked-button routerLink="/app/bloques">Ver los bloques de la sede</a>
            </app-empty-state>
          }
        </section>
      } @else if (!sedes.cargando() && !sedes.error()) {
        <app-empty-state icon="location_on" title="Elige una sede para empezar" message="Todo lo que ves y haces queda dentro de la sede activa.">
          <a mat-flat-button routerLink="/app/sedes">Ir a Sedes</a>
        </app-empty-state>
      }
    </div>
  `,
  styles: `
    .primera { margin-top: 0; }
    .seccion-mios { gap: 12px; }
    /* Línea de estado: etiqueta y cantidad en una sola fila por estado, sin cifras de vitrina. */
    .resumen { display: flex; flex-wrap: wrap; margin: 12px 0 0; background: var(--o369-surface); border: 1px solid var(--o369-border); border-radius: var(--o369-radius); }
    .resumen-item { flex: 1 1 0; min-width: 0; display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 20px; border-left: 1px solid var(--o369-border-soft); }
    .resumen-item:first-child { border-left: 0; }
    .resumen dt { display: flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 500; color: var(--o369-text-muted); white-space: nowrap; }
    .resumen dd { margin: 0; font-size: 17px; font-weight: 650; color: var(--o369-ink); }
    .burbuja { flex: none; width: 10px; height: 10px; border-radius: 50%; border: 1.5px solid #8e98a8; box-sizing: border-box; }
    .burbuja.aviso { border-color: var(--o369-warning); background: linear-gradient(90deg, var(--o369-warning) 50%, transparent 50%); }
    .burbuja.ok { border-color: var(--o369-success); background: var(--o369-success); }
    @media (max-width: 600px) {
      .resumen { flex-direction: column; }
      .resumen-item { padding: 10px 16px; border-left: 0; border-top: 1px solid var(--o369-border-soft); }
      .resumen-item:first-child { border-top: 0; }
    }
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
    { titulo: 'Libres', total: this.bloques.libres().length, tono: '' },
    { titulo: 'En curso', total: this.bloques.tomados().length, tono: 'aviso' },
    { titulo: 'Completados', total: this.bloques.completados().length, tono: 'ok' },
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
