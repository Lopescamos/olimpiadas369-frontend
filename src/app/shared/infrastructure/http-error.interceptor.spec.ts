import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom, Observable } from 'rxjs';
import { SesionVencidaService } from '../application/sesion-vencida.service';
import { ApiError } from '../domain/model/api-error';
import { httpErrorInterceptor } from './http-error.interceptor';

describe('httpErrorInterceptor', () => {
  let http: HttpClient;
  let backend: HttpTestingController;
  let avisos: number;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([httpErrorInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
    avisos = 0;
    TestBed.inject(SesionVencidaService).avisos$.subscribe(() => avisos++);
  });

  async function capturar(peticion: Observable<unknown>, responder: () => void): Promise<ApiError> {
    const resultado = firstValueFrom(peticion).then(
      () => {
        throw new Error('La petición debía fallar');
      },
      (error: ApiError) => error,
    );
    responder();
    return resultado;
  }

  it('403 sin cuerpo: avisa que la sesión venció', async () => {
    const error = await capturar(http.get('/api/v1/sedes'), () =>
      backend.expectOne('/api/v1/sedes').flush(null, { status: 403, statusText: 'Forbidden' }),
    );
    expect(error).toBeInstanceOf(ApiError);
    expect(avisos).toBe(1);
  });

  it('403 con code FORBIDDEN: falta permiso, la sesión sigue', async () => {
    const error = await capturar(http.get('/api/v1/usuarios'), () =>
      backend
        .expectOne('/api/v1/usuarios')
        .flush({ code: 'FORBIDDEN' }, { status: 403, statusText: 'Forbidden' }),
    );
    expect(error.code).toBe('FORBIDDEN');
    expect(avisos).toBe(0);
  });

  it('401 en el login: credenciales incorrectas, no sesión vencida', async () => {
    const error = await capturar(http.post('/api/v1/auth/login', {}), () =>
      backend
        .expectOne('/api/v1/auth/login')
        .flush({ code: 'UNAUTHORIZED' }, { status: 401, statusText: 'Unauthorized' }),
    );
    expect(error.code).toBe('UNAUTHORIZED');
    expect(avisos).toBe(0);
  });

  it('lee el error de una descarga, que llega como Blob', async () => {
    const error = await capturar(http.get('/api/v1/x', { responseType: 'blob' }), () =>
      backend
        .expectOne('/api/v1/x')
        .flush(new Blob(['Sin fichas confirmadas']), { status: 422, statusText: 'Unprocessable' }),
    );
    expect(error.status).toBe(422);
    expect(error.code).toBeNull();
    expect(avisos).toBe(0);
  });
});
