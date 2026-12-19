import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { ClaveRespuestasApi } from '../../../infrastructure/clave-respuestas-api/clave-respuestas-api';
import { Curso, CURSO_LABEL } from '../../../domain/model/curso.enum';
import { Nivel, NIVEL_LABEL } from '../../../domain/model/nivel.enum';
import { GRADOS_POR_NIVEL } from '../../../domain/model/grado.enum';
import { Opcion, OPCIONES } from '../../../domain/model/opcion.enum';
import { NotificationService } from '../../../../shared/presentation/services/notification.service';
import { ClaveRespuestas } from '../../../domain/model/clave-respuestas.entity';

@Component({
  selector: 'app-clave-respuestas-view',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatSelectModule,
  ],
  template: `
    <div class="o369-page o369-stack">
      <h1 class="o369-title">Clave de respuestas</h1>
      <p class="o369-subtitle">
        La clave se carga una vez por curso + nivel + grado y se reutiliza en todas las sedes.
        Debe existir antes de capturar fichas del bloque.
      </p>

      <mat-card class="o369-stack" style="padding:20px">
        <form [formGroup]="scopeForm" class="o369-row">
          <mat-form-field appearance="outline">
            <mat-label>Curso</mat-label>
            <mat-select formControlName="curso">
              @for (c of cursos; track c) { <mat-option [value]="c">{{ cursoLabel(c) }}</mat-option> }
            </mat-select>
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Nivel</mat-label>
            <mat-select formControlName="nivel" (selectionChange)="scopeForm.patchValue({ grado: '' })">
              @for (n of niveles; track n) { <mat-option [value]="n">{{ nivelLabel(n) }}</mat-option> }
            </mat-select>
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Grado</mat-label>
            <mat-select formControlName="grado">
              @for (g of gradosDisponibles; track g.value) { <mat-option [value]="g.value">{{ g.label }}</mat-option> }
            </mat-select>
          </mat-form-field>
          <span style="flex:1"></span>
          <button mat-flat-button color="primary" (click)="cargarClave()" [disabled]="scopeForm.invalid">
            Buscar clave
          </button>
        </form>
      </mat-card>

      @if (scopeForm.valid && mostrarPreguntas()) {
        <mat-card style="padding:20px">
          <h3 style="margin-top:0">
            {{ claveActual() ? 'Editar clave' : 'Nueva clave' }} —
            {{ cursoLabel(scopeForm.controls.curso.value) }},
            {{ nivelLabel(scopeForm.controls.nivel.value) }}, {{ scopeForm.controls.grado.value }}
          </h3>

          <div class="preguntas">
            @for (i of pregIndices; track i) {
              <div class="preg-row">
                <span class="num">P{{ i }}</span>
                <div class="opciones">
                  @for (op of opciones; track op) {
                    <button
                      type="button"
                      class="opcion"
                      [class.selected]="claveLocal[i - 1] === op"
                      (click)="marcar(i - 1, op)"
                    >
                      {{ op }}
                    </button>
                  }
                </div>
              </div>
            }
          </div>

          <div class="o369-row" style="margin-top:16px">
            <span style="flex:1"></span>
            <button mat-flat-button color="primary" [disabled]="!claveCompleta" (click)="guardar()">
              {{ claveActual() ? 'Guardar cambios' : 'Crear clave' }}
            </button>
          </div>
        </mat-card>
      }
    </div>
  `,
  styles: [
    `
      .preguntas { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 12px; }
      .preg-row { display: flex; align-items: center; gap: 12px; }
      .num { width: 36px; font-weight: 600; color: var(--o369-text-muted); font-size: 13px; }
      .opciones { display: flex; gap: 6px; }
      .opcion { width: 32px; height: 32px; border-radius: 50%; border: 1px solid var(--o369-border); background: #fff; cursor: pointer; font-weight: 500; }
      .opcion.selected { background: var(--o369-primary); color: #fff; border-color: var(--o369-primary); }
    `,
  ],
})
export class ClaveRespuestasViewComponent {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(ClaveRespuestasApi);
  private readonly notifier = inject(NotificationService);

  readonly cursos = [Curso.Matematica, Curso.Comunicacion];
  readonly niveles = [Nivel.Primaria, Nivel.Secundaria]; // Inicial no tiene clave A-E
  readonly opciones = OPCIONES;
  readonly pregIndices = Array.from({ length: 20 }, (_, i) => i + 1);

  readonly scopeForm = this.fb.nonNullable.group({
    curso: [Curso.Matematica, Validators.required],
    nivel: [Nivel.Primaria, Validators.required],
    grado: ['', Validators.required],
  });

  readonly claveActual = signal<ClaveRespuestas | null>(null);
  readonly mostrarPreguntas = signal(false);
  claveLocal: (Opcion | null)[] = Array(20).fill(null);

  get gradosDisponibles() {
    return GRADOS_POR_NIVEL[this.scopeForm.controls.nivel.value] ?? [];
  }

  get claveCompleta(): boolean {
    return this.claveLocal.every((o) => o !== null);
  }

  cargarClave(): void {
    const { curso, nivel, grado } = this.scopeForm.getRawValue();
    this.api.getByScope(curso, nivel, grado).subscribe((c) => {
      this.claveActual.set(c);
      this.claveLocal = Array(20).fill(null);
      if (c) {
        c.respuestas.forEach((r) => (this.claveLocal[r.numero - 1] = r.correcta));
      }
      this.mostrarPreguntas.set(true);
    });
  }

  marcar(i: number, op: Opcion): void {
    this.claveLocal[i] = this.claveLocal[i] === op ? null : op;
  }

  guardar(): void {
    const { curso, nivel, grado } = this.scopeForm.getRawValue();
    const respuestas = this.claveLocal.map((op, i) => ({ numero: i + 1, correcta: op! }));
    this.api.create({ curso, nivel, grado, respuestas }).subscribe(() => {
      this.notifier.success('Clave guardada. Si existían fichas confirmadas, se recalcularon sus puntajes.');
      this.cargarClave();
    });
  }

  cursoLabel(c: Curso) { return CURSO_LABEL[c]; }
  nivelLabel(n: Nivel) { return NIVEL_LABEL[n]; }
}
