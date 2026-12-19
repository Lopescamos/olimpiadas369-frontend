import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { SedesApi } from '../../../infrastructure/sedes-api/sedes-api';
import { BloquesApi } from '../../../infrastructure/bloques-api/bloques-api';
import { Sede } from '../../../domain/model/sede.entity';
import { Bloque } from '../../../domain/model/bloque.entity';
import { CurrentSedeService } from '../../../../shared/presentation/services/current-sede.service';
import { CurrentUserService } from '../../../../iam/presentation/current-user.service';
import { CURSO_LABEL } from '../../../domain/model/curso.enum';
import { NIVEL_LABEL } from '../../../domain/model/nivel.enum';

@Component({
  selector: 'app-dashboard-view',
  standalone: true,
  imports: [RouterLink, MatCardModule, MatIconModule, MatButtonModule],
  template: `
    <div class="o369-page o369-stack">
      <h1 class="o369-title">Hola, {{ currentUser.displayName() }}</h1>
      <p class="o369-subtitle">
        @if (currentSede()) {
          Sede activa: <strong>{{ currentSede()!.nombre }}</strong>
        } @else {
          Selecciona una sede en la pantalla de Sedes para empezar.
        }
      </p>

      <div class="cards">
        <mat-card class="stat">
          <div class="label">Bloques pendientes</div>
          <div class="value">{{ bloquesPendientes() }}</div>
        </mat-card>
        <mat-card class="stat">
          <div class="label">Bloques completados</div>
          <div class="value">{{ bloquesCompletados() }}</div>
        </mat-card>
        <mat-card class="stat">
          <div class="label">Fichas confirmadas (hoy)</div>
          <div class="value">{{ fichasConfirmadas() }}</div>
        </mat-card>
      </div>

      <h2 class="o369-title" style="font-size:16px; margin-top:24px">Mis bloques en progreso</h2>
      @if (misBloques().length === 0) {
        <p class="o369-muted">No tienes bloques en progreso. Entra a <a routerLink="/app/bloques">Bloques</a> para empezar.</p>
      } @else {
        <div class="bloques-list">
          @for (b of misBloques(); track b.id) {
            <mat-card class="bloque-card" [routerLink]="['/app/bloques', b.id, 'revision']">
              <div class="bloque-head">
                <strong>{{ labelCurso(b) }}</strong>
                <span class="o369-muted">{{ labelNivel(b) }} · {{ b.grado }}</span>
              </div>
              <div class="progress">
                {{ b.registrosConfirmados }}/{{ b.totalRegistros }} fichas confirmadas
              </div>
              <div class="progress-bar">
                <span [style.width.%]="b.avance * 100"></span>
              </div>
            </mat-card>
          }
        </div>
      }
    </div>
  `,
  styles: [
    `
      .cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; }
      .stat { padding: 20px; }
      .stat .label { color: var(--o369-text-muted); font-size: 13px; }
      .stat .value { font-size: 32px; font-weight: 600; margin-top: 4px; }
      .bloques-list { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px; }
      .bloque-card { padding: 16px; cursor: pointer; transition: transform .1s ease, box-shadow .1s ease; }
      .bloque-card:hover { transform: translateY(-1px); box-shadow: 0 4px 10px rgba(0,0,0,.06); }
      .bloque-head { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 8px; }
      .progress { font-size: 13px; color: var(--o369-text-muted); margin-bottom: 6px; }
      .progress-bar { height: 6px; background: var(--o369-surface-alt); border-radius: 3px; overflow: hidden; }
      .progress-bar span { display: block; height: 100%; background: var(--o369-primary); }
    `,
  ],
})
export class DashboardViewComponent {
  private readonly sedesApi = inject(SedesApi);
  private readonly bloquesApi = inject(BloquesApi);
  readonly currentSede = signal<Sede | null>(null);
  readonly currentUser = inject(CurrentUserService);
  private readonly currentSedeSvc = inject(CurrentSedeService);

  readonly misBloques = signal<Bloque[]>([]);
  readonly bloquesPendientes = signal(0);
  readonly bloquesCompletados = signal(0);
  readonly fichasConfirmadas = signal(0);

  constructor() {
    const sedeId = this.currentSedeSvc.sedeId();
    if (sedeId) {
      this.sedesApi.getById(sedeId).subscribe((s) => this.currentSede.set(s));
      this.bloquesApi.listBySede(sedeId).subscribe((lista) => {
        const mios = lista.filter((b) => !b.completado);
        this.misBloques.set(mios);
        this.bloquesPendientes.set(mios.length);
        this.bloquesCompletados.set(lista.filter((b) => b.completado).length);
        this.fichasConfirmadas.set(
          lista.reduce((acc, b) => acc + b.registrosConfirmados, 0),
        );
      });
    }
  }

  labelCurso(b: Bloque): string { return CURSO_LABEL[b.curso] ?? b.curso; }
  labelNivel(b: Bloque): string { return NIVEL_LABEL[b.nivel] ?? b.nivel; }
}
