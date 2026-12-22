import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  CategoriaResumenDTO,
  EstiloDTO,
  FotoResponse,
  PageResponse,
  PrendaRequest,
  PrendaResponse
} from '../modelos/swapcloset.models';

// Servicio para PrendaControlador y CatalogoControlador del backend
@Injectable({ providedIn: 'root' })
export class PrendaService {

  private url = '/api/v1';

  constructor(private http: HttpClient) {}

  // GET /api/v1/prendas?categoriaId=1&modalidad=PRESTAMO&ciudad=Sevilla
  // Solo se mandan los filtros que tienen valor
  listarCatalogo(categoriaId: number | null, modalidad: string, ciudad: string): Observable<PageResponse<PrendaResponse>> {
    let params = new HttpParams().set('size', 20);

    if (categoriaId != null) {
      params = params.set('categoriaId', categoriaId);
    }
    if (modalidad != '') {
      params = params.set('modalidad', modalidad);
    }
    if (ciudad.trim() != '') {
      params = params.set('ciudad', ciudad.trim());
    }

    return this.http.get<PageResponse<PrendaResponse>>(this.url + '/prendas', { params });
  }

  // GET /api/v1/prendas/4
  obtenerDetalle(id: number): Observable<PrendaResponse> {
    return this.http.get<PrendaResponse>(this.url + '/prendas/' + id);
  }

  // GET /api/v1/categorias
  listarCategorias(): Observable<CategoriaResumenDTO[]> {
    return this.http.get<CategoriaResumenDTO[]>(this.url + '/categorias');
  }

  // GET /api/v1/estilos
  listarEstilos(): Observable<EstiloDTO[]> {
    return this.http.get<EstiloDTO[]>(this.url + '/estilos');
  }

  // POST /api/v1/prendas (la prenda se crea en BORRADOR)
  crear(datos: PrendaRequest): Observable<PrendaResponse> {
    return this.http.post<PrendaResponse>(this.url + '/prendas', datos);
  }

  // PUT /api/v1/prendas/4
  actualizar(id: number, datos: PrendaRequest): Observable<PrendaResponse> {
    return this.http.put<PrendaResponse>(this.url + '/prendas/' + id, datos);
  }

  // POST /api/v1/prendas/4/fotos (con la primera foto pasa a DISPONIBLE)
  subirFoto(prendaId: number, archivo: File): Observable<FotoResponse> {
    const formData = new FormData();
    formData.append('archivo', archivo);
    return this.http.post<FotoResponse>(this.url + '/prendas/' + prendaId + '/fotos', formData);
  }

  // PATCH /api/v1/prendas/4/publicar
  publicar(prendaId: number): Observable<PrendaResponse> {
    return this.http.patch<PrendaResponse>(this.url + '/prendas/' + prendaId + '/publicar', {});
  }

  // DELETE /api/v1/prendas/4 (no se borra, pasa a RETIRADA)
  retirar(prendaId: number): Observable<void> {
    return this.http.delete<void>(this.url + '/prendas/' + prendaId);
  }
}