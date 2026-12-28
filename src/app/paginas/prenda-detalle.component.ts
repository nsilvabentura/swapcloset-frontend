import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { PrendaService } from '../servicios/prenda.service';
import { SolicitudService } from '../servicios/solicitud.service';
import { UsuarioService } from '../servicios/usuario.service';
import { AuthService } from '../servicios/auth.service';
import { ErrorApi, PrendaResponse, PrendaTarjeta } from '../modelos/swapcloset.models';

@Component({
  selector: 'app-prenda-detalle',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <section class="detalle-page">
      <a routerLink="/explorar" class="volver">← Volver al catálogo</a>

      <div *ngIf="prenda" class="detalle">
        <!-- GALERÍA DE IMAGEN -->
        <div class="galeria">
          <img
            *ngIf="prenda.fotos && prenda.fotos.length > 0"
            [src]="prenda.fotos[0].url"
            [alt]="prenda.titulo" />
          <div *ngIf="!prenda.fotos || prenda.fotos.length === 0" class="sin-foto-grande">👗</div>
          <span class="categoria-pill">{{ prenda.categoriaNombre }}</span>
        </div>

        <!-- FICHA DE DETALLES -->
        <div class="tarjeta info-card">
          <div class="cabecera">
            <span class="badge"
              [class.badge-intercambio]="prenda.modalidad === 'INTERCAMBIO'"
              [class.badge-prestamo]="prenda.modalidad === 'PRESTAMO'"
              [class.badge-ambas]="prenda.modalidad === 'AMBAS'">
              {{ prenda.modalidad }}
            </span>
            <span class="talla">Talla {{ prenda.talla }}</span>
          </div>

          <h2>{{ prenda.titulo }}</h2>
          <p class="marca">{{ prenda.marca || 'Sin marca' }} · {{ prenda.estadoUso }}</p>
          <p class="desc">{{ prenda.descripcion }}</p>

          <div class="propietario">
            <div class="mini-avatar">{{ prenda.propietarioUsername[0] }}</div>
            <div class="prop-datos">
              <span class="prop-label">Propietario</span>
              <b>&#64;{{ prenda.propietarioUsername }} · 📍 {{ prenda.ciudad }}</b>
            </div>
          </div>
        </div>

        <!-- AVISO SI LA PRENDA ES DEL PROPIO USUARIO -->
        <div *ngIf="esMia" class="tarjeta mia-card">
          <span>✨ Esta prenda forma parte de tu armario publicado.</span>
        </div>

        <!-- FORMULARIO DE SOLICITUD -->
        <div *ngIf="!esMia" class="tarjeta solicitud-card">
          <p class="eyebrow">🤝 Haz tu propuesta</p>
          <h3>Solicitar esta <span>prenda</span></h3>

          <div *ngIf="error" class="error-msg">{{ error }}</div>

          <div class="campo">
            <label>Tipo de solicitud</label>
            <select [(ngModel)]="tipo">
              <option *ngIf="prenda.modalidad !== 'PRESTAMO'" value="INTERCAMBIO">🔄 Intercambio</option>
              <option *ngIf="prenda.modalidad !== 'INTERCAMBIO'" value="PRESTAMO">🤝 Préstamo</option>
            </select>
          </div>

          <div *ngIf="tipo === 'INTERCAMBIO'" class="campo">
            <label>Elige una prenda de tu armario para ofrecer</label>
            <select [(ngModel)]="prendaOfrecidaId">
              <option [ngValue]="null">-- Selecciona tu prenda --</option>
              <option *ngFor="let m of misPrendas" [ngValue]="m.id">{{ m.titulo }} (Talla {{ m.talla }})</option>
            </select>
          </div>

          <div *ngIf="tipo === 'PRESTAMO'" class="fila-2">
            <div class="campo">
              <label>Fecha inicio</label>
              <input type="date" [(ngModel)]="fechaInicio" />
            </div>
            <div class="campo">
              <label>Fecha fin</label>
              <input type="date" [(ngModel)]="fechaFin" />
            </div>
          </div>

          <button type="button" class="btn-primario" (click)="enviarSolicitud()">
            Enviar solicitud
          </button>
        </div>
      </div>
    </section>
  `,
  styles: [`
    /* ============ PALETA JUVENIL SWAPCLOSET ============ */
    :host {
      --verde: #16a37a;
      --verde-hover: #128564;
      --verde-claro: #e6fbf4;
      --coral: #ff4d5e;
      --coral-claro: #ffe8eb;
      --coral-oscuro: #be123c;
      --lila: #7c3aed;
      --lila-claro: #f3e8ff;
      --tinta: #132a24;
      --gris: #5b6e68;
      --borde: #d5e3de;
      display: block;
      color: var(--tinta);
    }

    /* ============ ANIMACIONES KEYFRAMES ============ */
    @keyframes entrarBloque {
      from {
        opacity: 0;
        transform: translateY(14px) scale(0.98);
      }
      to {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
    }

    @keyframes flotarSuave {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-6px); }
    }

    @keyframes sacudirError {
      0%, 100% { transform: translateX(0); }
      25% { transform: translateX(-5px); }
      75% { transform: translateX(5px); }
    }

    .detalle-page {
      padding-bottom: 16px;
    }

    /* ============ ENLACE VOLVER ============ */
    .volver {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      margin-bottom: 12px;
      padding: 7px 14px;
      background: #ffffff;
      border: 1.5px solid var(--borde);
      border-radius: 999px;
      color: var(--tinta);
      text-decoration: none;
      font-size: 0.84rem;
      font-weight: 700;
      transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1), border-color 0.15s ease;
    }

    .volver:hover {
      border-color: var(--verde);
      transform: translateX(-2px);
    }

    .volver:active {
      transform: scale(0.96);
    }

    /* ============ GALERÍA DE IMAGEN ============ */
    .galeria {
      position: relative;
      height: 275px;
      background: linear-gradient(155deg, var(--verde-claro) 0%, #f7fcfa 55%, var(--coral-claro) 100%);
      border-radius: 24px;
      border: 1px solid #dcf3eb;
      box-shadow: 0 8px 24px rgba(19, 42, 36, 0.08);
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
      animation: entrarBloque 0.32s ease-out;
    }

    .galeria img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.4s ease;
    }

    .galeria:hover img {
      transform: scale(1.04);
    }

    .sin-foto-grande {
      font-size: 4.4rem;
      animation: flotarSuave 3s ease-in-out infinite;
    }

    .categoria-pill {
      position: absolute;
      bottom: 12px;
      left: 12px;
      background: rgba(19, 42, 36, 0.78);
      backdrop-filter: blur(6px);
      color: #ffffff;
      font-size: 0.74rem;
      font-weight: 800;
      padding: 5px 12px;
      border-radius: 999px;
    }

    /* ============ TARJETAS ============ */
    .tarjeta {
      background: #ffffff;
      border-radius: 22px;
      border: 1px solid #e9f2ef;
      box-shadow: 0 6px 20px rgba(19, 42, 36, 0.07);
      padding: 18px;
      margin-top: 14px;
      animation: entrarBloque 0.36s ease-out backwards;
    }

    .info-card {
      animation-delay: 0.05s;
    }

    .solicitud-card,
    .mia-card {
      animation-delay: 0.1s;
    }

    .cabecera {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 10px;
    }

    .badge {
      display: inline-block;
      padding: 4px 12px;
      border-radius: 999px;
      font-size: 0.72rem;
      font-weight: 800;
    }

    .badge-intercambio {
      background: var(--coral-claro);
      color: var(--coral-oscuro);
    }

    .badge-prestamo {
      background: #d1fae5;
      color: #065f46;
    }

    .badge-ambas {
      background: var(--lila-claro);
      color: var(--lila);
    }

    .talla {
      background: var(--verde-claro);
      color: var(--verde);
      font-weight: 800;
      font-size: 0.8rem;
      padding: 4px 12px;
      border-radius: 999px;
    }

    h2 {
      font-size: 1.42rem;
      font-weight: 800;
      letter-spacing: -0.4px;
      color: var(--tinta);
      margin: 0 0 4px 0;
    }

    .marca {
      font-size: 0.84rem;
      font-weight: 700;
      color: var(--verde);
      margin: 0 0 12px 0;
    }

    .desc {
      font-size: 0.92rem;
      line-height: 1.5;
      color: var(--tinta);
      margin: 0 0 14px 0;
    }

    .propietario {
      display: flex;
      align-items: center;
      gap: 10px;
      background: #f6fbf9;
      border: 1px solid #e9f2ef;
      border-radius: 15px;
      padding: 10px 12px;
    }

    .mini-avatar {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: linear-gradient(135deg, var(--coral) 0%, #ff7a85 100%);
      color: #ffffff;
      font-weight: 800;
      font-size: 0.95rem;
      text-transform: uppercase;
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }

    .prop-datos {
      display: flex;
      flex-direction: column;
      font-size: 0.84rem;
    }

    .prop-label {
      font-size: 0.72rem;
      font-weight: 700;
      color: var(--gris);
    }

    .prop-datos b {
      color: var(--tinta);
    }

    .mia-card {
      text-align: center;
      background: var(--lila-claro);
      border-color: #e9d5ff;
      color: var(--lila);
      font-size: 0.88rem;
      font-weight: 800;
    }

    /* ============ FORMULARIO DE SOLICITUD ============ */
    .solicitud-card {
      background: linear-gradient(155deg, var(--verde-claro) 0%, #ffffff 38%, var(--coral-claro) 100%);
      border: 1px solid #dcf3eb;
    }

    .eyebrow {
      font-size: 0.76rem;
      font-weight: 800;
      color: var(--verde);
      margin: 0 0 2px 0;
    }

    h3 {
      font-size: 1.25rem;
      font-weight: 800;
      letter-spacing: -0.3px;
      color: var(--tinta);
      margin: 0 0 14px 0;
    }

    h3 span {
      color: var(--coral);
    }

    .error-msg {
      background: var(--coral-claro);
      color: var(--coral-oscuro);
      border: 1px solid #fecdd3;
      border-radius: 14px;
      padding: 10px 12px;
      font-size: 0.86rem;
      font-weight: 600;
      margin-bottom: 12px;
      animation: sacudirError 0.3s ease;
    }

    .campo {
      display: flex;
      flex-direction: column;
      gap: 6px;
      margin-bottom: 14px;
      min-width: 0;
    }

    .campo label {
      font-size: 0.82rem;
      font-weight: 700;
      color: var(--tinta);
    }

    .campo select,
    .campo input[type="date"] {
      width: 100%;
      min-width: 0;
      min-height: 46px;
      padding: 0 12px;
      border-radius: 14px;
      border: 1.5px solid var(--borde);
      background: #ffffff;
      color: var(--tinta);
      font-size: 0.9rem;
      font-weight: 600;
      outline: none;
      transition: border-color 0.15s ease, box-shadow 0.15s ease;
    }

    .campo select:focus,
    .campo input[type="date"]:focus {
      border-color: var(--verde);
      box-shadow: 0 0 0 3px rgba(22, 163, 122, 0.18);
    }

    .fila-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
    }

    .btn-primario {
      width: 100%;
      min-height: 48px;
      margin-top: 4px;
      padding: 0 18px;
      font-size: 0.96rem;
      font-weight: 800;
      color: #ffffff;
      background: var(--verde);
      border: 2px solid var(--verde);
      border-radius: 15px;
      cursor: pointer;
      box-shadow: 0 6px 16px rgba(22, 163, 122, 0.24);
      transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1), background 0.15s ease, border-color 0.15s ease;
    }

    .btn-primario:hover {
      background: var(--verde-hover);
      border-color: var(--verde-hover);
      transform: translateY(-1px);
    }

    .btn-primario:active {
      transform: scale(0.96);
    }
  `]
})
export class PrendaDetalleComponent implements OnInit {
  prenda?: PrendaResponse;
  misPrendas: PrendaTarjeta[] = [];
  esMia = false;
  tipo = 'INTERCAMBIO';
  prendaOfrecidaId: number | null = null;
  fechaInicio = '';
  fechaFin = '';
  error = '';

  constructor(
    public prendaService: PrendaService,
    private solicitudService: SolicitudService,
    private usuarioService: UsuarioService,
    private auth: AuthService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    const miId = this.auth.obtenerUsuarioId();

    this.prendaService.obtenerDetalle(id).subscribe(p => {
      this.prenda = p;
      this.esMia = (p.propietarioId === miId);
      if (p.modalidad === 'PRESTAMO') {
        this.tipo = 'PRESTAMO';
      }
    });

      this.usuarioService.misPrendasDisponibles().subscribe(lista => {
        this.misPrendas = lista;
      });
  }

  enviarSolicitud(): void {
    if (!this.prenda) return;
    this.error = '';

    this.solicitudService.crear({
      tipo: this.tipo,
      prendaSolicitadaId: this.prenda.id,
      prendaOfrecidaId: this.tipo === 'INTERCAMBIO' ? this.prendaOfrecidaId : null,
      fechaInicio: this.tipo === 'PRESTAMO' ? this.fechaInicio : null,
      fechaFin: this.tipo === 'PRESTAMO' ? this.fechaFin : null
    }).subscribe({
      next: () => {
        this.router.navigate(['/solicitudes']);
      },
            error: (respuesta) => {
        const error: ErrorApi = respuesta.error;
        this.error = error?.detail || 'No se pudo enviar la solicitud';
      }
    });
  }
}