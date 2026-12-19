import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { AuditoriaStore } from './auditoria.store';

const URL = `${environment.apiBaseUrl}/api/v1/auditoria`;
const accion = (id: number, createdAt: string) => ({
  id,
  accion: 'LoginCommand',
  entidad: 'Desconocido',
  createdAt,
});

describe('AuditoriaStore', () => {
  let backend: HttpTestingController;
  let store: AuditoriaStore;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    backend = TestBed.inject(HttpTestingController);
    store = TestBed.inject(AuditoriaStore);
  });

  afterEach(() => backend.verify());

  it('busca por usuario y muestra primero lo más reciente', () => {
    store.buscarPorUsuario(7);
    backend
      .expectOne(`${URL}/usuario/7`)
      .flush([accion(1, '2026-12-18T01:00:00Z'), accion(2, '2026-12-19T01:00:00Z')]);
    expect(store.acciones()?.map((a) => a.id)).toEqual([2, 1]);
    expect(store.acciones()?.[0].usuarioId).toBeNull();
  });

  it('busca por entidad con los dos parámetros obligatorios', () => {
    store.buscarPorEntidad('Bloque', 4);
    backend.expectOne(`${URL}?entidad=Bloque&entidadId=4`).flush([]);
    expect(store.acciones()).toEqual([]);
  });

  it('una búsqueda nueva cancela la anterior', () => {
    store.buscarPorUsuario(1);
    const primera = backend.expectOne(`${URL}/usuario/1`);
    store.buscarPorUsuario(2);
    expect(primera.cancelled).toBe(true);
    backend.expectOne(`${URL}/usuario/2`).flush([]);
    expect(store.cargando()).toBe(false);
  });
});
