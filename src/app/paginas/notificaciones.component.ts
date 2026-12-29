import { Component, OnInit } from '@angular/core';
import { InteraccionService } from '../servicios/interaccion.service';
import { NotificacionResponse } from '../modelos/swapcloset.models';

@Component({
  selector: 'app-notificaciones',
  templateUrl: './notificaciones.component.html',
  styleUrl: './notificaciones.component.css'
})
export class NotificacionesComponent implements OnInit {

  lista: NotificacionResponse[] = [];

  constructor(private interaccionService: InteraccionService) {}

  ngOnInit(): void {
    this.interaccionService.listarNotificaciones().subscribe(respuesta => {
      this.lista = respuesta.content;
    });
  }

  contarNoLeidas(): number {
    return this.lista.filter(n => !n.leida).length;
  }

  // Al pulsar una notificación se marca como leída
  leer(notificacion: NotificacionResponse): void {
    if (notificacion.leida) {
      return;
    }
    this.interaccionService.marcarLeida(notificacion.id).subscribe(() => {
      notificacion.leida = true;
    });
  }

  // Icono según el tipo de notificación que manda el backend
  icono(tipo: string): string {
    switch (tipo) {
      case 'NUEVA_SOLICITUD': return '🔄';
      case 'SOLICITUD_ACEPTADA': return '✅';
      case 'SOLICITUD_RECHAZADA': return '❌';
      case 'NUEVO_MENSAJE': return '💬';
      case 'NUEVA_VALORACION': return '⭐';
      case 'PRESTAMO_VENCE_MANANA': return '⏰';
      case 'PRESTAMO_RETRASADO': return '⚠️';
      default: return '🔔';
    }
  }
}