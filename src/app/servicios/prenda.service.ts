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

@Injectable({ providedIn: 'root' })
export class PrendaService {
  private readonly apiUrl = 'http://localhost:8080/api';
  public readonly baseUploads = 'http://localhost:8080';

  constructor(private http: HttpClient) {}

  // ============ CATÁLOGO Y CONSULTAS ============

  listarCatalogo(
    categoriaId: number | null = null,
    modalidad = '',
    ciudad = ''
  ): Observable<PageResponse<PrendaResponse>> {
    let params = new HttpParams().set('size', '20');

    if (categoriaId !== null) {
      params = params.set('categoriaId', categoriaId);
    }
    if (modalidad !== '') {
      params = params.set('modalidad', modalidad);
    }
    if (ciudad.trim() !== '') {
      params = params.set('ciudad', ciudad.trim());
    }

    return this.http.get<PageResponse<PrendaResponse>>(`${this.apiUrl}/prendas`, { params });
  }

  obtenerDetalle(id: number): Observable<PrendaResponse> {
    return this.http.get<PrendaResponse>(`${this.apiUrl}/prendas/${id}`);
  }

  listarCategorias(): Observable<CategoriaResumenDTO[]> {
    return this.http.get<CategoriaResumenDTO[]>(`${this.apiUrl}/categorias`);
  }

  listarEstilos(): Observable<EstiloDTO[]> {
    return this.http.get<EstiloDTO[]>(`${this.apiUrl}/estilos`);
  }

  // ============ GESTIÓN DE PRENDAS Y FOTOS ============

  crear(datos: PrendaRequest): Observable<PrendaResponse> {
    return this.http.post<PrendaResponse>(`${this.apiUrl}/prendas`, datos);
  }

  subirFoto(prendaId: number, archivo: File): Observable<FotoResponse> {
    const formData = new FormData();
    formData.append('archivo', archivo);
    return this.http.post<FotoResponse>(`${this.apiUrl}/prendas/${prendaId}/fotos`, formData);
  }

  publicar(prendaId: number): Observable<PrendaResponse> {
    return this.http.patch<PrendaResponse>(`${this.apiUrl}/prendas/${prendaId}/publicar`, {});
  }

  retirar(prendaId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/prendas/${prendaId}`);
  }

  // ============ UTILIDADES ============

  obtenerUrlFoto(url?: string): string {
    if (!url) return '';
    return url.startsWith('http') ? url : `${this.baseUploads}${url}`;
  }
}