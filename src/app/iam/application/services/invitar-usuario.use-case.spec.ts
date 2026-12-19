import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../../environments/environment';
import { ApiError } from '../../../shared/domain/model/api-error';
import { httpErrorInterceptor } from '../../../shared/infrastructure/http-error.interceptor';
import { Rol } from '../../domain/model/rol.enum';
import { InvitarUsuarioUseCase, ResultadoInvitacion } from './invitar-usuario.use-case';

const URL = `${environment.apiBaseUrl}/api/v1/usuarios`;
const DATOS = { nombreCompleto: 'Ana Pérez', correo: 'ana@example.com', rol: Rol.Tutor };
const RESPUESTA = { id: 5, ...DATOS, estado: 'ACTIVO' };

describe('InvitarUsuarioUseCase', () => {
  let backend: HttpTestingController;
  let resultado: ResultadoInvitacion | undefined;
  let error: ApiError | undefined;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([httpErrorInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    backend = TestBed.inject(HttpTestingController);
    resultado = undefined;
    error = undefined;
  });

  afterEach(() => backend.verify());

  function invitar(sedeId: number | null): void {
    TestBed.inject(InvitarUsuarioUseCase)
      .execute({ ...DATOS, sedeId })
      .subscribe({ next: (r) => (resultado = r), error: (e) => (error = e) });
  }

  it('crea la cuenta sin enviar la sede y después la asigna', () => {
    invitar(3);
    const alta = backend.expectOne(URL);
    expect(alta.request.body).toEqual(DATOS);
    alta.flush(RESPUESTA);
    const sede = backend.expectOne(`${URL}/5/sedes`);
    expect(sede.request.body).toEqual({ sedeId: 3 });
    sede.flush({});
    expect(resultado?.sedeAsignada).toBe(true);
  });

  it('sin sede solo crea la cuenta', () => {
    invitar(null);
    backend.expectOne(URL).flush(RESPUESTA);
    expect(resultado?.sedeAsignada).toBeNull();
  });

  it('si falla la sede, la invitación igual cuenta como enviada', () => {
    invitar(3);
    backend.expectOne(URL).flush(RESPUESTA);
    backend.expectOne(`${URL}/5/sedes`).flush({}, { status: 500, statusText: 'Error' });
    expect(resultado?.sedeAsignada).toBe(false);
    expect(error).toBeUndefined();
  });

  it('si el correo ya existe, falla con su código y no intenta asignar', () => {
    invitar(3);
    backend
      .expectOne(URL)
      .flush({ code: 'USUARIO_CONFLICT' }, { status: 409, statusText: 'Conflict' });
    expect(error?.code).toBe('USUARIO_CONFLICT');
  });
});
