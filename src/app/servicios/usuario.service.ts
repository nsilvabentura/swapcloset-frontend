import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PrendaResponse, UsuarioResponse } from '../modelos/swapcloset.models';

@Injectable({ providedIn: 'root' })
export class UsuarioService {
  private readonly apiUrl = 'http://localhost:8080/api/usuarios';

  constructor(private http: HttpClient) {}

  // ============ PERFILES DE USUARIO ============

  miPerfil(): Observable<UsuarioResponse> {
    return this.http.get<UsuarioResponse>(`${this.apiUrl}/me`);
  }

  obtenerPerfil(id: number): Observable<UsuarioResponse> {
    return this.http.get<UsuarioResponse>(`${this.apiUrl}/${id}`);
  }

  buscarAfines(): Observable<UsuarioResponse[]> {
    return this.http.get<UsuarioResponse[]>(`${this.apiUrl}/afines`);
  }

  // ============ ARMARIO DE PRENDAS ============

  listarArmario(id: number): Observable<PrendaResponse[]> {
    return this.http.get<PrendaResponse[]>(`${this.apiUrl}/${id}/prendas`);
  }
}