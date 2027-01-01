import { describe, beforeEach, afterEach, it, expect } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { PrendaService } from './prenda.service';

describe('PrendaService', () => {
  let service: PrendaService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(PrendaService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('catálogo: solo manda los filtros que tienen valor', () => {
    service.listarCatalogo(3, '', 'Sevilla').subscribe();

    const peticion = httpMock.expectOne(r => r.url === '/api/v1/prendas');
    expect(peticion.request.params.get('categoriaId')).toBe('3');
    expect(peticion.request.params.get('ciudad')).toBe('Sevilla');
    expect(peticion.request.params.has('modalidad')).toBe(false);
    peticion.flush({ content: [], totalElements: 0, totalPages: 0, number: 0 });
  });

  it('retirar una prenda ajena: el backend devuelve 403', () => {
    let estado = 0;

    service.retirar(99).subscribe({
      error: (respuesta) => estado = respuesta.status
    });

    const peticion = httpMock.expectOne('/api/v1/prendas/99');
    expect(peticion.request.method).toBe('DELETE');
    peticion.flush({ status: 403, detail: 'No tienes permiso' }, { status: 403, statusText: 'Forbidden' });

    expect(estado).toBe(403);
  });
});
