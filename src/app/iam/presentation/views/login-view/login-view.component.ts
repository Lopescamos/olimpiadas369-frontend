import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { SesionStore } from '../../../application/sesion.store';

@Component({
  selector: 'app-login-view',
  imports: [
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatProgressSpinnerModule,
  ],
  template: `
    <div class="login-page">
      <mat-card class="login-card">
        <div class="brand">
          <div class="mark">O369</div>
          <div>
            <h1>Olimpiadas 369</h1>
            <p class="o369-subtitle">Digitalización y revisión de fichas</p>
          </div>
        </div>
        <form [formGroup]="form" (ngSubmit)="submit()" class="o369-stack">
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Correo</mat-label>
            <input matInput type="email" formControlName="correo" autocomplete="username" />
          </mat-form-field>
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Contraseña</mat-label>
            <input matInput type="password" formControlName="password" autocomplete="current-password" />
          </mat-form-field>
          <button
            mat-flat-button
            color="primary"
            type="submit"
            [disabled]="form.invalid || sesion.iniciando()"
            class="full-width"
          >
            @if (sesion.iniciando()) { <mat-spinner diameter="20" /> } @else { Entrar }
          </button>
        </form>
      </mat-card>
    </div>
  `,
  styles: [
    `
      .login-page { min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: var(--o369-space-4); background: var(--o369-surface-alt); }
      .login-card { width: 100%; max-width: 420px; padding: var(--o369-space-5); }
      .brand { display: flex; align-items: center; gap: var(--o369-space-3); margin-bottom: var(--o369-space-4); }
      .mark { width: 48px; height: 48px; background: var(--o369-primary); color: #fff; display: inline-flex; align-items: center; justify-content: center; border-radius: 8px; font-weight: 700; }
      h1 { margin: 0; font-size: 20px; font-weight: 600; }
    `,
  ],
})
export class LoginViewComponent {
  private readonly fb = inject(FormBuilder);
  readonly sesion = inject(SesionStore);

  readonly form = this.fb.nonNullable.group({
    correo: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  submit(): void {
    if (this.form.invalid || this.sesion.iniciando()) return;
    const { correo, password } = this.form.getRawValue();
    this.sesion.iniciar(correo, password);
  }
}
