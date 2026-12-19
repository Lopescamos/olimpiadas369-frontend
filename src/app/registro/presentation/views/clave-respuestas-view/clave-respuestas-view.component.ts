import { Component, computed, inject, signal } from '@angular/core';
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
      <div>
        <h1 class="o369-title">Claves de respuestas</h1>
        <p class="o369-subtitle">Una clave vale para un curso y grado en todas las sedes. Inicial no lleva clave.</p>
      </div>
      <form class="o369-card o369-row" [formGroup]="examen" (ngSubmit)="buscar()">
        <app-examen-fields [form]="examen" [niveles]="niveles" />
        <button mat-flat-button type="submit" [disabled]="examen.invalid">Buscar clave</button>
      </form>
      @if (store.cargando() || store.guardando()) {
        <mat-progress-bar mode="indeterminate" />
      }
      @if (store.error(); as error) {
        <p class="o369-error">{{ error }}</p>
      }
      @if (store.resultado(); as r) {
        <section class="o369-card o369-stack">
          <div>
            <h2 class="o369-title">{{ etiqueta(r.examen) }}</h2>
            <p class="o369-subtitle">
              @if (r.clave; as clave) {
                Versión {{ clave.version }}. Usa el menú de cada pregunta para corregirla o dar el punto a todos.
              } @else {
                Todavía no tiene clave. Marca las {{ total }} respuestas correctas.
              }
            </p>
          </div>
          <div class="preguntas">
            @for (respuesta of r.clave?.respuestas ?? nuevas(); track $index) {
              <div class="pregunta">
                <span class="o369-muted numero">{{ $index + 1 }}</span>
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
            <div class="o369-row">
              <span class="o369-muted">{{ marcadas() }} de {{ total }} marcadas</span>
              <span class="o369-spacer"></span>
              <button mat-flat-button [disabled]="marcadas() < total || store.guardando()" (click)="crear()">
                Crear clave
              </button>
            </div>
          }
        </section>
        @if (r.correcciones.length > 0) {
          <section class="o369-card">
            <h2 class="o369-title">Correcciones</h2>
            <ul class="historial">
              @for (c of r.correcciones; track c.id) {
                <li>
                  <strong>Pregunta {{ c.numeroPregunta }}</strong>:
                  @if (c.tipo === Tipo.ErrorRegistro) {
                    cambió de {{ c.opcionAnterior }} a {{ c.opcionNueva }}.
                  } @else {
                    mal planteada, +1 punto a todos.
                  }
                  <span class="o369-muted">Fichas que cambiaron: {{ c.fichasRecalculadas }}. {{ c.motivo }}</span>
                </li>
              }
            </ul>
          </section>
        }
      }
    </div>
  `,
  styles: `
    .preguntas { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(340px, 100%), 1fr)); gap: 8px 24px; }
    .pregunta { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .numero { width: 24px; text-align: right; font-weight: 600; }
    .historial { margin: 0; padding-left: 20px; display: grid; gap: 8px; }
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
