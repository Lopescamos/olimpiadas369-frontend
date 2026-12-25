import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { ClavesStore } from '../../../application/claves.store';
import { ClaveRespuestas, TOTAL_PREGUNTAS } from '../../../domain/model/clave-respuestas.entity';
import { TipoCorreccion } from '../../../domain/model/correccion-clave.entity';
import { Curso } from '../../../domain/model/curso.enum';
import { etiquetaExamen } from '../../../domain/model/examen';
import { Grado } from '../../../domain/model/grado.enum';
import { Nivel } from '../../../domain/model/nivel.enum';
import { Opcion } from '../../../domain/model/opcion.enum';
import { CorregirPreguntaDialogComponent } from '../../components/corregir-pregunta-dialog.component';
import { ExamenFieldsComponent } from '../../components/examen-fields.component';
import { OpcionesPreguntaComponent } from '../../components/opciones-pregunta.component';

const sinResponder = (): (Opcion | null)[] => Array(TOTAL_PREGUNTAS).fill(null);

@Component({
  selector: 'app-clave-respuestas-view',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatProgressBarModule,
    ExamenFieldsComponent,
    OpcionesPreguntaComponent,
  ],
  template: `
    <div class="o369-page o369-stack">
      <header class="o369-encabezado">
        <div>
          <h1 class="o369-title">Claves de respuestas</h1>
          <p class="o369-subtitle">Una clave vale para un curso y grado en todas las sedes. Inicial no lleva clave.</p>
        </div>
      </header>
      <form class="o369-card o369-filtros" [formGroup]="examen" (ngSubmit)="buscar()">
        <app-examen-fields [form]="examen" [niveles]="niveles" />
        <button mat-flat-button type="submit" [disabled]="examen.invalid">Buscar clave</button>
      </form>
      @if (store.cargando() || store.guardando()) {
        <mat-progress-bar mode="indeterminate" />
      }
      @if (store.error(); as error) {
        <p class="o369-error" role="alert">{{ error }}</p>
      }
      @if (store.resultado(); as r) {
        <section class="o369-card hoja-card">
          <div class="hoja-cabecera">
            <div>
              <h2 class="o369-seccion sin-margen">{{ etiqueta(r.examen) }}</h2>
              <p class="o369-subtitle">
                @if (r.clave) {
                  Usa el menú de cada pregunta para corregir la opción o dar el punto a todos.
                } @else {
                  Todavía no tiene clave. Marca las {{ total }} respuestas correctas.
                }
              </p>
            </div>
            @if (r.clave; as clave) {
              <span class="o369-tag ok">Versión {{ clave.version }}</span>
            } @else {
              <span class="o369-tag aviso o369-num">{{ marcadas() }} de {{ total }}</span>
            }
          </div>
          <div class="preguntas">
            @for (respuesta of r.clave?.respuestas ?? nuevas(); track $index) {
              <div class="pregunta" [class.invalidada]="invalidadas().has($index + 1)">
                <span class="numero o369-num">{{ $index + 1 }}</span>
                <app-opciones-pregunta
                  [numero]="$index + 1"
                  [valor]="respuesta"
                  [soloLectura]="r.clave !== null"
                  (valorChange)="marcar($index, $event)"
                />
                @if (r.clave; as clave) {
                  @let numero = $index + 1;
                  <button
                    mat-icon-button
                    [disabled]="store.guardando()"
                    [matMenuTriggerFor]="menu"
                    [attr.aria-label]="'Acciones de la pregunta ' + numero"
                  >
                    <mat-icon>more_vert</mat-icon>
                  </button>
                  <mat-menu #menu="matMenu">
                    <button mat-menu-item (click)="cambiar(clave, numero, Tipo.ErrorRegistro)">Corregir opción</button>
                    <button
                      mat-menu-item
                      [disabled]="invalidadas().has(numero)"
                      (click)="cambiar(clave, numero, Tipo.PreguntaMalPlanteada)"
                    >
                      {{ invalidadas().has(numero) ? 'Ya se dio el punto a todos' : 'Dar el punto a todos' }}
                    </button>
                  </mat-menu>
                }
              </div>
            }
          </div>
          @if (!r.clave) {
            <div class="hoja-pie">
              <span class="o369-muted o369-num">{{ marcadas() }} de {{ total }} marcadas</span>
              <span class="o369-spacer"></span>
              <button mat-flat-button [disabled]="marcadas() < total || store.guardando()" (click)="crear()">
                Crear clave
              </button>
            </div>
          }
        </section>
        @if (r.correcciones.length > 0) {
          <section class="o369-stack correcciones">
            <h2 class="o369-seccion">Correcciones aplicadas</h2>
            <ul class="o369-lista">
              @for (c of r.correcciones; track c.id) {
                <li class="o369-fila">
                  <span class="o369-fila-texto">
                    <span class="o369-fila-titulo">
                      Pregunta {{ c.numeroPregunta }}:
                      @if (c.tipo === Tipo.ErrorRegistro) {
                        cambió de {{ c.opcionAnterior }} a {{ c.opcionNueva }}
                      } @else {
                        mal planteada, +1 punto a todos
                      }
                    </span>
                    @if (c.motivo) {
                      <span class="o369-fila-detalle">{{ c.motivo }}</span>
                    }
                  </span>
                  <span class="o369-fila-cifra"><strong>{{ c.fichasRecalculadas }}</strong>fichas cambiaron</span>
                </li>
              }
            </ul>
          </section>
        }
      }
    </div>
  `,
  styles: `
    .hoja-card { padding: 0; }
    .hoja-cabecera { display: flex; align-items: flex-start; gap: 16px; padding: 20px 24px; border-bottom: 1px solid var(--o369-border); }
    .hoja-cabecera > div { flex: 1; min-width: 0; }
    .sin-margen { margin: 0; }
    /* Hoja de respuestas: 1-10 en la primera columna, 11-20 en la segunda. */
    .preguntas { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); grid-template-rows: repeat(10, auto); grid-auto-flow: column; column-gap: 0; padding: 8px 0; }
    .pregunta { display: flex; align-items: center; gap: 12px; min-height: 48px; padding: 4px 24px; }
    .pregunta:nth-child(n + 11) { border-left: 1px solid var(--o369-border-soft); }
    .pregunta:nth-child(even) { background: #fafbfc; }
    .pregunta.invalidada .numero { color: var(--o369-warning); }
    .numero { width: 24px; text-align: right; font-weight: 650; font-size: 14px; color: var(--o369-ink); }
    .pregunta button[mat-icon-button] { margin-left: auto; color: var(--o369-text-muted); }
    .hoja-pie { display: flex; align-items: center; gap: 16px; padding: 16px 24px; border-top: 1px solid var(--o369-border); background: var(--o369-surface-alt); border-radius: 0 0 var(--o369-radius) var(--o369-radius); }
    .correcciones { gap: 12px; }
    @media (max-width: 900px) {
      .preguntas { grid-template-columns: 1fr; grid-template-rows: none; grid-auto-flow: row; }
      .pregunta:nth-child(n + 11) { border-left: 0; }
    }
    @media (max-width: 600px) {
      .hoja-cabecera, .hoja-pie { padding: 16px; }
      .pregunta { padding: 4px 12px; gap: 8px; }
    }
  `,
})
export class ClaveRespuestasViewComponent {
  private readonly dialog = inject(MatDialog);
  readonly store = inject(ClavesStore);
  readonly niveles = [Nivel.Primaria, Nivel.Secundaria];
  readonly total = TOTAL_PREGUNTAS;
  readonly Tipo = TipoCorreccion;
  readonly etiqueta = etiquetaExamen;

