import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { NotificationService } from '../../shared/application/notification.service';
import { httpErrorInterceptor } from '../../shared/infrastructure/http-error.interceptor';
import { Rol } from '../domain/model/rol.enum';
import { Usuario } from '../domain/model/usuario.entity';
import { UsuariosStore } from './usuarios.store';

const URL = `${environment.apiBaseUrl}/api/v1/usuarios`;
const INACTIVA = { id: 5, nombreCompleto: 'Ana Pérez', correo: 'ana@example.com', rol: 'TUTOR', estado: 'INACTIVO' };

describe('UsuariosStore: correo que ya tiene cuenta', () => {
  let backend: HttpTestingController;
  let store: UsuariosStore;
  let avisos: string[];
  let creada: boolean;
  let existente: Usuario | undefined;

  beforeEach(() => {
    avisos = [];
    creada = false;
    existente = undefined;
    const anotar = (mensaje: string) => avisos.push(mensaje);
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([httpErrorInterceptor])),
        provideHttpClientTesting(),
        { provide: NotificationService, useValue: { error: anotar, success: anotar, info: anotar } },
      ],
    });
    backend = TestBed.inject(HttpTestingController);
    store = TestBed.inject(UsuariosStore);
  });

  afterEach(() => backend.verify());

  function invitarRepetida(): void {
    store.invitar(
      { nombreCompleto: 'Ana', correo: 'Ana@Example.com', rol: Rol.Tutor, sedeId: 3 },
      () => (creada = true),
      (usuario) => (existente = usuario),
    );
    backend
      .expectOne({ url: URL, method: 'POST' })
      .flush({ code: 'USUARIO_CONFLICT' }, { status: 409, statusText: 'Conflict' });
    backend.expectOne({ url: URL, method: 'GET' }).flush([INACTIVA]);
  }

  it('ofrece la cuenta existente en vez de mostrar un error', () => {
    invitarRepetida();
    expect(existente?.id).toBe(5);
    expect(creada).toBe(false);
    expect(avisos).toEqual([]);
  });

  it('al aceptar, la reactiva y después la asigna a la sede', () => {
    invitarRepetida();
    let termino = false;
    store.reincorporar(existente!, 3, () => (termino = true));
    backend.expectNone(`${URL}/5/sedes`);
    backend.expectOne(`${URL}/5/reactivar`).flush(5);
    const sede = backend.expectOne(`${URL}/5/sedes`);
    expect(sede.request.body).toEqual({ sedeId: 3 });
    sede.flush({});
    expect(termino).toBe(true);
    expect(store.guardando()).toBe(false);
  });

  it('una cuenta activa no se reactiva otra vez', () => {
    const activa = new Usuario(6, 'Luis', 'luis@example.com', Rol.Tutor, 'ACTIVO' as never, null);
    store.reincorporar(activa, 3, () => undefined);
    backend.expectNone(`${URL}/6/reactivar`);
    backend.expectOne(`${URL}/6/sedes`).flush({});
  });
});
