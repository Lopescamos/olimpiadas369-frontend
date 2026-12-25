import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import type { Bloque } from '../domain/model/bloque.entity';
import { AvanceStore } from './avance.store';

const API = `${environment.apiBaseUrl}/api/v1`;
const bloque = (id: number) => ({
  id,
  sedeId: 2,
  curso: 'MATEMATICA',
  nivel: 'PRIMARIA',
  grado: 'TERCERO',
  completado: false,
});

describe('AvanceStore', () => {
  let backend: HttpTestingController;
  let store: AvanceStore;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [AvanceStore, provideHttpClient(), provideHttpClientTesting()],
    });
    backend = TestBed.inject(HttpTestingController);
    store = TestBed.inject(AvanceStore);
  });

  afterEach(() => backend.verify());

  const confirmadas = (id: number) =>
    backend.expectOne(`${API}/registros/confirmados?bloqueId=${id}`);

  it('cuenta las confirmadas de cada bloque y conserva el orden de los bloques', () => {
    store.cargarSede(2);
    backend.expectOne(`${API}/bloques?sedeId=2`).flush([bloque(1), bloque(2)]);
    confirmadas(2).flush([]);
    confirmadas(1).flush([{ id: 1 }, { id: 2 }]);
    expect(store.avance()?.map((a) => [a.bloque.id, a.confirmadas])).toEqual([
      [1, 2],
      [2, 0],
    ]);
    expect(store.cargando()).toBe(false);
  });

  it('no pide más de cuatro bloques a la vez', () => {
    store.cargarSede(2);
    backend.expectOne(`${API}/bloques?sedeId=2`).flush([1, 2, 3, 4, 5].map(bloque));
    backend.expectNone(`${API}/registros/confirmados?bloqueId=5`);
    confirmadas(1).flush([]);
    for (const id of [5, 2, 3, 4]) confirmadas(id).flush([]);
    expect(store.avance()).toHaveLength(5);
  });

  it('en los bloques propios reutiliza un conteo reciente en vez de volver a pedirlo', () => {
    const propios = [bloque(1)] as unknown as Bloque[];
    store.cargarBloques(propios);
    confirmadas(1).flush([{ id: 1 }]);
    store.cargarBloques(propios);
    backend.expectNone(`${API}/registros/confirmados?bloqueId=1`);
    expect(store.avance()?.map((a) => a.confirmadas)).toEqual([1]);
  });

  it('una sede sin bloques muestra un avance vacío', () => {
    store.cargarSede(2);
    backend.expectOne(`${API}/bloques?sedeId=2`).flush([]);
    expect(store.avance()).toEqual([]);
  });
});
