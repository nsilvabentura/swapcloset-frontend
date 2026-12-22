import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ActualizarPerfilRequest, PrendaTarjeta, UsuarioResponse } from '../modelos/swapcloset.models';

// Servicio para UsuarioControlador del backend
@Injectable({ providedIn: 'root' })
export class UsuarioService {

  private url = '/api/v1/usuarios';

  constructor(private http: HttpClient) {}

  // GET /api/v1/usuarios/me
  miPerfil(): Observable<UsuarioResponse> {
    return this.http.get<UsuarioResponse>(this.url + '/me');
  }

  // PUT /api/v1/usuarios/me
  actualizarMiPerfil(datos: ActualizarPerfilRequest): Observable<UsuarioResponse> {
    return this.http.put<UsuarioResponse>(this.url + '/me', datos);
  }

  // GET /api/v1/usuarios/me/prendas-disponibles (para el desplegable de intercambio)
  misPrendasDisponibles(): Observable<PrendaTarjeta[]> {
    return this.http.get<PrendaTarjeta[]>(this.url + '/me/prendas-disponibles');
  }

  // GET /api/v1/usuarios/3
  obtenerPerfil(id: number): Observable<UsuarioResponse> {
    return this.http.get<UsuarioResponse>(this.url + '/' + id);
  }

  // GET /api/v1/usuarios/afines
  buscarAfines(): Observable<UsuarioResponse[]> {
    return this.http.get<UsuarioResponse[]>(this.url + '/afines');
  }

  // GET /api/v1/usuarios/3/prendas (el armario de esa persona)
  listarArmario(id: number): Observable<PrendaTarjeta[]> {
    return this.http.get<PrendaTarjeta[]>(this.url + '/' + id + '/prendas');
  }
}