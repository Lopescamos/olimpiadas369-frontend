import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { NotificationService } from '../../shared/application/notification.service';
import { httpErrorInterceptor } from '../../shared/infrastructure/http-error.interceptor';
import { authTokenInterceptor } from '../infrastructure/authentication-api/auth-token.interceptor';
import { SesionStore } from './sesion.store';

const API = `${environment.apiBaseUrl}/api/v1`;
const TOKEN_KEY = 'o369-auth-token';

function crearToken(datos: { rol?: string; minutos?: number } = {}): string {
  const payload = {
    sub: '7',
    correo: 'peña@demo.test',
    rol: datos.rol ?? 'TUTOR',
    exp: Math.floor(Date.now() / 1000) + (datos.minutos ?? 60) * 60,
  };
  const bytes = new TextEncoder().encode(JSON.stringify(payload));
  const base64 = btoa(String.fromCharCode(...bytes));
  return `x.${base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')}.x`;
}

describe('SesionStore', () => {
  let backend: HttpTestingController;
  let navegaciones: unknown[];
  let avisos: string[];

  beforeEach(() => {
    localStorage.clear();
    avisos = [];
    const anotar = (mensaje: string) => avisos.push(mensaje);
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([authTokenInterceptor, httpErrorInterceptor])),
        provideHttpClientTesting(),
        { provide: NotificationService, useValue: { info: anotar, error: anotar, success: anotar } },
      ],
    });
    backend = TestBed.inject(HttpTestingController);
    navegaciones = [];
    const router = TestBed.inject(Router);
    router.navigateByUrl = (url) => {
      navegaciones.push(url);
      return Promise.resolve(true);
    };
  });

  afterEach(() => backend.verify());

  it('inicia sesión con correo y password, y pide el nombre con el token', () => {
    const store = TestBed.inject(SesionStore);
    store.iniciar('peña@demo.test', 'secreta');

    const login = backend.expectOne(`${API}/auth/login`);
    expect(login.request.body).toEqual({ correo: 'peña@demo.test', password: 'secreta' });
    const token = crearToken({ rol: 'ADMIN' });
    login.flush({ token, tokenType: 'Bearer' });

    expect(store.estaAutenticado()).toBe(true);
    expect(store.esAdmin()).toBe(true);
    expect(store.nombreVisible()).toBe('peña@demo.test');

    const perfil = backend.expectOne(`${API}/usuarios/7`);
    expect(perfil.request.headers.get('Authorization')).toBe(`Bearer ${token}`);
    perfil.flush({ id: 7, nombreCompleto: 'Ana Peña', correo: 'x', rol: 'ADMIN', estado: 'ACTIVO' });
    expect(store.nombreVisible()).toBe('Ana Peña');
    expect(navegaciones).toEqual(['/app/dashboard']);
  });

  it('con credenciales incorrectas avisa y no abre sesión', () => {
    const store = TestBed.inject(SesionStore);
    store.iniciar('a@demo.test', 'mala');
    backend
      .expectOne(`${API}/auth/login`)
      .flush({ code: 'UNAUTHORIZED' }, { status: 401, statusText: 'Unauthorized' });
    expect(store.estaAutenticado()).toBe(false);
    expect(store.iniciando()).toBe(false);
    expect(avisos).toEqual(['Correo o contraseña incorrectos.']);
  });

  it('descarta un token guardado que ya venció', () => {
    localStorage.setItem(TOKEN_KEY, crearToken({ minutos: -1 }));
    expect(TestBed.inject(SesionStore).estaAutenticado()).toBe(false);
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
  });

  it('cierra la sesión una sola vez cuando la API responde 403 sin cuerpo', () => {
    localStorage.setItem(TOKEN_KEY, crearToken());
    const store = TestBed.inject(SesionStore);
    backend
      .expectOne(`${API}/usuarios/7`)
      .flush(null, { status: 403, statusText: 'Forbidden' });
    expect(store.estaAutenticado()).toBe(false);
    expect(avisos).toHaveLength(1);
    expect(navegaciones).toEqual(['/login']);
  });
});
