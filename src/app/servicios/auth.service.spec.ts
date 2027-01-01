import { describe, beforeEach, afterEach, it, expect } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('login correcto: hace POST a /api/v1/auth/login y guarda la sesión', () => {
    service.login({ username: 'mariana', password: 'password' }).subscribe(respuesta => {
      service.guardarSesion(respuesta);
    });

    const peticion = httpMock.expectOne('/api/v1/auth/login');
    expect(peticion.request.method).toBe('POST');
    expect(peticion.request.body.username).toBe('mariana');
    peticion.flush({ token: 'token-de-prueba', idUsuario: 1, username: 'mariana', rol: 'ADMIN' });

    expect(service.estaAutenticado()).toBe(true);
    expect(service.obtenerUsuarioId()).toBe(1);
  });

  it('login incorrecto: el backend devuelve 401 y no se guarda la sesión', () => {
    let estado = 0;

    service.login({ username: 'mariana', password: 'mal' }).subscribe({
      error: (respuesta) => estado = respuesta.status
    });

    const peticion = httpMock.expectOne('/api/v1/auth/login');
    peticion.flush({ status: 401, detail: 'Usuario o contraseña incorrectos' }, { status: 401, statusText: 'Unauthorized' });

    expect(estado).toBe(401);
    expect(service.estaAutenticado()).toBe(false);
  });
});
