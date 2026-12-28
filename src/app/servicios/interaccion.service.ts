import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  MensajeResponse,
  NotificacionResponse,
  PageResponse,
  ValoracionResponse
} from '../modelos/swapcloset.models';

// Servicio para InteraccionControlador del backend: chat, valoraciones y notificaciones
@Injectable({ providedIn: 'root' })
export class InteraccionService {

  private url = '/api/v1';

  constructor(private http: HttpClient) {}

  // GET /api/v1/solicitudes/5/mensajes?size=50
  listarMensajes(solicitudId: number): Observable<PageResponse<MensajeResponse>> {
    const params = new HttpParams().set('size', 50);
    return this.http.get<PageResponse<MensajeResponse>>(this.url + '/solicitudes/' + solicitudId + '/mensajes', { params });
  }

  // POST /api/v1/solicitudes/5/mensajes
  enviarMensaje(solicitudId: number, contenido: string): Observable<MensajeResponse> {
    return this.http.post<MensajeResponse>(this.url + '/solicitudes/' + solicitudId + '/mensajes', { contenido: contenido });
  }

  // POST /api/v1/solicitudes/5/valoraciones (solo si está FINALIZADA)
  valorar(solicitudId: number, puntuacion: number, comentario: string): Observable<ValoracionResponse> {
    const datos = { puntuacion: puntuacion, comentario: comentario };
    return this.http.post<ValoracionResponse>(this.url + '/solicitudes/' + solicitudId + '/valoraciones', datos);
  }

  // GET /api/v1/notificaciones
  listarNotificaciones(): Observable<PageResponse<NotificacionResponse>> {
    return this.http.get<PageResponse<NotificacionResponse>>(this.url + '/notificaciones');
  }

  // PATCH /api/v1/notificaciones/7/leida
  marcarLeida(id: number): Observable<void> {
    return this.http.patch<void>(this.url + '/notificaciones/' + id + '/leida', {});
  }
}