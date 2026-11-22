import { describe, beforeEach, afterEach, it, expect } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AuthService } from './auth.service';
import { AuthResponse } from '../modelos/swapcloset.models';

describe('AuthService (Test Unitario 3)', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();

    TestBed.configureTestingModule({
      providers: [
        AuthService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('Caso positivo: login() debe enviar credenciales por POST y autenticar la sesión', () => {
    const mockAuth = { token: 'jwt-token-falso-123', username: 'lucia_style' } as AuthResponse;

    service.login({ username: 'lucia_style', password: 'Password123' }).subscribe((res) => {
      service.guardarSesion(res);
      expect(res.token).toBe('jwt-token-falso-123');
      expect(service.estaAutenticado()).toBe(true);
    });

    const req = httpMock.expectOne((r) => r.url.includes('/login'));
    expect(req.request.method).toBe('POST');
    expect(req.request.body.username).toBe('lucia_style');
    req.flush(mockAuth);
  });

  it('Caso negativo: login() con credenciales inválidas debe mantener la sesión sin autenticar', () => {
    let errorCapturado = false;

    service.login({ username: 'lucia_style', password: 'incorrecta' }).subscribe({
      next: () => expect.fail('No debería iniciar sesión con clave errónea'),
      error: () => (errorCapturado = true)
    });

    const req = httpMock.expectOne((r) => r.url.includes('/login'));
    req.flush({ mensaje: 'Credenciales incorrectas' }, { status: 401, statusText: 'Unauthorized' });

    expect(errorCapturado).toBe(true);
    expect(service.estaAutenticado()).toBe(false);
  });
});