import { describe, beforeEach, afterEach, it, expect } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { SolicitudService } from './solicitud.service';
import { SolicitudResponse } from '../modelos/swapcloset.models';

describe('SolicitudService (Test Unitario 1)', () => {
  let service: SolicitudService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        SolicitudService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(SolicitudService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('Caso positivo: aceptar() debe enviar PATCH y devolver la solicitud aceptada', () => {
    const mockRespuesta = { id: 12, estado: 'ACEPTADA' } as SolicitudResponse;

    service.aceptar(12).subscribe((res) => {
      expect(res.id).toBe(12);
      expect(res.estado).toBe('ACEPTADA');
    });

    const req = httpMock.expectOne((r) => r.url.includes('/solicitudes/12/aceptar'));
    expect(req.request.method).toBe('PATCH');
    req.flush(mockRespuesta);
  });

  it('Caso negativo: aceptar() debe propagar error 409 si la solicitud ya no está pendiente', () => {
    let codigoError = 0;

    service.aceptar(99).subscribe({
      next: () => expect.fail('Debería haber fallado con error 409'),
      error: (err) => (codigoError = err.status)
    });

    const req = httpMock.expectOne((r) => r.url.includes('/solicitudes/99/aceptar'));
    req.flush({ mensaje: 'La solicitud ya fue procesada' }, { status: 409, statusText: 'Conflict' });

    expect(codigoError).toBe(409);
  });
});