import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { NotificationService } from '../../shared/application/notification.service';
import { httpErrorInterceptor } from '../../shared/infrastructure/http-error.interceptor';
import { TipoCorreccion } from '../domain/model/correccion-clave.entity';
import { Curso } from '../domain/model/curso.enum';
import { Grado } from '../domain/model/grado.enum';
import { Nivel } from '../domain/model/nivel.enum';
import { Opcion } from '../domain/model/opcion.enum';
import { ClavesStore } from './claves.store';

const URL = `${environment.apiBaseUrl}/api/v1/claves`;
const EXAMEN = { curso: Curso.Comunicacion, nivel: Nivel.Primaria, grado: Grado.Tercero };
const BUSCAR = `${URL}?curso=COMUNICACION&nivel=PRIMARIA&grado=TERCERO`;
/** A propósito en desorden: la API no garantiza el orden. */
const CLAVE = {
  id: 3,
  ...EXAMEN,
  version: 1,
  detalles: [
    { numeroPregunta: 2, opcionCorrecta: 'E' },
    { numeroPregunta: 1, opcionCorrecta: 'B' },
  ],
};

describe('ClavesStore', () => {
  let backend: HttpTestingController;
  let store: ClavesStore;
  let avisos: string[];

  beforeEach(() => {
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
    store = TestBed.inject(ClavesStore);
  });

  afterEach(() => backend.verify());

  function cargarClave() {
    store.buscar(EXAMEN);
    backend.expectOne(BUSCAR).flush(CLAVE);
    backend.expectOne(`${URL}/3/correcciones`).flush([]);
    return store.resultado()!.clave!;
  }

  it('ordena las respuestas por número de pregunta', () => {
    expect(cargarClave().respuestas).toEqual([Opcion.B, Opcion.E]);
  });

  it('un 404 significa que falta la clave, no un error', () => {
    store.buscar(EXAMEN);
    backend.expectOne(BUSCAR).flush(null, { status: 404, statusText: 'Not Found' });
    expect(store.resultado()).toEqual({ examen: EXAMEN, clave: null, correcciones: [] });
    expect(store.error()).toBeNull();
  });

  it('crea la clave con las preguntas numeradas desde 1', () => {
    store.crear(EXAMEN, Array(20).fill(Opcion.C));
    const alta = backend.expectOne(URL);
    expect(alta.request.body).toMatchObject(EXAMEN);
    expect(alta.request.body.detalles).toHaveLength(20);
    expect(alta.request.body.detalles[0]).toEqual({ numeroPregunta: 1, opcionCorrecta: 'C' });
    expect(alta.request.body.detalles[19].numeroPregunta).toBe(20);
    alta.flush(3);
    backend.expectOne(BUSCAR).flush(CLAVE);
    backend.expectOne(`${URL}/3/correcciones`).flush([]);
  });

  it('avisa si otra persona ya creó la clave', () => {
    store.crear(EXAMEN, Array(20).fill(Opcion.C));
    backend
      .expectOne(URL)
      .flush({ code: 'CLAVE_RESPUESTAS_CONFLICT' }, { status: 409, statusText: 'Conflict' });
    expect(avisos).toEqual(['Ya existe una clave para ese curso y grado.']);
    expect(store.guardando()).toBe(false);
  });

  it('Caso A: corrige con PUT e informa cuántas fichas cambiaron', () => {
    const clave = cargarClave();
    store.corregir(clave, {
      tipo: TipoCorreccion.ErrorRegistro,
      numeroPregunta: 1,
      opcionNueva: Opcion.D,
      motivo: 'Mal copiada',
    });
    const cambio = backend.expectOne(`${URL}/3`);
    expect(cambio.request.method).toBe('PUT');
    expect(cambio.request.body).toEqual({ numeroPregunta: 1, opcionNueva: 'D', motivo: 'Mal copiada' });
    cambio.flush(8);
    backend
      .expectOne(`${URL}/3/correcciones`)
      .flush([{ id: 8, tipo: 'ERROR_REGISTRO', numeroPregunta: 1, fichasRecalculadas: 12 }]);
    expect(avisos[0]).toContain('12');
    backend.expectOne(BUSCAR).flush(CLAVE);
    backend.expectOne(`${URL}/3/correcciones`).flush([]);
  });

  it('Caso B: usa pregunta-invalida y, si falla el historial, igual informa que se aplicó', () => {
    const clave = cargarClave();
    store.corregir(clave, {
      tipo: TipoCorreccion.PreguntaMalPlanteada,
      numeroPregunta: 2,
      motivo: '',
    });
    const cambio = backend.expectOne(`${URL}/3/pregunta-invalida`);
    expect(cambio.request.method).toBe('POST');
    cambio.flush(9);
    backend
      .expectOne(`${URL}/3/correcciones`)
      .flush({}, { status: 500, statusText: 'Error' });
    expect(avisos).toEqual(['Corrección aplicada.']);
    backend.expectOne(BUSCAR).flush(CLAVE);
    backend.expectOne(`${URL}/3/correcciones`).flush([]);
  });
});
