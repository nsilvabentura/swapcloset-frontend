import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { PrendaService } from '../servicios/prenda.service';
import { SolicitudService } from '../servicios/solicitud.service';
import { UsuarioService } from '../servicios/usuario.service';
import { AuthService } from '../servicios/auth.service';
import { ErrorApi, PrendaResponse, PrendaTarjeta } from '../modelos/swapcloset.models';

@Component({
  selector: 'app-prenda-detalle',
  imports: [FormsModule, RouterLink],
  templateUrl: './prenda-detalle.component.html',
  styleUrl: './prenda-detalle.component.css'
})
export class PrendaDetalleComponent implements OnInit {

  prenda?: PrendaResponse;
  misPrendas: PrendaTarjeta[] = [];
  esMia = false;
  error = '';

  // Datos del formulario de solicitud
  tipo = 'INTERCAMBIO';
  prendaOfrecidaId: number | null = null;
  fechaInicio = '';
  fechaFin = '';

  constructor(
    private prendaService: PrendaService,
    private solicitudService: SolicitudService,
    private usuarioService: UsuarioService,
    private auth: AuthService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    // El id viene en la ruta: /prenda/4
    const id = Number(this.route.snapshot.paramMap.get('id'));

    this.prendaService.obtenerDetalle(id).subscribe(prenda => {
      this.prenda = prenda;
      this.esMia = prenda.propietarioId === this.auth.obtenerUsuarioId();
      if (prenda.modalidad === 'PRESTAMO') {
        this.tipo = 'PRESTAMO';
      }
    });

    // Mis prendas que puedo ofrecer si es un intercambio
    this.usuarioService.misPrendasDisponibles().subscribe(lista => {
      this.misPrendas = lista;
    });
  }

  enviarSolicitud(): void {
    if (!this.prenda) {
      return;
    }
    this.error = '';

    const esIntercambio = this.tipo === 'INTERCAMBIO';

    this.solicitudService.crear({
      tipo: this.tipo,
      prendaSolicitadaId: this.prenda.id,
      prendaOfrecidaId: esIntercambio ? this.prendaOfrecidaId : null,
      fechaInicio: esIntercambio ? null : this.fechaInicio,
      fechaFin: esIntercambio ? null : this.fechaFin
    }).subscribe({
      next: () => this.router.navigate(['/solicitudes']),
      error: (respuesta) => {
        const error: ErrorApi = respuesta.error;
        this.error = error?.detail || 'No se pudo enviar la solicitud';
      }
    });
  }
}