import { describe, beforeEach, afterEach, it, expect } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { UsuarioService } from './usuario.service';
import { PrendaResponse } from '../modelos/swapcloset.models';

describe('UsuarioService (Test Unitario 2)', () => {
  let service: UsuarioService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        UsuarioService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(UsuarioService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('Caso positivo: listarArmario() debe obtener mediante GET las prendas del usuario', () => {
    const mockPrendas = [
      { id: 1, titulo: 'Chaqueta Vintage' },
      { id: 2, titulo: 'Pantalón Cargo' }
    ] as PrendaResponse[];

    service.listarArmario(5).subscribe((prendas) => {
      expect(prendas.length).toBe(2);
      expect(prendas[0].titulo).toBe('Chaqueta Vintage');
    });

    const req = httpMock.expectOne((r) => r.url.includes('/usuarios/5/prendas'));
    expect(req.request.method).toBe('GET');
    req.flush(mockPrendas);
  });

  it('Caso negativo: miPerfil() debe devolver error 401 si el token JWT no es válido', () => {
    let statusRecibido = 0;

    service.miPerfil().subscribe({
      next: () => expect.fail('Debería fallar por falta de autorización'),
      error: (err) => (statusRecibido = err.status)
    });

    const req = httpMock.expectOne((r) => r.url.includes('/usuarios/me'));
    req.flush({ mensaje: 'No autorizado' }, { status: 401, statusText: 'Unauthorized' });

    expect(statusRecibido).toBe(401);
  });
});