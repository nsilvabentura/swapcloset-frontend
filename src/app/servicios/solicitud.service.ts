import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  MensajeResponse,
  NotificacionResponse,
  PageResponse,
  SolicitudRequest,
  SolicitudResponse
} from '../modelos/swapcloset.models';

@Injectable({ providedIn: 'root' })
export class SolicitudService {
  private readonly apiUrl = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  // ============ SOLICITUDES (TRUEQUES Y PRÉSTAMOS) ============

  crear(datos: SolicitudRequest): Observable<SolicitudResponse> {
    return this.http.post<SolicitudResponse>(`${this.apiUrl}/solicitudes`, datos);
  }

  enviadas(): Observable<SolicitudResponse[]> {
    return this.http.get<SolicitudResponse[]>(`${this.apiUrl}/solicitudes/enviadas`);
  }

  recibidas(): Observable<SolicitudResponse[]> {
    return this.http.get<SolicitudResponse[]>(`${this.apiUrl}/solicitudes/recibidas`);
  }

  aceptar(id: number): Observable<SolicitudResponse> {
    return this.http.patch<SolicitudResponse>(`${this.apiUrl}/solicitudes/${id}/aceptar`, {});
  }

  rechazar(id: number): Observable<SolicitudResponse> {
    return this.http.patch<SolicitudResponse>(`${this.apiUrl}/solicitudes/${id}/rechazar`, {});
  }

  cancelar(id: number): Observable<SolicitudResponse> {
    return this.http.patch<SolicitudResponse>(`${this.apiUrl}/solicitudes/${id}/cancelar`, {});
  }

  finalizar(id: number): Observable<SolicitudResponse> {
    return this.http.patch<SolicitudResponse>(`${this.apiUrl}/solicitudes/${id}/finalizar`, {});
  }

  // ============ CHAT Y VALORACIONES ============

  listarMensajes(solicitudId: number): Observable<PageResponse<MensajeResponse>> {
    return this.http.get<PageResponse<MensajeResponse>>(
      `${this.apiUrl}/solicitudes/${solicitudId}/mensajes`,
      { params: { size: 50 } }
    );
  }

  enviarMensaje(solicitudId: number, contenido: string): Observable<MensajeResponse> {
    return this.http.post<MensajeResponse>(`${this.apiUrl}/solicitudes/${solicitudId}/mensajes`, { contenido });
  }

  valorar(solicitudId: number, puntuacion: number, comentario: string): Observable<unknown> {
    return this.http.post(`${this.apiUrl}/solicitudes/${solicitudId}/valoraciones`, { puntuacion, comentario });
  }

  // ============ NOTIFICACIONES ============

  listarNotificaciones(): Observable<PageResponse<NotificacionResponse>> {
    return this.http.get<PageResponse<NotificacionResponse>>(`${this.apiUrl}/notificaciones`);
  }

  marcarLeida(id: number): Observable<void> {
    return this.http.patch<void>(`${this.apiUrl}/notificaciones/${id}/leer`, {});
  }
}