import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MarcaComponent } from '../../../../shared/presentation/components/marca/marca.component';
import { SesionStore } from '../../../application/sesion.store';

@Component({
  selector: 'app-login-view',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MarcaComponent,
  ],
  template: `
    <div class="login-page">
      <aside class="panel">
        <app-marca class="marca" />
        <div class="panel-texto">
          <h2>Resultados oficiales, ficha por ficha.</h2>
          <p>Revisión, confirmación y ranking de las fichas del concurso, bloque por bloque y sede por sede.</p>
        </div>
        <div class="hoja" aria-hidden="true">
          @for (fila of filas; track fila.n) {
            <div class="hoja-fila">
              <span class="hoja-n">{{ fila.n }}</span>
              @for (letra of letras; track letra) {
                <span class="hoja-burbuja" [class.llena]="letra === fila.marca">{{ letra }}</span>
              }
            </div>
          }
        </div>
      </aside>

      <main class="lado-form">
        <div class="form-caja">
          <h1>Iniciar sesión</h1>
          <p class="o369-subtitle">Usa el correo y la contraseña que recibiste por invitación.</p>
          <form [formGroup]="form" (ngSubmit)="submit()" class="form">
            <mat-form-field appearance="outline" class="full-width" subscriptSizing="dynamic">
              <mat-label>Correo</mat-label>
              <input matInput type="email" formControlName="correo" autocomplete="username" />
            </mat-form-field>
            <mat-form-field appearance="outline" class="full-width" subscriptSizing="dynamic">
              <mat-label>Contraseña</mat-label>
              <input matInput type="password" formControlName="password" autocomplete="current-password" />
            </mat-form-field>
            <button
              mat-flat-button
              type="submit"
              [disabled]="form.invalid || sesion.iniciando()"
              class="full-width entrar"
            >
              @if (sesion.iniciando()) { <mat-spinner diameter="20" /> } @else { Entrar }
            </button>
          </form>
        </div>
      </main>
    </div>
  `,
  styles: [
    `
      .login-page { min-height: 100dvh; display: grid; grid-template-columns: minmax(360px, 5fr) 7fr; background: var(--o369-surface); }

      .panel { position: relative; overflow: hidden; display: flex; flex-direction: column; gap: 40px; padding: 40px 48px; background: var(--o369-ink); color: var(--o369-ink-text); }
      .marca { color: #ffffff; }
      /* Texto y hoja forman un solo grupo, centrado en el alto del panel. */
      .panel-texto { max-width: 26rem; margin-top: auto; }
      .hoja { margin-bottom: auto; }
      .panel-texto h2 { margin: 0 0 12px; font-size: 30px; line-height: 1.2; font-weight: 650; letter-spacing: -0.02em; color: #ffffff; text-wrap: balance; }
      .panel-texto p { margin: 0; color: var(--o369-ink-muted); font-size: 15px; line-height: 1.6; }

      .hoja { display: flex; flex-direction: column; gap: 10px; padding: 20px 22px; border: 1px solid rgba(255, 255, 255, 0.1); border-radius: 10px; background: var(--o369-ink-2); width: max-content; }
      .hoja-fila { display: flex; align-items: center; gap: 8px; }
      .hoja-n { width: 18px; text-align: right; margin-right: 6px; font-size: 12px; font-weight: 600; color: var(--o369-ink-muted); font-variant-numeric: tabular-nums; }
      .hoja-burbuja { display: inline-grid; place-items: center; width: 24px; height: 24px; border-radius: 50%; border: 1.5px solid #4a6185; font-size: 11px; font-weight: 600; color: #8fa2bb; box-sizing: border-box; }
      .hoja-burbuja.llena { background: #dfe7f3; border-color: #dfe7f3; color: var(--o369-ink); }

      .lado-form { display: grid; place-items: center; padding: 40px 24px; }
      .form-caja { width: 100%; max-width: 380px; }
      h1 { margin: 0; font-size: 26px; line-height: 1.25; font-weight: 650; letter-spacing: -0.015em; color: var(--o369-ink); }
      .form { display: flex; flex-direction: column; gap: 16px; margin-top: 28px; }
      .entrar { height: 44px; margin-top: 8px; }

      /* En celular el panel se reduce a una franja de marca. */
      @media (max-width: 860px) {
        .login-page { grid-template-columns: 1fr; grid-template-rows: auto 1fr; }
        .panel { padding: 20px 24px; gap: 0; }
        .panel-texto, .hoja { display: none; }
        .lado-form { place-items: start center; padding-top: 40px; }
      }
    `,
  ],
})
export class LoginViewComponent {
  private readonly fb = inject(FormBuilder);
  readonly sesion = inject(SesionStore);

  /** Muestra ilustrativa de una hoja de respuestas; no son datos reales. */
  readonly letras = ['A', 'B', 'C', 'D', 'E'];
  readonly filas = [
    { n: 1, marca: 'B' },
    { n: 2, marca: 'E' },
    { n: 3, marca: 'A' },
    { n: 4, marca: 'D' },
    { n: 5, marca: 'C' },
  ];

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
