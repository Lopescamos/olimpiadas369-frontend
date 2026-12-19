import { Component, inject, Input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { ImagenesApi } from '../../../infrastructure/imagenes-api/imagenes-api';
import { NotificationService } from '../../../../shared/presentation/services/notification.service';

@Component({
  selector: 'app-upload-lote-view',
  standalone: true,
  imports: [MatCardModule, MatButtonModule, MatIconModule, MatProgressBarModule],
  template: `
    <div class="o369-page o369-stack">
      <h1 class="o369-title">
        {{ reemplazarRegistroId ? 'Reemplazar foto de ficha' : 'Subir lote de fichas' }}
      </h1>
      <p class="o369-subtitle">
        @if (reemplazarRegistroId) {
          Sube la nueva foto para la ficha #{{ reemplazarRegistroId }}. Se reanalizará con IA y se regenerarán sus datos.
        } @else {
          La captura habitual se hace desde la app móvil. Esta pantalla web es de respaldo para subir fotos desde laptop.
        }
      </p>

      <mat-card style="padding:24px" class="o369-stack">
        <div class="dropzone" (click)="fileInput.click()" (drop)="onDrop($event)" (dragover)="$event.preventDefault()">
          <mat-icon style="font-size:40px;width:40px;height:40px">cloud_upload</mat-icon>
          <div><strong>Haz clic o arrastra aquí tus fotos</strong></div>
          <div class="o369-muted">JPG o PNG, una foto por ficha</div>
          <input
            #fileInput
            type="file"
            multiple
            accept="image/*"
            hidden
            (change)="onFileSelect($event)"
          />
        </div>

        @if (archivos().length > 0) {
          <div class="o369-stack">
            <strong>{{ archivos().length }} foto(s) seleccionadas</strong>
            <div class="files">
              @for (f of archivos(); track f.name) {
                <div class="file"><mat-icon>image</mat-icon> {{ f.name }}</div>
              }
            </div>
          </div>
        }

        @if (uploading()) {
          <mat-progress-bar mode="determinate" [value]="progreso()" />
        }

        <div class="o369-row">
          <span style="flex:1"></span>
          <button mat-button (click)="cancelar()">Cancelar</button>
          <button
            mat-flat-button
            color="primary"
            [disabled]="archivos().length === 0 || uploading()"
            (click)="subir()"
          >
            Subir
          </button>
        </div>
      </mat-card>
    </div>
  `,
  styles: [
    `
      .dropzone { border: 2px dashed var(--o369-border); border-radius: 8px; padding: 40px; text-align: center; cursor: pointer; transition: border-color .15s ease; }
      .dropzone:hover { border-color: var(--o369-primary); }
      .files { display: flex; flex-direction: column; gap: 4px; max-height: 240px; overflow-y: auto; }
      .file { display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--o369-text-muted); }
    `,
  ],
})
export class UploadLoteViewComponent {
  @Input() bloqueId?: string;
  @Input() reemplazarRegistroId?: string;

  private readonly api = inject(ImagenesApi);
  private readonly router = inject(Router);
  private readonly notifier = inject(NotificationService);

  readonly archivos = signal<File[]>([]);
  readonly uploading = signal(false);
  readonly progreso = signal(0);

  onFileSelect(event: Event): void {
    const files = (event.target as HTMLInputElement).files;
    if (files) this.archivos.set(Array.from(files));
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    const files = event.dataTransfer?.files;
    if (files) this.archivos.set(Array.from(files));
  }

  subir(): void {
    this.uploading.set(true);
    if (this.reemplazarRegistroId) {
      this.api.reemplazarFoto(Number(this.reemplazarRegistroId), this.archivos()[0]).subscribe({
        next: () => {
          this.notifier.success('Foto reemplazada. Se está reanalizando con IA.');
          this.router.navigate(['/app/bloques', this.bloqueId, 'revision']);
        },
        error: () => {
          this.notifier.error('No se pudo subir la foto.');
          this.uploading.set(false);
        },
      });
    } else {
      this.api.subirLote(Number(this.bloqueId), this.archivos()).subscribe({
        next: (r) => {
          this.notifier.success(`Lote subido (${r.totalFotos} fotos). En procesamiento por IA.`);
          this.router.navigate(['/app/bloques', this.bloqueId, 'revision']);
        },
        error: () => {
          this.notifier.error('No se pudo subir el lote.');
          this.uploading.set(false);
        },
      });
    }
  }

  cancelar(): void {
    this.router.navigateByUrl('/app/bloques');
  }
}
