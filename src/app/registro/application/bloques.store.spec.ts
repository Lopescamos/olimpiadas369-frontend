import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { CurrentSedeStore } from '../../shared/application/current-sede.store';
import { NotificationService } from '../../shared/application/notification.service';
import { httpErrorInterceptor } from '../../shared/infrastructure/http-error.interceptor';
import { Curso } from '../domain/model/curso.enum';
import { Grado } from '../domain/model/grado.enum';
import { Nivel } from '../domain/model/nivel.enum';
import { BloquesStore } from './bloques.store';

const URL = `${environment.apiBaseUrl}/api/v1/bloques`;
const EXAMEN = { curso: Curso.Comunicacion, nivel: Nivel.Primaria, grado: Grado.Tercero };

describe('BloquesStore', () => {
  let backend: HttpTestingController;
  let store: BloquesStore;
  let sede: CurrentSedeStore;
  let avisos: string[];

  beforeEach(() => {
    localStorage.clear();
    avisos = [];
    const anotar = (mensaje: string) => avisos.push(mensaje);
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([httpErrorInterceptor])),
        provideHttpClientTesting(),
        { provide: NotificationService, useValue: { error: anotar, success: anotar } },
      ],
    });
    backend = TestBed.inject(HttpTestingController);
    store = TestBed.inject(BloquesStore);
    sede = TestBed.inject(CurrentSedeStore);
  });

  afterEach(() => backend.verify());

  it('clasifica los bloques por estado aunque falten los campos null', () => {
    sede.setSede(1);
    store.cargar();
    backend.expectOne(`${URL}?sedeId=1`).flush([
      { id: 1, sedeId: 1, ...EXAMEN, completado: false },
      { id: 2, sedeId: 1, ...EXAMEN, bloqueadoDesde: '2026-12-18T00:00:00Z', completado: false },
      { id: 3, sedeId: 1, ...EXAMEN, bloqueadoDesde: '2026-12-18T00:00:00Z', completado: true },
    ]);
    expect(store.libres().map((b) => b.id)).toEqual([1]);
    expect(store.tomados().map((b) => b.id)).toEqual([2]);
    expect(store.completados().map((b) => b.id)).toEqual([3]);
    expect(store.cargando()).toBe(false);
  });

  it('al cambiar de sede cancela la carga anterior y no mezcla bloques', () => {
    sede.setSede(1);
    store.cargar();
    const primera = backend.expectOne(`${URL}?sedeId=1`);
    sede.setSede(2);
    store.cargar();
    expect(primera.cancelled).toBe(true);
    backend.expectOne(`${URL}?sedeId=2`).flush([{ id: 9, sedeId: 2, ...EXAMEN, completado: false }]);
    expect(store.bloques().map((b) => b.id)).toEqual([9]);
    sede.setSede(1);
    expect(store.bloques()).toEqual([]);
  });

  it('crea el bloque en la sede activa y recarga', () => {
    sede.setSede(1);
    store.crear({ ...EXAMEN, tutorAsignadoId: null });
    const alta = backend.expectOne(URL);
    expect(JSON.parse(JSON.stringify(alta.request.body))).toEqual({ sedeId: 1, ...EXAMEN });
    alta.flush(4);
    backend.expectOne(`${URL}?sedeId=1`).flush([]);
    expect(avisos).toEqual(['Bloque creado']);
  });

  it('explica que falta la clave de respuestas', () => {
    sede.setSede(1);
    store.crear({ ...EXAMEN, tutorAsignadoId: null });
    backend
      .expectOne(URL)
      .flush({ code: 'BUSINESS_RULE_VIOLATION' }, { status: 422, statusText: 'Unprocessable' });
    expect(avisos[0]).toContain('Falta la clave de respuestas');
  });
});
