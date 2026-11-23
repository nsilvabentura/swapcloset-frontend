import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { PrendaService } from './prenda.service';

describe('PrendaService', () => {
  let service: PrendaService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        PrendaService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(PrendaService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('debería instanciarse correctamente', () => {
    expect(service).toBeTruthy();
  });

  it('TU-04 (Positivo): debería obtener el listado de estilos para los filtros', () => {
    const estilosMock = [
      { id: 1, nombre: 'Casual' },
      { id: 2, nombre: 'Streetwear' }
    ];

    service.listarEstilos().subscribe((estilos) => {
      expect(estilos.length).toBe(2);
      expect(estilos[0].nombre).toBe('Casual');
    });

    const req = httpMock.expectOne((r) => r.method === 'GET' && r.url.includes('/estilos'));
    req.flush(estilosMock);
  });

  it('TU-04 (Negativo): debería devolver 403 Forbidden al intentar retirar una prenda ajena', () => {
    let codigoError = 0;

    service.retirar(99).subscribe({
      next: () => {
        throw new Error('Se esperaba un error 403 Forbidden');
      },
      error: (err) => {
        codigoError = err.status;
      }
    });

    const req = httpMock.expectOne((r) => r.method === 'DELETE' && r.url.includes('/prendas/99'));
    req.flush(
      { title: 'Acceso denegado', status: 403, detail: 'No puedes retirar una prenda ajena' },
      { status: 403, statusText: 'Forbidden' }
    );

    expect(codigoError).toBe(403);
  });
});