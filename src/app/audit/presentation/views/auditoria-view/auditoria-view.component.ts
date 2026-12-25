import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { UsuariosStore } from '../../../../iam/application/usuarios.store';
import { EmptyStateComponent } from '../../../../shared/presentation/components/empty-state/empty-state.component';
import { AuditoriaStore } from '../../../application/auditoria.store';
import { ENTIDADES, etiquetaAccion } from '../../../domain/model/catalogo-auditoria';

@Component({
  selector: 'app-auditoria-view',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DatePipe,
    MatButtonModule,
    MatButtonToggleModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressBarModule,
    MatSelectModule,
    MatTableModule,
    EmptyStateComponent,
  ],
  template: `
    <div class="o369-page o369-stack">
      <header class="o369-encabezado">
        <div>
          <h1 class="o369-title">Auditoría</h1>
          <p class="o369-subtitle">Quién hizo qué en el sistema. Busca por persona o por elemento.</p>
        </div>
      </header>
      <section class="o369-card o369-filtros">
        <mat-button-toggle-group class="modo" hideSingleSelectionIndicator aria-label="Buscar por" [value]="modo()" (change)="cambiarModo($event.value)">
          <mat-button-toggle value="usuario">Persona</mat-button-toggle>
          <mat-button-toggle value="entidad">Elemento</mat-button-toggle>
        </mat-button-toggle-group>
        @if (modo() === 'usuario') {
          <mat-form-field appearance="outline" subscriptSizing="dynamic">
            <mat-label>Persona</mat-label>
            <mat-select (valueChange)="store.buscarPorUsuario($event)">
              @for (u of usuarios.usuarios(); track u.id) {
                <mat-option [value]="u.id">{{ u.nombreCompleto }}</mat-option>
              }
            </mat-select>
          </mat-form-field>
        } @else {
          <mat-form-field appearance="outline" subscriptSizing="dynamic">
            <mat-label>Elemento</mat-label>
            <mat-select [value]="entidad()" (valueChange)="entidad.set($event)">
              @for (e of entidades; track e.valor) {
                <mat-option [value]="e.valor">{{ e.etiqueta }}</mat-option>
              }
            </mat-select>
          </mat-form-field>
          <mat-form-field appearance="outline" subscriptSizing="dynamic">
            <mat-label>Número</mat-label>
            <input matInput type="number" min="1" #numero (input)="id.set(numero.valueAsNumber)" (keyup.enter)="buscarEntidad()" />
          </mat-form-field>
          <button mat-flat-button [disabled]="!(id() > 0)" (click)="buscarEntidad()">Buscar</button>
        }
      </section>
      @if (store.cargando() || usuarios.cargando()) {
        <mat-progress-bar mode="indeterminate" />
      }
      @if (store.error() ?? usuarios.error(); as error) {
        <p class="o369-error" role="alert">{{ error }}</p>
      }
      @if (store.acciones(); as acciones) {
        @if (acciones.length > 0) {
          <div class="o369-card o369-tabla">
            <table mat-table [dataSource]="acciones" class="full-width">
              <ng-container matColumnDef="fecha">
                <th mat-header-cell *matHeaderCellDef>Fecha</th>
                <td mat-cell *matCellDef="let a" class="fecha">{{ a.fecha | date: 'dd/MM/yyyy HH:mm' }}</td>
              </ng-container>
              <ng-container matColumnDef="persona">
                <th mat-header-cell *matHeaderCellDef class="o369-solo-ancho">Persona</th>
                <td mat-cell *matCellDef="let a" class="persona o369-solo-ancho">{{ persona(a.usuarioId) }}</td>
              </ng-container>
              <ng-container matColumnDef="accion">
                <th mat-header-cell *matHeaderCellDef>Acción</th>
                <td mat-cell *matCellDef="let a">
                  {{ etiqueta(a.accion) }}
                  <span class="o369-solo-movil o369-muted detalle">{{ persona(a.usuarioId) }}</span>
                </td>
              </ng-container>
              <ng-container matColumnDef="numero">
                <th mat-header-cell *matHeaderCellDef class="num">Número</th>
                <td mat-cell *matCellDef="let a" class="num">{{ a.entidadId ?? '—' }}</td>
              </ng-container>
              <tr mat-header-row *matHeaderRowDef="columnas"></tr>
              <tr mat-row *matRowDef="let fila; columns: columnas"></tr>
            </table>
          </div>
          <p class="o369-subtitle">Sin número: la acción falló o no se refiere a un elemento concreto.</p>
        } @else {
          <app-empty-state icon="history" title="Sin acciones registradas" message="Prueba con otra búsqueda." />
        }
      } @else if (!store.cargando() && !store.error()) {
        <app-empty-state icon="manage_search" title="Elige qué buscar" message="Selecciona una persona, o un elemento con su número, para ver su historial de acciones." />
      }
    </div>
  `,
  styles: `
    .modo { flex: none; }
    .fecha { white-space: nowrap; color: var(--o369-text-muted); }
    .persona { font-weight: 500; color: var(--o369-ink); }
    .num { text-align: right; }
    .detalle { font-size: 13px; margin-top: 2px; }
  `,
})
export class AuditoriaViewComponent {
  readonly store = inject(AuditoriaStore);
  readonly usuarios = inject(UsuariosStore);
  readonly entidades = ENTIDADES;
  readonly etiqueta = etiquetaAccion;
  readonly columnas = ['fecha', 'persona', 'accion', 'numero'];
  readonly modo = signal<'usuario' | 'entidad'>('usuario');
  readonly entidad = signal(ENTIDADES[0].valor);
  readonly id = signal(NaN);

  constructor() {
    this.store.limpiar();
    this.usuarios.cargar();
  }

  cambiarModo(modo: 'usuario' | 'entidad'): void {
    this.modo.set(modo);
    this.id.set(NaN);
    this.store.limpiar();
  }

  buscarEntidad(): void {
    if (this.id() > 0) this.store.buscarPorEntidad(this.entidad(), this.id());
  }

  persona(usuarioId: number | null): string {
    if (usuarioId === null) return 'Sin sesión';
    const usuario = this.usuarios.usuarios().find((u) => u.id === usuarioId);
    return usuario?.nombreCompleto ?? `Usuario ${usuarioId}`;
  }
}
