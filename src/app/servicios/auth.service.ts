import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthResponse, LoginRequest, RegistroRequest } from '../modelos/swapcloset.models';

// Servicio para AuthControlador del backend: registro y login
@Injectable({ providedIn: 'root' })
export class AuthService {

  // Sin "http://localhost:8080": el proxy (proxy.conf.json) manda /api al backend
  private url = '/api/v1/auth';

  constructor(private http: HttpClient) {}

  // POST /api/v1/auth/login
  login(datos: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(this.url + '/login', datos);
  }

  // POST /api/v1/auth/registro
  registro(datos: RegistroRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(this.url + '/registro', datos);
  }

  // Guarda en el navegador lo que devuelve el login
  guardarSesion(respuesta: AuthResponse): void {
    localStorage.setItem('token', respuesta.token);
    localStorage.setItem('usuarioId', String(respuesta.idUsuario));
    localStorage.setItem('username', respuesta.username);
    localStorage.setItem('rol', respuesta.rol);
  }

  cerrarSesion(): void {
    localStorage.clear();
  }

  estaAutenticado(): boolean {
    return localStorage.getItem('token') != null;
  }

  obtenerToken(): string | null {
    return localStorage.getItem('token');
  }

  obtenerUsuarioId(): number {
    return Number(localStorage.getItem('usuarioId'));
  }

  obtenerUsername(): string {
    return localStorage.getItem('username') || '';
  }

  obtenerRol(): string {
    return localStorage.getItem('rol') || '';
  }
}