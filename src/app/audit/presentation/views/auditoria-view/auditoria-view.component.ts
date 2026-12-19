import { Component, inject, signal } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { DatePipe } from '@angular/common';
import { AuditoriaApi } from '../../../infrastructure/auditoria-api/auditoria-api';
import { AuditoriaAccion } from '../../../domain/model/auditoria-accion.entity';
import { EmptyStateComponent } from '../../../../shared/presentation/components/empty-state/empty-state.component';

@Component({
  selector: 'app-auditoria-view',
  standalone: true,
  imports: [MatCardModule, MatTableModule, MatIconModule, DatePipe, EmptyStateComponent],
  template: `
    <div class="o369-page o369-stack">
      <h1 class="o369-title">Auditoría</h1>
      <p class="o369-subtitle">
        Registro append-only de acciones dentro del sistema (confirmaciones, marcas de bloque completado, etc.).
        No incluye el historial de participación por sede, que es otra pantalla.
      </p>

      @if (acciones().length === 0) {
        <app-empty-state icon="history" title="Sin acciones registradas aún" />
      } @else {
        <mat-card>
          <table mat-table [dataSource]="acciones()" class="full-width">
            <ng-container matColumnDef="fecha">
              <th mat-header-cell *matHeaderCellDef>Fecha</th>
              <td mat-cell *matCellDef="let a">{{ a.ocurridoEn | date: 'short' }}</td>
            </ng-container>
            <ng-container matColumnDef="usuario">
              <th mat-header-cell *matHeaderCellDef>Usuario</th>
              <td mat-cell *matCellDef="let a">{{ a.usuarioNombre }}</td>
            </ng-container>
            <ng-container matColumnDef="accion">
              <th mat-header-cell *matHeaderCellDef>Acción</th>
              <td mat-cell *matCellDef="let a">{{ a.accion }}</td>
            </ng-container>
            <ng-container matColumnDef="entidad">
              <th mat-header-cell *matHeaderCellDef>Entidad</th>
              <td mat-cell *matCellDef="let a">{{ a.entidad }} #{{ a.entidadId ?? '—' }}</td>
            </ng-container>
            <ng-container matColumnDef="detalle">
              <th mat-header-cell *matHeaderCellDef>Detalle</th>
              <td mat-cell *matCellDef="let a">{{ a.detalle ?? '' }}</td>
            </ng-container>
            <tr mat-header-row *matHeaderRowDef="columns"></tr>
            <tr mat-row *matRowDef="let row; columns: columns"></tr>
          </table>
        </mat-card>
      }
    </div>
  `,
})
export class AuditoriaViewComponent {
  private readonly api = inject(AuditoriaApi);
  readonly acciones = signal<AuditoriaAccion[]>([]);
  readonly columns = ['fecha', 'usuario', 'accion', 'entidad', 'detalle'];

  constructor() {
    this.api.listRecientes(100).subscribe((lista) => this.acciones.set(lista));
  }
}
