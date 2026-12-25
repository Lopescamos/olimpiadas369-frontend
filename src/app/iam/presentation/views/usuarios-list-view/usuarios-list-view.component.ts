import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTableModule } from '@angular/material/table';
import { ConfirmDialogComponent } from '../../../../shared/presentation/components/confirm-dialog/confirm-dialog.component';
import { EmptyStateComponent } from '../../../../shared/presentation/components/empty-state/empty-state.component';
import { SesionStore } from '../../../application/sesion.store';
import { UsuariosStore } from '../../../application/usuarios.store';
import { ROL_LABEL } from '../../../domain/model/rol.enum';
import { Usuario } from '../../../domain/model/usuario.entity';
import {
  AsignarSedeDialogComponent,
  EditarUsuarioDialogComponent,
} from '../../components/usuario-dialogs.component';

@Component({
  selector: 'app-usuarios-list-view',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatMenuModule,
    MatProgressBarModule,
    MatTableModule,
    EmptyStateComponent,
  ],
  template: `
    <div class="o369-page o369-stack">
      <header class="o369-encabezado">
        <div>
          <h1 class="o369-title">Usuarios</h1>
          <p class="o369-subtitle">Tutores y administradores, activos o desactivados. Busca por nombre para reactivar a quien ya colaboró.</p>
        </div>
        <div class="o369-acciones">
          <a mat-flat-button routerLink="/app/usuarios/invitar">
            <mat-icon>person_add</mat-icon>
            Invitar usuario
          </a>
        </div>
      </header>

      <div class="o369-card o369-tabla">
        <div class="buscador">
          <mat-form-field appearance="outline" class="full-width" subscriptSizing="dynamic">
            <mat-icon matPrefix>search</mat-icon>
            <mat-label>Buscar por nombre</mat-label>
            <input matInput [value]="store.busqueda()" (input)="store.busqueda.set($any($event.target).value)" />
          </mat-form-field>
        </div>

        @if (store.cargando()) {
          <mat-progress-bar mode="indeterminate" />
        }

        @if (store.error(); as error) {
          <div class="interior">
            <app-empty-state icon="cloud_off" title="No se pudo cargar" [message]="error">
              <button mat-stroked-button (click)="store.cargar()">Reintentar</button>
            </app-empty-state>
          </div>
        } @else if (store.filtrados().length > 0) {
          <table mat-table [dataSource]="store.filtrados()" class="full-width">
            <ng-container matColumnDef="nombre">
              <th mat-header-cell *matHeaderCellDef>Nombre</th>
              <td mat-cell *matCellDef="let u">
                <span class="nombre">{{ u.nombreCompleto }}</span>
                <span class="o369-solo-movil detalle">{{ rol(u) }}</span>
              </td>
            </ng-container>
            <ng-container matColumnDef="correo">
              <th mat-header-cell *matHeaderCellDef class="o369-solo-ancho">Correo</th>
              <td mat-cell *matCellDef="let u" class="o369-solo-ancho o369-muted">{{ u.correo }}</td>
            </ng-container>
            <ng-container matColumnDef="rol">
              <th mat-header-cell *matHeaderCellDef class="o369-solo-ancho">Rol</th>
              <td mat-cell *matCellDef="let u" class="o369-solo-ancho">{{ rol(u) }}</td>
            </ng-container>
            <ng-container matColumnDef="estado">
              <th mat-header-cell *matHeaderCellDef>Estado</th>
              <td mat-cell *matCellDef="let u">
                <span class="o369-tag" [class.ok]="u.estaActivo">
                  {{ u.estaActivo ? 'Activo' : 'Inactivo' }}
                </span>
              </td>
            </ng-container>
            <ng-container matColumnDef="acciones">
              <th mat-header-cell *matHeaderCellDef><span class="cdk-visually-hidden">Acciones</span></th>
              <td mat-cell *matCellDef="let u" class="acciones">
                <button
                  mat-icon-button
                  [matMenuTriggerFor]="menu"
                  [attr.aria-label]="'Acciones de ' + u.nombreCompleto"
                >
                  <mat-icon>more_vert</mat-icon>
                </button>
                <mat-menu #menu="matMenu">
                  <button mat-menu-item (click)="editar(u)">Editar</button>
                  <button mat-menu-item (click)="asignarSede(u)">Asignar sede</button>
                  @if (!u.estaActivo) {
                    <button mat-menu-item (click)="store.reactivar(u)">Reactivar</button>
                  } @else if (u.id !== sesion.usuarioId()) {
                    <button mat-menu-item (click)="desactivar(u)">Desactivar</button>
                  }
                </mat-menu>
              </td>
            </ng-container>
            <tr mat-header-row *matHeaderRowDef="columns"></tr>
            <tr mat-row *matRowDef="let row; columns: columns" [class.inactivo]="!row.estaActivo"></tr>
          </table>
        } @else if (!store.cargando()) {
          <div class="interior">
            <app-empty-state
              icon="person_search"
              title="Sin resultados"
              message="Ningún usuario coincide con la búsqueda."
            />
          </div>
        }
      </div>
    </div>
  `,
  styles: `
    .buscador { padding: 16px 16px 12px; border-bottom: 1px solid var(--o369-border-soft); }
    .buscador mat-icon[matPrefix] { margin: 0 4px 0 12px; color: var(--o369-text-muted); }
    .interior { padding: 16px; }
    .interior app-empty-state ::ng-deep .empty { border: 0; }
    .nombre { font-weight: 500; color: var(--o369-ink); }
    .inactivo .nombre { color: var(--o369-text-muted); }
    .detalle { font-size: 13px; color: var(--o369-text-muted); margin-top: 2px; }
    @media (max-width: 600px) {
      .buscador { padding: 12px; }
      td.mat-mdc-cell { padding-top: 10px; padding-bottom: 10px; }
    }
    .acciones { text-align: right; width: 1%; }
    .acciones button { color: var(--o369-text-muted); }
  `,
})
export class UsuariosListViewComponent {
  private readonly dialog = inject(MatDialog);
  readonly store = inject(UsuariosStore);
  readonly sesion = inject(SesionStore);
  readonly columns = ['nombre', 'correo', 'rol', 'estado', 'acciones'];

  constructor() {
    this.store.busqueda.set('');
    this.store.cargar();
  }

  rol(u: Usuario): string {
    return ROL_LABEL[u.rol];
  }

  editar(u: Usuario): void {
    this.dialog
      .open(EditarUsuarioDialogComponent, { data: u })
      .afterClosed()
      .subscribe((cambios) => {
        if (cambios) this.store.actualizar(u, cambios);
      });
  }

  asignarSede(u: Usuario): void {
    this.dialog
      .open(AsignarSedeDialogComponent, { data: u })
      .afterClosed()
      .subscribe((sedeId) => {
        if (sedeId) this.store.asignarSede(u, sedeId);
      });
  }

  desactivar(u: Usuario): void {
    this.dialog
      .open(ConfirmDialogComponent, {
        data: {
          title: 'Desactivar usuario',
          message: `${u.nombreCompleto} no podrá volver a iniciar sesión. Si ya tiene una abierta, dura hasta 60 minutos más. Su historial se conserva.`,
          confirmLabel: 'Desactivar',
          danger: true,
        },
      })
      .afterClosed()
      .subscribe((ok) => {
        if (ok) this.store.desactivar(u);
      });
  }
}
