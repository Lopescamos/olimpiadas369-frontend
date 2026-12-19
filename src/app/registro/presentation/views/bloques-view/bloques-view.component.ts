import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatChipsModule } from '@angular/material/chips';
import { BloquesApi } from '../../../infrastructure/bloques-api/bloques-api';
import { Bloque } from '../../../domain/model/bloque.entity';
import { ClaveRespuestasApi } from '../../../infrastructure/clave-respuestas-api/clave-respuestas-api';
import { CurrentSedeService } from '../../../../shared/presentation/services/current-sede.service';
import { CurrentUserService } from '../../../../iam/presentation/current-user.service';
import { NotificationService } from '../../../../shared/presentation/services/notification.service';
import { Curso, CURSO_LABEL } from '../../../domain/model/curso.enum';
import { Nivel, NIVEL_LABEL } from '../../../domain/model/nivel.enum';
import { GRADOS_POR_NIVEL } from '../../../domain/model/grado.enum';
import { EmptyStateComponent } from '../../../../shared/presentation/components/empty-state/empty-state.component';
import { Component as NgComponent } from '@angular/core';

@NgComponent({
  selector: 'app-crear-bloque-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatSelectModule,
    MatButtonModule,
    MatInputModule,
  ],
  template: `
    <h2 mat-dialog-title>Nuevo bloque</h2>
    <mat-dialog-content>
      <form [formGroup]="form" class="o369-stack">
        <mat-form-field appearance="outline">
          <mat-label>Curso</mat-label>
          <mat-select formControlName="curso">
            @for (c of cursos; track c) {
              <mat-option [value]="c">{{ cursoLabel(c) }}</mat-option>
            }
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Nivel</mat-label>
          <mat-select formControlName="nivel" (selectionChange)="form.patchValue({ grado: '' })">
            @for (n of niveles; track n) {
              <mat-option [value]="n">{{ nivelLabel(n) }}</mat-option>
            }
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Grado</mat-label>
          <mat-select formControlName="grado">
            @for (g of gradosDisponibles; track g.value) {
              <mat-option [value]="g.value">{{ g.label }}</mat-option>
            }
          </mat-select>
        </mat-form-field>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="ref.close()">Cancelar</button>
      <button mat-flat-button color="primary" [disabled]="form.invalid" (click)="ref.close(form.value)">
        Crear
      </button>
    </mat-dialog-actions>
  `,
})
export class CrearBloqueDialog {
  readonly ref = inject(MatDialogRef<CrearBloqueDialog>);
  private readonly fb = inject(FormBuilder);
  readonly cursos = [Curso.Matematica, Curso.Comunicacion];
  readonly niveles = [Nivel.Inicial, Nivel.Primaria, Nivel.Secundaria];
  readonly form = this.fb.nonNullable.group({
    curso: [Curso.Matematica, Validators.required],
    nivel: [Nivel.Primaria, Validators.required],
    grado: ['', Validators.required],
  });

  get gradosDisponibles() {
    const nivel = this.form.controls.nivel.value;
    return GRADOS_POR_NIVEL[nivel] ?? [];
  }
  cursoLabel(c: Curso) { return CURSO_LABEL[c]; }
  nivelLabel(n: Nivel) { return NIVEL_LABEL[n]; }
}

@Component({
  selector: 'app-bloques-view',
  standalone: true,
  imports: [
    RouterLink,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    EmptyStateComponent,
  ],
  template: `
    <div class="o369-page o369-stack">
      <div class="o369-row">
        <h1 class="o369-title">Bloques</h1>
        <span style="flex:1"></span>
        <button mat-flat-button color="primary" (click)="nuevoBloque()">
          <mat-icon>add</mat-icon> Nuevo bloque
        </button>
      </div>

      @if (!currentSedeSvc.sedeId()) {
        <app-empty-state icon="location_on" title="Sin sede activa" message="Entra a Sedes y selecciona una para ver sus bloques." />
      } @else if (bloques().length === 0) {
        <app-empty-state icon="view_module" title="Sin bloques en esta sede" message="Crea el primer bloque (curso + nivel + grado)." />
      } @else {
        <div class="grid">
          @for (b of bloques(); track b.id) {
            <mat-card class="bloque-card">
              <div class="head">
                <strong>{{ labelCurso(b) }}</strong>
                <mat-chip [color]="b.completado ? 'primary' : undefined" [disabled]="!b.completado">
                  {{ b.completado ? 'Completado' : 'En curso' }}
                </mat-chip>
              </div>
              <div class="sub o369-muted">{{ labelNivel(b) }} · {{ b.grado }}</div>
              <div class="progress">
                {{ b.registrosConfirmados }}/{{ b.totalRegistros }} fichas confirmadas
              </div>
              <div class="progress-bar"><span [style.width.%]="b.avance * 100"></span></div>
              @if (!b.claveCargada) {
                <div class="warn">Falta clave de respuestas. Cárgala antes de capturar fichas.</div>
              }
              <div class="o369-row" style="margin-top:12px">
                <button mat-button [routerLink]="['/app/bloques', b.id, 'revision']">Revisar fichas</button>
                <button mat-button [routerLink]="['/app/bloques', b.id, 'ranking']">Ranking</button>
                @if (!b.completado) {
                  <button mat-button color="primary" (click)="completar(b)">Marcar completado</button>
                }
              </div>
            </mat-card>
          }
        </div>
      }
    </div>
  `,
  styles: [
    `
      .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 16px; }
      .bloque-card { padding: 16px; }
      .head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px; }
      .sub { font-size: 13px; margin-bottom: 12px; }
      .progress { font-size: 13px; color: var(--o369-text-muted); margin-bottom: 6px; }
      .progress-bar { height: 6px; background: var(--o369-surface-alt); border-radius: 3px; overflow: hidden; }
      .progress-bar span { display: block; height: 100%; background: var(--o369-primary); }
      .warn { font-size: 12px; color: var(--o369-warning); margin-top: 8px; }
    `,
  ],
})
export class BloquesViewComponent {
  private readonly api = inject(BloquesApi);
  private readonly dialog = inject(MatDialog);
  private readonly notifier = inject(NotificationService);
  readonly currentSedeSvc = inject(CurrentSedeService);
  readonly currentUser = inject(CurrentUserService);

  readonly bloques = signal<Bloque[]>([]);

  constructor() {
    this.recargar();
  }

  recargar(): void {
    const sedeId = this.currentSedeSvc.sedeId();
    if (!sedeId) return;
    this.api.listBySede(sedeId).subscribe((lista) => this.bloques.set(lista));
  }

  nuevoBloque(): void {
    const sedeId = this.currentSedeSvc.sedeId();
    if (!sedeId) {
      this.notifier.error('Selecciona primero una sede.');
      return;
    }
    this.dialog.open(CrearBloqueDialog).afterClosed().subscribe((value) => {
      if (!value) return;
      this.api.create({ sedeId, ...value }).subscribe(() => {
        this.notifier.success('Bloque creado');
        this.recargar();
      });
    });
  }

  completar(b: Bloque): void {
    this.api.marcarCompletado(b.id).subscribe(() => {
      this.notifier.success('Bloque marcado como completado');
      this.recargar();
    });
  }

  labelCurso(b: Bloque): string { return CURSO_LABEL[b.curso] ?? b.curso; }
  labelNivel(b: Bloque): string { return NIVEL_LABEL[b.nivel] ?? b.nivel; }
}
