import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { FormsModule } from '@angular/forms';
import { UsuariosApi } from '../../../infrastructure/usuarios-api/usuarios-api';
import { Usuario } from '../../../domain/model/usuario.entity';
import { NotificationService } from '../../../../shared/presentation/services/notification.service';
import { ConfirmDialogComponent } from '../../../../shared/presentation/components/confirm-dialog/confirm-dialog.component';
import { EmptyStateComponent } from '../../../../shared/presentation/components/empty-state/empty-state.component';

@Component({
  selector: 'app-usuarios-list-view',
  standalone: true,
  imports: [
    RouterLink,
    FormsModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatChipsModule,
    MatDialogModule,
    EmptyStateComponent,
  ],
  template: `
    <div class="o369-page o369-stack">
      <div class="o369-row">
        <h1 class="o369-title">Usuarios</h1>
        <span style="flex:1"></span>
        <button mat-flat-button color="primary" routerLink="/app/usuarios/invitar">
          <mat-icon>person_add</mat-icon>
          Invitar usuario
        </button>
      </div>

      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Buscar por nombre</mat-label>
        <input matInput [(ngModel)]="query" (ngModelChange)="onSearch($event)" />
        <mat-icon matSuffix>search</mat-icon>
      </mat-form-field>

      @if (usuarios().length === 0) {
        <app-empty-state icon="group" title="Sin usuarios" message="Invita a los tutores desde el botón superior." />
      } @else {
        <div class="o369-card">
          <table mat-table [dataSource]="usuariosFiltrados()" class="full-width">
            <ng-container matColumnDef="nombre">
              <th mat-header-cell *matHeaderCellDef>Nombre</th>
              <td mat-cell *matCellDef="let u">{{ u.nombre }}</td>
            </ng-container>
            <ng-container matColumnDef="correo">
              <th mat-header-cell *matHeaderCellDef>Correo</th>
              <td mat-cell *matCellDef="let u">{{ u.correo }}</td>
            </ng-container>
            <ng-container matColumnDef="rol">
              <th mat-header-cell *matHeaderCellDef>Rol</th>
              <td mat-cell *matCellDef="let u">{{ u.rol }}</td>
            </ng-container>
            <ng-container matColumnDef="estado">
              <th mat-header-cell *matHeaderCellDef>Estado</th>
              <td mat-cell *matCellDef="let u">
                <mat-chip [color]="u.estaActivo ? 'primary' : undefined" [disabled]="!u.estaActivo">
                  {{ u.estado }}
                </mat-chip>
              </td>
            </ng-container>
            <ng-container matColumnDef="acciones">
              <th mat-header-cell *matHeaderCellDef></th>
              <td mat-cell *matCellDef="let u">
                @if (u.estaActivo) {
                  <button mat-button (click)="desactivar(u)">Desactivar</button>
                } @else {
                  <button mat-button color="primary" (click)="activar(u)">Reactivar</button>
                }
              </td>
            </ng-container>
            <tr mat-header-row *matHeaderRowDef="columns"></tr>
            <tr mat-row *matRowDef="let row; columns: columns"></tr>
          </table>
        </div>
      }
    </div>
  `,
})
export class UsuariosListViewComponent {
  private readonly api = inject(UsuariosApi);
  private readonly dialog = inject(MatDialog);
  private readonly notifier = inject(NotificationService);
  private readonly router = inject(Router);

  readonly columns = ['nombre', 'correo', 'rol', 'estado', 'acciones'];
  readonly usuarios = signal<Usuario[]>([]);
  readonly usuariosFiltrados = signal<Usuario[]>([]);
  query = '';

  constructor() {
    this.cargar();
  }

  cargar(): void {
    this.api.listAll().subscribe((lista) => {
      this.usuarios.set(lista);
      this.usuariosFiltrados.set(lista);
    });
  }

  onSearch(q: string): void {
    const query = q.toLowerCase().trim();
    if (!query) {
      this.usuariosFiltrados.set(this.usuarios());
      return;
    }
    this.usuariosFiltrados.set(
      this.usuarios().filter((u) => u.nombre.toLowerCase().includes(query)),
    );
  }

  desactivar(u: Usuario): void {
    this.dialog
      .open(ConfirmDialogComponent, {
        data: {
          title: 'Desactivar usuario',
          message: `¿Desactivar a ${u.nombre}? Su cuenta dejará de tener acceso.`,
          confirmLabel: 'Desactivar',
          danger: true,
        },
      })
      .afterClosed()
      .subscribe((ok) => {
        if (!ok) return;
        this.api.deactivate(u.id).subscribe(() => {
          this.notifier.success('Usuario desactivado');
          this.cargar();
        });
      });
  }

  activar(u: Usuario): void {
    this.api.activate(u.id).subscribe(() => {
      this.notifier.success('Usuario reactivado');
      this.cargar();
    });
  }
}
