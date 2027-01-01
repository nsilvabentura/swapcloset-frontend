import { describe, beforeEach, afterEach, it, expect } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { SolicitudService } from './solicitud.service';

describe('SolicitudService', () => {
  let service: SolicitudService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(SolicitudService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('aceptar: hace PATCH a /api/v1/solicitudes/12/estado?estado=ACEPTADA', () => {
    service.cambiarEstado(12, 'ACEPTADA').subscribe();

    const peticion = httpMock.expectOne(r => r.url === '/api/v1/solicitudes/12/estado');
    expect(peticion.request.method).toBe('PATCH');
    expect(peticion.request.params.get('estado')).toBe('ACEPTADA');
    peticion.flush({ id: 12, estado: 'ACEPTADA' });
  });

  it('transición no válida: el backend devuelve 422', () => {
    let estado = 0;

    service.cambiarEstado(12, 'FINALIZADA').subscribe({
      error: (respuesta) => estado = respuesta.status
    });

    const peticion = httpMock.expectOne(r => r.url === '/api/v1/solicitudes/12/estado');
    peticion.flush({ status: 422, detail: 'No se puede pasar de PENDIENTE a FINALIZADA' }, { status: 422, statusText: 'Unprocessable Content' });

    expect(estado).toBe(422);
  });
});
