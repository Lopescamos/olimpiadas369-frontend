import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { SedesApi } from '../../../infrastructure/sedes-api/sedes-api';
import { Sede } from '../../../domain/model/sede.entity';
import { CurrentSedeService } from '../../../../shared/presentation/services/current-sede.service';
import { CurrentUserService } from '../../../../iam/presentation/current-user.service';
import { NotificationService } from '../../../../shared/presentation/services/notification.service';
import { EmptyStateComponent } from '../../../../shared/presentation/components/empty-state/empty-state.component';
import { Component as NgComponent, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

@NgComponent({
  selector: 'app-crear-sede-dialog',
  standalone: true,
  imports: [ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>Nueva sede</h2>
    <mat-dialog-content>
      <form [formGroup]="form" class="o369-stack">
        <mat-form-field appearance="outline">
          <mat-label>Nombre de la sede</mat-label>
          <input matInput formControlName="nombre" />
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Dirección (opcional)</mat-label>
          <input matInput formControlName="direccion" />
        </mat-form-field>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="dialogRef.close()">Cancelar</button>
      <button mat-flat-button color="primary" [disabled]="form.invalid" (click)="dialogRef.close(form.value)">
        Crear
      </button>
    </mat-dialog-actions>
  `,
})
export class CrearSedeDialog {
  readonly dialogRef = inject(MatDialogRef<CrearSedeDialog>);
  private readonly fb = inject(FormBuilder);
  readonly form = this.fb.nonNullable.group({
    nombre: ['', Validators.required],
    direccion: [''],
  });
}

@Component({
  selector: 'app-sedes-view',
  standalone: true,
  imports: [MatCardModule, MatButtonModule, MatIconModule, EmptyStateComponent],
  template: `
    <div class="o369-page o369-stack">
      <div class="o369-row">
        <h1 class="o369-title">Sedes</h1>
        <span style="flex:1"></span>
        @if (currentUser.isAdmin()) {
          <button mat-flat-button color="primary" (click)="nuevaSede()">
            <mat-icon>add</mat-icon> Nueva sede
          </button>
        }
      </div>

      @if (sedes().length === 0) {
        <app-empty-state icon="location_on" title="No hay sedes registradas" message="Crea la primera sede del evento para comenzar." />
      } @else {
        <div class="grid">
          @for (s of sedes(); track s.id) {
            <mat-card class="sede-card" [class.active]="s.id === currentSedeSvc.sedeId()" (click)="seleccionar(s)">
              <div class="head">
                <mat-icon>location_on</mat-icon>
                <strong>{{ s.nombre }}</strong>
              </div>
              @if (s.direccion) { <div class="addr o369-muted">{{ s.direccion }}</div> }
              @if (s.id === currentSedeSvc.sedeId()) {
                <div class="badge">Sede activa</div>
              }
            </mat-card>
          }
        </div>
      }
    </div>
  `,
  styles: [
    `
      .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px; }
      .sede-card { padding: 16px; cursor: pointer; border: 2px solid transparent; transition: all .15s ease; }
      .sede-card:hover { border-color: var(--o369-border); }
      .sede-card.active { border-color: var(--o369-primary); }
      .head { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
      .addr { font-size: 13px; }
      .badge { display: inline-block; background: var(--o369-primary); color: #fff; padding: 2px 8px; border-radius: 4px; font-size: 11px; margin-top: 8px; font-weight: 500; }
    `,
  ],
})
export class SedesViewComponent {
  private readonly api = inject(SedesApi);
  private readonly dialog = inject(MatDialog);
  private readonly router = inject(Router);
  private readonly notifier = inject(NotificationService);
  readonly currentUser = inject(CurrentUserService);
  readonly currentSedeSvc = inject(CurrentSedeService);

  readonly sedes = signal<Sede[]>([]);

  constructor() {
    this.recargar();
  }

  recargar(): void {
    this.api.listAll().subscribe((lista) => this.sedes.set(lista));
  }

  seleccionar(s: Sede): void {
    this.currentSedeSvc.setSede(s.id);
    this.notifier.success(`Sede activa: ${s.nombre}`);
    this.router.navigateByUrl('/app/bloques');
  }

  nuevaSede(): void {
    this.dialog.open(CrearSedeDialog).afterClosed().subscribe((value) => {
      if (!value?.nombre) return;
      this.api.create({ nombre: value.nombre, direccion: value.direccion || undefined }).subscribe(() => {
        this.notifier.success('Sede creada');
        this.recargar();
      });
    });
  }
}
