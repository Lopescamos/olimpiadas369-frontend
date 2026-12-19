import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { NotificationService } from '../../shared/application/notification.service';
import { httpErrorInterceptor } from '../../shared/infrastructure/http-error.interceptor';
import { FichasPorRevisarStore } from './fichas-por-revisar.store';
import { RevisionStore } from './revision.store';

const API = `${environment.apiBaseUrl}/api/v1`;

const ficha = (id: number, estado = 'EXTRAIDO') => ({ id, loteId: 1, bloqueId: 4, imagenId: id * 10, estado });

describe('RevisionStore', () => {
  let backend: HttpTestingController;
  let store: RevisionStore;
  let fichas: FichasPorRevisarStore;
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
    fichas = TestBed.inject(FichasPorRevisarStore);
    store = TestBed.inject(RevisionStore);
  });

  afterEach(() => backend.verify());

  const confirmadas = (lista: unknown[] = []) =>
    backend.expectOne(`${API}/registros/confirmados?bloqueId=4`).flush(lista);

  /** Responde la secuencia completa de abrir una ficha sin confirmar. */
  function responderApertura(id: number): void {
    backend.expectOne(`${API}/registros/${id}`).flush(ficha(id));
    backend.expectOne(`${API}/imagenes/${id * 10}/signed-url`).flush({ url: `foto-${id}` });
    backend.expectOne(`${API}/registros/${id}/tomar`).flush(id);
    backend.expectOne(`${API}/registros/${id}`).flush(ficha(id, 'EN_REVISION'));
  }

  it('abre la primera pendiente, la toma y muestra su foto', () => {
    fichas.agregar(4, 1);
    store.iniciar(4);
    confirmadas();
    responderApertura(1);
    expect(store.actual()?.registro.estado).toBe('EN_REVISION');
    expect(store.actual()?.fotoUrl).toBe('foto-1');
  });

  it('al confirmar, la quita de pendientes y pasa a la siguiente', () => {
    fichas.agregar(4, 1);
    fichas.agregar(4, 2);
    store.iniciar(4);
    confirmadas();
    responderApertura(1);
    store.confirmar();
    backend.expectOne(`${API}/registros/1/confirmar`).flush(1);
    confirmadas([ficha(1, 'CONFIRMADO')]);
    responderApertura(2);
    expect(store.pendientes()).toEqual([2]);
    expect(store.confirmadas().map((r) => r.id)).toEqual([1]);
    expect(store.actual()?.registro.id).toBe(2);
  });

  it('una ficha ya confirmada se muestra sin volver a tomarla', () => {
    store.iniciar(4);
    confirmadas([ficha(3, 'CONFIRMADO')]);
    store.abrir(3);
    backend.expectOne(`${API}/registros/3`).flush(ficha(3, 'CONFIRMADO'));
    backend
      .expectOne(`${API}/imagenes/30/signed-url`)
      .flush(null, { status: 404, statusText: 'Not Found' });
    expect(store.actual()?.registro.id).toBe(3);
    expect(store.actual()?.fotoUrl).toBeNull();
    store.confirmar();
  });

  it('olvida una pendiente que ya no existe', () => {
    fichas.agregar(4, 1);
    store.iniciar(4);
    confirmadas();
    backend
      .expectOne(`${API}/registros/1`)
      .flush(null, { status: 404, statusText: 'Not Found' });
    expect(store.pendientes()).toEqual([]);
    expect(store.error()).toContain('ficha 1');
  });

  it('al reemplazar la foto, sigue con la ficha nueva que crea el backend', () => {
    fichas.agregar(4, 1);
    store.iniciar(4);
    confirmadas();
    responderApertura(1);
    store.reemplazarFoto(new File(['x'], 'nueva.png', { type: 'image/png' }));
    backend.expectOne(`${API}/imagenes/10/reemplazar`).flush(50);
    backend.expectOne(`${API}/vision/procesar-imagen/50`).flush(5);
    responderApertura(5);
    expect(store.pendientes()).toEqual([5]);
    expect(store.actual()?.registro.id).toBe(5);
  });
});
