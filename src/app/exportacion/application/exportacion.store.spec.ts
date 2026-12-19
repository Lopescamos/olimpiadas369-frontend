import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { Bloque } from '../../registro/domain/model/bloque.entity';
import { Curso } from '../../registro/domain/model/curso.enum';
import { Grado } from '../../registro/domain/model/grado.enum';
import { Nivel } from '../../registro/domain/model/nivel.enum';
import { NotificationService } from '../../shared/application/notification.service';
import { DescargasService } from '../../shared/infrastructure/descargas.service';
import { httpErrorInterceptor } from '../../shared/infrastructure/http-error.interceptor';
import { ExportacionStore } from './exportacion.store';

const URL_EXCEL = `${environment.apiBaseUrl}/api/v1/exportacion/bloques/4.xlsx`;
const BLOQUE = new Bloque(4, 1, Curso.Matematica, Nivel.Primaria, Grado.Tercero, null, null, true);

describe('ExportacionStore', () => {
  let backend: HttpTestingController;
  let store: ExportacionStore;
  let descargas: string[];
  let avisar: (mensaje: string) => void;
  let aviso: Promise<string>;

  beforeEach(() => {
    descargas = [];
    aviso = new Promise((resolve) => (avisar = resolve));
    const notificaciones = { success: (m: string) => avisar(m), error: (m: string) => avisar(m) };
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([httpErrorInterceptor])),
        provideHttpClientTesting(),
        { provide: NotificationService, useValue: notificaciones },
        {
          provide: DescargasService,
          useValue: { guardar: (_: Blob, nombre: string) => descargas.push(nombre) },
        },
      ],
    });
    backend = TestBed.inject(HttpTestingController);
    store = TestBed.inject(ExportacionStore);
  });

  afterEach(() => backend.verify());

  it('descarga el Excel del bloque con un nombre reconocible', async () => {
    store.exportarBloque(BLOQUE);
    expect(store.exportando()).toBe(true);
    backend.expectOne(URL_EXCEL).flush(new Blob(['xlsx']));
    expect(await aviso).toBe('Excel generado');
    expect(descargas).toEqual(['olimpiadas369-bloque-4-matematica-primaria-tercero.xlsx']);
    expect(store.exportando()).toBe(false);
  });

  it('explica el 422 en texto plano cuando no hay fichas confirmadas', async () => {
    store.exportarBloque(BLOQUE);
    backend
      .expectOne(URL_EXCEL)
      .flush(new Blob(['Error: ...']), { status: 422, statusText: 'Unprocessable' });
    expect(await aviso).toContain('no tiene fichas confirmadas');
    expect(descargas).toEqual([]);
  });
});
