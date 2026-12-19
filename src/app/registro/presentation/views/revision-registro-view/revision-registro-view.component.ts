import { Component, inject, Input, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatChipsModule } from '@angular/material/chips';
import { RegistrosApi } from '../../../infrastructure/registros-api/registros-api';
import { ApellidosApi } from '../../../infrastructure/apellidos-api/apellidos-api';
import { ColegiosApi } from '../../../infrastructure/colegios-api/colegios-api';
import { Registro, RespuestaAlumno } from '../../../domain/model/registro.entity';
import { EstadoRegistro } from '../../../domain/model/estado-registro.enum';
import { Opcion, OPCIONES } from '../../../domain/model/opcion.enum';
import { NotificationService } from '../../../../shared/presentation/services/notification.service';
import { EmptyStateComponent } from '../../../../shared/presentation/components/empty-state/empty-state.component';
import { debounceTime, Subject } from 'rxjs';

@Component({
  selector: 'app-revision-registro-view',
  standalone: true,
  imports: [
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatCheckboxModule,
    MatAutocompleteModule,
    MatChipsModule,
    EmptyStateComponent,
  ],
  templateUrl: './revision-registro-view.component.html',
  styleUrls: ['./revision-registro-view.component.css'],
})
export class RevisionRegistroViewComponent implements OnInit {
  @Input() bloqueId!: string;

  private readonly registrosApi = inject(RegistrosApi);
  private readonly apellidosApi = inject(ApellidosApi);
  private readonly colegiosApi = inject(ColegiosApi);
  private readonly router = inject(Router);
  private readonly notifier = inject(NotificationService);

  readonly registros = signal<Registro[]>([]);
  readonly actual = signal<Registro | null>(null);
  readonly imagenUrl = signal<string | null>(null);
  readonly opciones = OPCIONES;
  readonly OPCIONES_LETRAS: Opcion[] = OPCIONES;

  // Edición local
  nombreEdit = '';
  apellidosEdit = '';
  colegioEdit = '';
  respuestasEdit: RespuestaAlumno[] = [];

  sugerenciasApellidos = signal<string[]>([]);
  sugerenciasColegios = signal<string[]>([]);

  private readonly apellidosQuery$ = new Subject<string>();
  private readonly colegiosQuery$ = new Subject<string>();

  ngOnInit(): void {
    this.cargarRegistros();
    this.apellidosQuery$.pipe(debounceTime(250)).subscribe((q) => {
      if (!q) return this.sugerenciasApellidos.set([]);
      this.apellidosApi.sugerencias(q).subscribe((lista) => this.sugerenciasApellidos.set(lista));
    });
    this.colegiosQuery$.pipe(debounceTime(250)).subscribe((q) => {
      if (!q) return this.sugerenciasColegios.set([]);
      this.colegiosApi.search(q).subscribe((lista) => this.sugerenciasColegios.set(lista.map((c) => c.nombre)));
    });
  }

  cargarRegistros(): void {
    this.registrosApi.listByBloque(Number(this.bloqueId), true).subscribe((lista) => {
      this.registros.set(lista);
      if (lista.length > 0) this.seleccionar(lista[0]);
      else this.actual.set(null);
    });
  }

  seleccionar(r: Registro): void {
    this.registrosApi.tomarEnRevision(r.id).subscribe((tomado) => {
      this.actual.set(tomado);
      this.nombreEdit = tomado.nombre;
      this.apellidosEdit = tomado.apellidos;
      this.colegioEdit = tomado.colegio;
      this.respuestasEdit = tomado.respuestas.map((rr) => ({ ...rr }));
      this.registrosApi.getImagenUrl(tomado.id).subscribe((url) => this.imagenUrl.set(url));
    });
  }

  onApellidosInput(value: string): void {
    this.apellidosEdit = value;
    this.apellidosQuery$.next(value);
  }

  onColegioInput(value: string): void {
    this.colegioEdit = value;
    this.colegiosQuery$.next(value);
  }

  marcarOpcion(resp: RespuestaAlumno, opcion: Opcion): void {
    if (resp.anulada) return;
    resp.marcada = resp.marcada === opcion ? null : opcion;
  }

  toggleAnular(resp: RespuestaAlumno): void {
    resp.anulada = !resp.anulada;
    if (resp.anulada) resp.marcada = null;
  }

  guardar(): void {
    const r = this.actual();
    if (!r) return;
    this.registrosApi
      .update(r.id, {
        nombre: this.nombreEdit,
        apellidos: this.apellidosEdit,
        colegio: this.colegioEdit,
        respuestas: this.respuestasEdit.map((rr) => ({
          numero: rr.numero,
          marcada: rr.marcada,
          anulada: rr.anulada,
        })),
      })
      .subscribe(() => this.notifier.success('Cambios guardados'));
  }

  confirmar(): void {
    const r = this.actual();
    if (!r) return;
    this.guardar();
    this.registrosApi.confirmar(r.id).subscribe(() => {
      this.notifier.success('Ficha confirmada');
      this.cargarRegistros();
    });
  }

  siguiente(): void {
    const r = this.actual();
    if (!r) return;
    const lista = this.registros();
    const idx = lista.findIndex((x) => x.id === r.id);
    if (idx >= 0 && idx < lista.length - 1) this.seleccionar(lista[idx + 1]);
  }

  anterior(): void {
    const r = this.actual();
    if (!r) return;
    const lista = this.registros();
    const idx = lista.findIndex((x) => x.id === r.id);
    if (idx > 0) this.seleccionar(lista[idx - 1]);
  }

  editarFoto(): void {
    this.router.navigate(['/app/lotes/subir'], {
      queryParams: { bloqueId: this.bloqueId, reemplazarRegistroId: this.actual()?.id },
    });
  }

  get estadoLegible(): string {
    const e = this.actual()?.estado;
    if (e === EstadoRegistro.Confirmado) return 'Confirmado';
    if (e === EstadoRegistro.EnRevision) return 'En revisión';
    return 'Libre';
  }
}
