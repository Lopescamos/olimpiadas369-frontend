import { Component, inject, signal } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormsModule } from '@angular/forms';
import { ExportacionApi } from '../../../infrastructure/exportacion-api/exportacion-api';
import { BloquesApi } from '../../../../registro/infrastructure/bloques-api/bloques-api';
import { Bloque } from '../../../../registro/domain/model/bloque.entity';
import { CurrentSedeService } from '../../../../shared/presentation/services/current-sede.service';
import { CurrentUserService } from '../../../../iam/presentation/current-user.service';
import { NotificationService } from '../../../../shared/presentation/services/notification.service';
import { CURSO_LABEL } from '../../../../registro/domain/model/curso.enum';
import { NIVEL_LABEL } from '../../../../registro/domain/model/nivel.enum';

@Component({
  selector: 'app-exportacion-view',
  standalone: true,
  imports: [
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatFormFieldModule,
  ],
  template: `
    <div class="o369-page o369-stack">
      <h1 class="o369-title">Exportación a Excel</h1>
      <p class="o369-subtitle">
        El Excel se genera con la plantilla oficial (freeze panes en A7, banner en filas 1-4,
        columnas con hora de finalización). Nunca mezcla datos entre sedes.
      </p>

      <mat-card style="padding:20px" class="o369-stack">
        <h3 style="margin:0">Por bloque</h3>
        <mat-form-field appearance="outline">
          <mat-label>Bloque</mat-label>
          <mat-select [(ngModel)]="bloqueIdSeleccionado">
            @for (b of bloques(); track b.id) {
              <mat-option [value]="b.id">
                {{ labelCurso(b) }} · {{ labelNivel(b) }} · {{ b.grado }}
              </mat-option>
            }
          </mat-select>
        </mat-form-field>
        <div class="o369-row">
          <span style="flex:1"></span>
          <button mat-flat-button color="primary" [disabled]="!bloqueIdSeleccionado" (click)="exportarBloque()">
            <mat-icon>file_download</mat-icon>
            Exportar bloque
          </button>
        </div>
      </mat-card>

      @if (currentUser.isAdmin()) {
        <mat-card style="padding:20px" class="o369-stack">
          <h3 style="margin:0">Toda la sede (solo administrador)</h3>
          <p class="o369-muted">Genera un único Excel con todos los bloques de la sede activa, en pestañas separadas.</p>
          <div class="o369-row">
            <span style="flex:1"></span>
            <button mat-flat-button color="primary" [disabled]="!currentSede.sedeId()" (click)="exportarSede()">
              <mat-icon>file_download</mat-icon>
              Exportar sede completa
            </button>
          </div>
        </mat-card>
      }
    </div>
  `,
})
export class ExportacionViewComponent {
  private readonly api = inject(ExportacionApi);
  private readonly bloquesApi = inject(BloquesApi);
  private readonly notifier = inject(NotificationService);
  readonly currentSede = inject(CurrentSedeService);
  readonly currentUser = inject(CurrentUserService);

  readonly bloques = signal<Bloque[]>([]);
  bloqueIdSeleccionado: number | null = null;

  constructor() {
    const sedeId = this.currentSede.sedeId();
    if (sedeId) this.bloquesApi.listBySede(sedeId).subscribe((l) => this.bloques.set(l));
  }

  exportarBloque(): void {
    if (!this.bloqueIdSeleccionado) return;
    this.api.exportarBloque(this.bloqueIdSeleccionado).subscribe({
      next: (blob) => this.descargar(blob, `olimpiadas369-bloque-${this.bloqueIdSeleccionado}.xlsx`),
      error: () => this.notifier.error('No se pudo generar el Excel.'),
    });
  }

  exportarSede(): void {
    const sedeId = this.currentSede.sedeId();
    if (!sedeId) return;
    this.api.exportarSede(sedeId).subscribe({
      next: (blob) => this.descargar(blob, `olimpiadas369-sede-${sedeId}.xlsx`),
      error: () => this.notifier.error('No se pudo generar el Excel.'),
    });
  }

  private descargar(blob: Blob, nombre: string): void {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = nombre;
    a.click();
    URL.revokeObjectURL(url);
    this.notifier.success('Excel generado');
  }

  labelCurso(b: Bloque) { return CURSO_LABEL[b.curso] ?? b.curso; }
  labelNivel(b: Bloque) { return NIVEL_LABEL[b.nivel] ?? b.nivel; }
}