  readonly examen = new FormGroup({
    curso: new FormControl(Curso.Matematica, { nonNullable: true }),
    nivel: new FormControl(Nivel.Primaria, { nonNullable: true }),
    grado: new FormControl<Grado | null>(null, Validators.required),
  });
  readonly nuevas = signal(sinResponder());
  readonly marcadas = computed(() => this.nuevas().filter((o) => o !== null).length);

  /** Repetir el Caso B en una pregunta volvería a sumar el punto, y el backend no lo impide. */
  readonly invalidadas = computed(
    () =>
      new Set(
        (this.store.resultado()?.correcciones ?? [])
          .filter((c) => c.tipo === TipoCorreccion.PreguntaMalPlanteada)
          .map((c) => c.numeroPregunta),
      ),
  );

  constructor() {
    this.store.limpiar();
  }

  buscar(): void {
    const { curso, nivel, grado } = this.examen.getRawValue();
    if (!grado) return;
    this.nuevas.set(sinResponder());
    this.store.buscar({ curso, nivel, grado });
  }

  marcar(indice: number, opcion: Opcion | null): void {
    this.nuevas.update((lista) => lista.map((o, i) => (i === indice ? opcion : o)));
  }

  /** Usa el examen buscado, no el del formulario, que pudo cambiar después. */
  crear(): void {
    const examen = this.store.resultado()?.examen;
    const respuestas = this.nuevas().filter((o) => o !== null);
    if (examen && respuestas.length === TOTAL_PREGUNTAS) this.store.crear(examen, respuestas);
  }

  cambiar(clave: ClaveRespuestas, numeroPregunta: number, tipo: TipoCorreccion): void {
    this.dialog
      .open(CorregirPreguntaDialogComponent, {
        data: { tipo, numeroPregunta, opcionActual: clave.respuestas[numeroPregunta - 1] },
      })
      .afterClosed()
      .subscribe((cambio) => {
        if (cambio) this.store.corregir(clave, cambio);
      });
  }
}
