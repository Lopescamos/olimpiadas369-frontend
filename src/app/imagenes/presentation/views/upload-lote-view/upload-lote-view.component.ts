import { Component, computed, effect, inject, input, numberAttribute, signal, untracked } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { BloquesStore } from '../../../../registro/application/bloques.store';
import { etiquetaExamen } from '../../../../registro/domain/model/examen';
import { EmptyStateComponent } from '../../../../shared/presentation/components/empty-state/empty-state.component';
import { CapturaStore } from '../../../application/captura.store';
import { EstadoFoto } from '../../../domain/model/foto-en-cola';

const ESTADOS: Record<EstadoFoto, string> = {
  PENDIENTE: 'Pendiente',
  SUBIENDO: 'Subiendo',
  PROCESANDO: 'Leyendo datos',
  LISTA: 'Lista',
  ERROR: 'Error',
};

@Component({
  selector: 'app-upload-lote-view',
  imports: [RouterLink, MatButtonModule, MatIconModule, MatProgressBarModule, EmptyStateComponent],
  host: { '(window:beforeunload)': 'alCerrar($event)' },
  template: `
    <div class="o369-page o369-stack">
      <div>
        <h1 class="o369-title">Subir fotos</h1>
        <p class="o369-subtitle">{{ bloque() }}</p>
      </div>
      <p class="aviso" role="note">
        Usa solo fichas de prueba: el tapado automático del DNI y del celular todavía no está ajustado a la ficha real.
      </p>
      @if (!disponible()) {
        <app-empty-state icon="hourglass_top" title="Hay otra subida en curso" message="Espera a que termine la del otro bloque.">
          <a mat-button routerLink="/app/lotes/subir" [queryParams]="{ bloqueId: store.bloqueId() }">Ver esa subida</a>
        </app-empty-state>
      } @else {
        <button
          type="button"
          class="zona"
          [disabled]="store.subiendo()"
          (click)="selector.click()"
          (dragover)="$event.preventDefault()"
          (drop)="soltar($event)"
        >
          <mat-icon>add_photo_alternate</mat-icon>
          <strong>Elige o arrastra las fotos</strong>
          <span class="o369-muted">JPG o PNG, una por ficha, hasta 15 MB</span>
        </button>
        <input #selector type="file" multiple accept="image/jpeg,image/png" hidden (change)="elegir(selector)" />
        @if (store.fotos().length > 0) {
          <section class="o369-card o369-stack">
            <div class="o369-row">
              <strong>{{ store.listas() }} de {{ store.fotos().length }} listas</strong>
              <span class="o369-spacer"></span>
              @if (store.porSubir() > 0) {
                <button mat-flat-button [disabled]="store.subiendo()" (click)="store.subir()">
                  {{ store.conError() > 0 ? 'Reintentar las que faltan' : 'Subir' }}
                </button>
              } @else {
                <a mat-flat-button [routerLink]="['/app/bloques', bloqueId(), 'revision']">Revisar fichas</a>
              }
            </div>
            @if (store.subiendo()) {
              <mat-progress-bar mode="determinate" [value]="(store.listas() / store.fotos().length) * 100" />
            }
            <ul class="fotos">
              @for (f of store.fotos(); track f.clave) {
                <li>
                  <span class="nombre">{{ f.archivo.name }}</span>
                  <span class="o369-tag" [class.ok]="f.estado === 'LISTA'" [class.aviso]="f.estado === 'ERROR'">{{ ESTADOS[f.estado] }}</span>
                  @if (f.imagenId === null && !store.subiendo()) {
                    <button mat-icon-button [attr.aria-label]="'Quitar ' + f.archivo.name" (click)="store.quitar(f)"><mat-icon>close</mat-icon></button>
                  }
                  @if (f.error) {
                    <span class="o369-error detalle">{{ f.error }}</span>
                  }
                </li>
              }
            </ul>
          </section>
        }
      }
    </div>
  `,
  styles: `
    .aviso { margin: 0; padding: 12px 16px; border-radius: var(--o369-radius); background: #fef3c7; color: #78350f; }
    .zona { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 32px 16px; border: 2px dashed var(--o369-border); border-radius: var(--o369-radius); background: var(--o369-surface); font: inherit; color: inherit; cursor: pointer; }
    .zona:hover:enabled { border-color: var(--o369-primary); }
    .zona:disabled { cursor: default; opacity: 0.6; }
    .fotos { list-style: none; margin: 0; padding: 0; }
    .fotos li { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; min-height: 48px; border-top: 1px solid var(--o369-border); }
    .nombre { flex: 1; min-width: 0; overflow-wrap: anywhere; }
    .detalle { flex-basis: 100%; padding-bottom: 8px; font-size: 13px; }
  `,
})
export class UploadLoteViewComponent {
  readonly bloqueId = input.required({ transform: numberAttribute });
  readonly store = inject(CapturaStore);
  private readonly bloques = inject(BloquesStore);
  readonly ESTADOS = ESTADOS;
  readonly disponible = signal(true);
  readonly bloque = computed(() => {
    const bloque = this.bloques.bloques().find((b) => b.id === this.bloqueId());
    return bloque ? etiquetaExamen(bloque) : '';
  });

  constructor() {
    this.bloques.cargar();
    effect(() => {
      const bloqueId = this.bloqueId();
      untracked(() => this.disponible.set(this.store.preparar(bloqueId)));
    });
  }

  elegir(selector: HTMLInputElement): void {
    this.store.agregar(Array.from(selector.files ?? []));
    selector.value = '';
  }

  soltar(evento: DragEvent): void {
    evento.preventDefault();
    if (!this.store.subiendo()) this.store.agregar(Array.from(evento.dataTransfer?.files ?? []));
  }

  /** Cerrar la pestaña corta la subida: el navegador pide confirmar. */
  alCerrar(evento: BeforeUnloadEvent): void {
    if (this.store.subiendo()) evento.preventDefault();
  }
}
