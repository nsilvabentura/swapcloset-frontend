import { describe, beforeEach, afterEach, it, expect } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { UsuarioService } from './usuario.service';
import { PrendaTarjeta } from '../modelos/swapcloset.models';

describe('UsuarioService', () => {
  let service: UsuarioService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(UsuarioService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('armario: hace GET a /api/v1/usuarios/5/prendas', () => {
    let total = 0;
    const prendas = [
      { id: 1, titulo: 'Chaqueta vaquera', talla: 'M', estadoUso: 'USADA', modalidad: 'AMBAS' }
    ] as PrendaTarjeta[];

    service.listarArmario(5).subscribe(lista => total = lista.length);

    const peticion = httpMock.expectOne('/api/v1/usuarios/5/prendas');
    expect(peticion.request.method).toBe('GET');
    peticion.flush(prendas);

    expect(total).toBe(1);
  });

  it('mi perfil sin token: el backend devuelve 401', () => {
    let estado = 0;

    service.miPerfil().subscribe({
      error: (respuesta) => estado = respuesta.status
    });

    const peticion = httpMock.expectOne('/api/v1/usuarios/me');
    peticion.flush({ status: 401, detail: 'No autenticado' }, { status: 401, statusText: 'Unauthorized' });

    expect(estado).toBe(401);
  });
});
