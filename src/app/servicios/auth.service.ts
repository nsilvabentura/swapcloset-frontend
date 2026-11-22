import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthResponse, LoginRequest, RegistroRequest } from '../modelos/swapcloset.models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly apiUrl = 'http://localhost:8080/api/auth';

  constructor(private http: HttpClient) {}

  // ============ PETICIONES AL BACKEND ============

  login(datos: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, datos);
  }

  registro(datos: RegistroRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/registro`, datos);
  }

  // ============ GESTIÓN DE SESIÓN EN LOCALSTORAGE ============

  guardarSesion(res: AuthResponse): void {
    localStorage.setItem('token', res.token);
    localStorage.setItem('usuarioId', String(res.idUsuario));
    localStorage.setItem('username', res.username);
    localStorage.setItem('rol', res.rol);
  }

  cerrarSesion(): void {
    localStorage.clear();
  }

  estaAutenticado(): boolean {
    return !!this.obtenerToken();
  }

  obtenerToken(): string | null {
    return localStorage.getItem('token');
  }

  obtenerUsuarioId(): number {
    return Number(localStorage.getItem('usuarioId') || 0);
  }

  obtenerUsername(): string {
    return localStorage.getItem('username') || '';
  }

  obtenerRol(): string {
    return localStorage.getItem('rol') || '';
  }
}