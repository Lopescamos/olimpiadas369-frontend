import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { SesionStore } from '../../iam/application/sesion.store';
import { FichasPorRevisarStore } from '../../registro/application/fichas-por-revisar.store';
import { NotificationService } from '../../shared/application/notification.service';
import { httpErrorInterceptor } from '../../shared/infrastructure/http-error.interceptor';
import { CapturaStore } from './captura.store';

const API = `${environment.apiBaseUrl}/api/v1`;
const BLOQUE = { id: 4, sedeId: 1, curso: 'MATEMATICA', nivel: 'PRIMARIA', grado: 'TERCERO', completado: false };
const FALLO = { status: 500, statusText: 'Error' };

const foto = (nombre: string) => new File(['x'], nombre, { type: 'image/jpeg' });

describe('CapturaStore', () => {
  let backend: HttpTestingController;
  let store: CapturaStore;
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
        { provide: SesionStore, useValue: { usuarioId: signal(7) } },
      ],
    });
    backend = TestBed.inject(HttpTestingController);
    store = TestBed.inject(CapturaStore);
    fichas = TestBed.inject(FichasPorRevisarStore);
    store.preparar(4);
  });

  afterEach(() => backend.verify());

  function abrirLote(): void {
    backend.expectOne(`${API}/bloques/4`).flush(BLOQUE);
    backend.expectOne(`${API}/bloques/4/seleccionar`).flush(4);
    backend.expectOne(`${API}/lotes`).flush(20);
  }

  const subida = (orden: number) =>
    backend.expectOne(`${API}/imagenes?loteId=20&ordenEnLote=${orden}`);
  const vision = (imagenId: number) =>
    backend.expectOne(`${API}/vision/procesar-imagen/${imagenId}`);

  it('toma el bloque, abre el lote y sube las fotos de a una', () => {
    store.agregar([foto('a.jpg'), foto('b.jpg')]);
    store.subir();
    backend.expectOne(`${API}/bloques/4`).flush(BLOQUE);
    backend.expectOne(`${API}/bloques/4/seleccionar`).flush(4);
    const lote = backend.expectOne(`${API}/lotes`);
    expect(lote.request.body).toEqual({ bloqueId: 4, tutorId: 7, totalFotosEsperadas: 2 });
    lote.flush(20);

    const primera = subida(1);
    expect((primera.request.body as FormData).get('file')).toBeInstanceOf(File);
    backend.expectNone(`${API}/imagenes?loteId=20&ordenEnLote=2`);
    primera.flush(100);
    vision(100).flush(500);
    subida(2).flush(101);
    vision(101).flush(501);

    expect(store.listas()).toBe(2);
    expect(store.subiendo()).toBe(false);
    expect(fichas.delBloque(4)).toEqual([500, 501]);
  });

  it('no vuelve a tomar un bloque que ya está tomado', () => {
    store.agregar([foto('a.jpg')]);
    store.subir();
    backend
      .expectOne(`${API}/bloques/4`)
      .flush({ ...BLOQUE, bloqueadoDesde: '2026-12-18T00:00:00Z' });
    backend.expectOne(`${API}/lotes`).flush(20);
    subida(1).flush(100);
    vision(100).flush(500);
    expect(store.listas()).toBe(1);
  });

  it('una foto que falla no frena al resto, y el reintento no repite lo ya hecho', () => {
    store.agregar([foto('a.jpg'), foto('b.jpg'), foto('c.jpg')]);
    store.subir();
    abrirLote();
    subida(1).flush({}, FALLO);
    subida(2).flush(101);
    vision(101).flush({}, FALLO);
    subida(3).flush(102);
    vision(102).flush(502);
    expect(store.fotos().map((f) => f.estado)).toEqual(['ERROR', 'ERROR', 'LISTA']);

    store.subir();
    subida(1).flush(103);
    vision(103).flush(503);
    vision(101).flush(501);
    expect(store.porSubir()).toBe(0);
    expect(fichas.delBloque(4)).toEqual([502, 503, 501]);
  });

  it('rechaza archivos que el backend no acepta', () => {
    store.agregar([new File(['x'], 'ficha.heic', { type: 'image/heic' }), foto('a.jpg')]);
    expect(store.fotos()).toHaveLength(1);
    expect(avisos[0]).toContain('ficha.heic');
  });

  it('no mezcla la cola de dos bloques mientras sube', () => {
    store.agregar([foto('a.jpg')]);
    store.subir();
    expect(store.preparar(9)).toBe(false);
    expect(store.bloqueId()).toBe(4);
    abrirLote();
    subida(1).flush(100);
    vision(100).flush(500);
    expect(store.preparar(9)).toBe(true);
    expect(store.fotos()).toEqual([]);
  });
});
