import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { SolicitudService } from '../servicios/solicitud.service';
import { InteraccionService } from '../servicios/interaccion.service';
import { AuthService } from '../servicios/auth.service';
import { ErrorApi, MensajeResponse, SolicitudResponse } from '../modelos/swapcloset.models';

@Component({
  selector: 'app-solicitudes',
  imports: [FormsModule, RouterLink],
  templateUrl: './solicitudes.component.html',
  styleUrl: './solicitudes.component.css'
})
export class SolicitudesComponent implements OnInit {

  vista = 'recibidas'; // 'recibidas' o 'enviadas'
  recibidas: SolicitudResponse[] = [];
  enviadas: SolicitudResponse[] = [];
  error = '';
  miId = 0;

  // Chat de la solicitud que está abierta
  activa?: SolicitudResponse;
  mensajes: MensajeResponse[] = [];
  nuevoMensaje = '';

  // Valoración
  puntuacion = 5;
  comentario = '';

  constructor(
    private solicitudService: SolicitudService,
    private interaccionService: InteraccionService,
    private auth: AuthService
  ) {}

  ngOnInit(): void {
    this.miId = this.auth.obtenerUsuarioId();
    this.cargar();
  }

  cargar(): void {
    this.solicitudService.listar('recibidas').subscribe(lista => this.recibidas = lista);
    this.solicitudService.listar('enviadas').subscribe(lista => this.enviadas = lista);
  }

  // La lista que se ve según la pestaña elegida
  listaActual(): SolicitudResponse[] {
    if (this.vista === 'recibidas') {
      return this.recibidas;
    }
    return this.enviadas;
  }

  // Aceptar, rechazar, cancelar o finalizar: el backend comprueba si se puede (RN-06)
  cambiarEstado(id: number, estado: string): void {
    this.error = '';
    this.solicitudService.cambiarEstado(id, estado).subscribe({
      next: () => this.cargar(),
      error: (respuesta) => {
        const error: ErrorApi = respuesta.error;
        this.error = error?.detail || 'No se pudo cambiar el estado';
      }
    });
  }

  abrirChat(solicitud: SolicitudResponse): void {
    this.activa = solicitud;
    this.interaccionService.listarMensajes(solicitud.id).subscribe(respuesta => {
      this.mensajes = respuesta.content;
    });
  }

  cerrarChat(): void {
    this.activa = undefined;
  }

  enviarMensaje(): void {
    if (!this.activa || this.nuevoMensaje.trim() === '') {
      return;
    }
    this.interaccionService.enviarMensaje(this.activa.id, this.nuevoMensaje).subscribe({
      next: (mensaje) => {
        this.mensajes.push(mensaje);
        this.nuevoMensaje = '';
      },
      error: (respuesta) => {
        const error: ErrorApi = respuesta.error;
        alert(error?.detail || 'No se pudo enviar el mensaje');
      }
    });
  }

  valorar(): void {
    if (!this.activa) {
      return;
    }
    this.interaccionService.valorar(this.activa.id, this.puntuacion, this.comentario).subscribe({
      next: () => alert('¡Valoración guardada!'),
      error: (respuesta) => {
        const error: ErrorApi = respuesta.error;
        alert(error?.detail || 'No se pudo guardar la valoración');
      }
    });
  }
}