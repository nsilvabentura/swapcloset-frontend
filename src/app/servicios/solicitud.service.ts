import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { SolicitudRequest, SolicitudResponse } from '../modelos/swapcloset.models';

// Servicio para SolicitudControlador del backend
@Injectable({ providedIn: 'root' })
export class SolicitudService {

  private url = '/api/v1/solicitudes';

  constructor(private http: HttpClient) {}

  // POST /api/v1/solicitudes
  crear(datos: SolicitudRequest): Observable<SolicitudResponse> {
    return this.http.post<SolicitudResponse>(this.url, datos);
  }

  // GET /api/v1/solicitudes?bandeja=enviadas  (o bandeja=recibidas)
  listar(bandeja: string): Observable<SolicitudResponse[]> {
    const params = new HttpParams().set('bandeja', bandeja);
    return this.http.get<SolicitudResponse[]>(this.url, { params });
  }

  // PATCH /api/v1/solicitudes/5/estado?estado=ACEPTADA
  // Sirve para aceptar, rechazar, cancelar y finalizar
  cambiarEstado(id: number, estado: string): Observable<SolicitudResponse> {
    const params = new HttpParams().set('estado', estado);
    return this.http.patch<SolicitudResponse>(this.url + '/' + id + '/estado', {}, { params });
  }
}