import { describe, beforeEach, afterEach, it, expect } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { InteraccionService } from './interaccion.service';

describe('InteraccionService', () => {
  let service: InteraccionService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(InteraccionService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('marcar como leída: hace PATCH a /api/v1/notificaciones/7/leida', () => {
    service.marcarLeida(7).subscribe();

    const peticion = httpMock.expectOne('/api/v1/notificaciones/7/leida');
    expect(peticion.request.method).toBe('PATCH');
    peticion.flush(null);
  });

  it('valorar dos veces: el backend devuelve 409', () => {
    let estado = 0;

    service.valorar(3, 5, 'Todo genial').subscribe({
      error: (respuesta) => estado = respuesta.status
    });

    const peticion = httpMock.expectOne('/api/v1/solicitudes/3/valoraciones');
    expect(peticion.request.body.puntuacion).toBe(5);
    peticion.flush({ status: 409, detail: 'Ya has valorado esta solicitud' }, { status: 409, statusText: 'Conflict' });

    expect(estado).toBe(409);
  });
});
