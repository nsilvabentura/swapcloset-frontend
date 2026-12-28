import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SolicitudService } from '../servicios/solicitud.service';
import { InteraccionService } from '../servicios/interaccion.service';
import { AuthService } from '../servicios/auth.service';
import { MensajeResponse, SolicitudResponse } from '../modelos/swapcloset.models';

@Component({
  selector: 'app-solicitudes',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <section class="solicitudes-page">
      <!-- CABECERA JUVENIL -->
      <header class="cabecera-solicitudes">
        <div>
          <p class="eyebrow">🔄 Tu actividad</p>
          <h2>Mis intercambios <span>y préstamos</span></h2>
        </div>
        <span class="contador-pill">{{ recibidas.length + enviadas.length }} total</span>
      </header>

      <!-- PESTAÑAS -->
      <div class="tabs">
        <button type="button" [class.activo]="vista === 'recibidas'" (click)="vista = 'recibidas'">
          📥 Recibidas ({{ recibidas.length }})
        </button>
        <button type="button" [class.activo]="vista === 'enviadas'" (click)="vista = 'enviadas'">
          📤 Enviadas ({{ enviadas.length }})
        </button>
      </div>

      <!-- ESTADO VACÍO CUANDO HAY 0 SOLICITUDES -->
      <div *ngIf="listaActual.length === 0" class="tarjeta estado-vacio">
        <div class="icono-vacio">{{ vista === 'recibidas' ? '📥' : '📤' }}</div>
        <h3>{{ vista === 'recibidas' ? 'Aún no has recibido solicitudes' : 'No has enviado solicitudes' }}</h3>
        <p>
          {{ vista === 'recibidas'
            ? 'Cuando alguien quiera intercambiar o pedir prestada una prenda de tu armario, aparecerá aquí.'
            : 'Entra en Explorar, elige una prenda que te guste y envía tu primera propuesta.' }}
        </p>
        <a *ngIf="vista === 'enviadas'" routerLink="/explorar" class="btn-explorar">
          ✨ Explorar prendas
        </a>
      </div>

      <!-- LISTADO DE SOLICITUDES -->
      <div *ngFor="let s of listaActual" class="tarjeta solicitud-card">
        <div class="fila-top">
          <span class="badge"
            [class.badge-intercambio]="s.tipo === 'INTERCAMBIO'"
            [class.badge-prestamo]="s.tipo === 'PRESTAMO'"
            [class.badge-ambas]="s.tipo !== 'INTERCAMBIO' && s.tipo !== 'PRESTAMO'">
            {{ s.tipo }}
          </span>
          <span class="estado"
            [class.estado-pendiente]="s.estado === 'PENDIENTE'"
            [class.estado-aceptada]="s.estado === 'ACEPTADA'"
            [class.estado-rechazada]="s.estado === 'RECHAZADA' || s.estado === 'CANCELADA'"
            [class.estado-finalizada]="s.estado === 'FINALIZADA'">
            {{ s.estado }}
          </span>
        </div>

        <h3>{{ s.prendaSolicitadaTitulo }}</h3>
        <p class="sub" *ngIf="s.prendaOfrecidaTitulo">🔄 A cambio de: <b>{{ s.prendaOfrecidaTitulo }}</b></p>
        <p class="sub" *ngIf="s.fechaInicio">📅 Del {{ s.fechaInicio }} al {{ s.fechaFin }}</p>
        <p class="sub">👤 Solicitante: <b>&#64;{{ s.solicitanteUsername }}</b></p>

        <div class="acciones">
          <button type="button" *ngIf="vista === 'recibidas' && s.estado === 'PENDIENTE'" class="btn-ok" (click)="aceptar(s.id)">
            ✓ Aceptar
          </button>
          <button type="button" *ngIf="vista === 'recibidas' && s.estado === 'PENDIENTE'" class="btn-no" (click)="rechazar(s.id)">
            ✕ Rechazar
          </button>
          <button type="button" *ngIf="vista === 'enviadas' && s.estado === 'PENDIENTE'" class="btn-no" (click)="cancelar(s.id)">
            Cancelar
          </button>
          <button type="button" *ngIf="s.estado === 'ACEPTADA'" class="btn-ok" (click)="finalizar(s.id)">
            ✓ Marcar finalizada
          </button>
          <button type="button" class="btn-secundario" (click)="abrirChat(s)">
            💬 Chat / Valorar
          </button>
        </div>
      </div>

      <!-- CAJA DE CHAT Y VALORACIÓN -->
      <div *ngIf="activa" class="tarjeta chat-box">
        <div class="fila-top chat-header">
          <b>💬 Chat: {{ activa.prendaSolicitadaTitulo }}</b>
          <button type="button" class="btn-secundario btn-cerrar" (click)="activa = undefined">Cerrar</button>
        </div>

        <div class="mensajes">
          <p *ngIf="mensajes.length === 0" class="chat-vacio">
            👋 Aún no hay mensajes. ¡Escribe para acordar la entrega!
          </p>
          <div *ngFor="let m of mensajes" class="msg" [class.mio]="m.autorId === miId">
            <small>&#64;{{ m.autorUsername }}</small>
            <p>{{ m.contenido }}</p>
          </div>
        </div>

        <div class="enviar-row">
          <input [(ngModel)]="nuevoMensaje" (keyup.enter)="mandarMensaje()" placeholder="Escribe un mensaje..." />
          <button type="button" class="btn-primario" (click)="mandarMensaje()">Enviar</button>
        </div>

        <div *ngIf="activa.estado === 'FINALIZADA'" class="valorar-box">
          <h4>⭐ Valorar intercambio</h4>
          <div class="enviar-row">
            <select [(ngModel)]="puntuacion">
              <option [ngValue]="5">5 ★</option>
              <option [ngValue]="4">4 ★</option>
              <option [ngValue]="3">3 ★</option>
              <option [ngValue]="2">2 ★</option>
              <option [ngValue]="1">1 ★</option>
            </select>
            <input [(ngModel)]="comentarioVal" placeholder="Comentario opcional..." />
            <button type="button" class="btn-ok" (click)="enviarValoracion()">Enviar</button>
          </div>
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

    @keyframes entrarMensaje {
      from {
        opacity: 0;
        transform: translateY(8px) scale(0.95);
      }
      to {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
    }

    @keyframes flotarSuave {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-5px); }
    }

    .solicitudes-page {
      display: flex;
      flex-direction: column;
      gap: 12px;
      padding-bottom: 16px;
    }

    /* ============ CABECERA DEGRADADA ============ */
    .cabecera-solicitudes {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      padding: 16px 18px;
      border-radius: 22px;
      background: linear-gradient(135deg, var(--verde-claro) 0%, #ffffff 65%, var(--coral-claro) 100%);
      border: 1px solid #dcf3eb;
      box-shadow: 0 6px 20px rgba(19, 42, 36, 0.06);
      animation: entrarBloque 0.32s ease-out;
    }

    .eyebrow {
      font-size: 0.78rem;
      font-weight: 800;
      color: var(--verde);
      margin: 0 0 2px 0;
    }

    h2 {
      font-size: 1.46rem;
      font-weight: 800;
      letter-spacing: -0.5px;
      color: var(--tinta);
      margin: 0;
      line-height: 1.15;
    }

    h2 span {
      color: var(--coral);
    }

    .contador-pill {
      background: #ffffff;
      color: var(--tinta);
      border: 1.5px solid #d4efe5;
      font-size: 0.76rem;
      font-weight: 800;
      padding: 6px 12px;
      border-radius: 999px;
      white-space: nowrap;
      box-shadow: 0 2px 8px rgba(22, 163, 122, 0.12);
    }

    /* ============ PESTAÑAS RECIBIDAS / ENVIADAS ============ */
    .tabs {
      display: flex;
      gap: 4px;
      background: var(--verde-claro);
      border: 1px solid #d4efe5;
      border-radius: 15px;
      padding: 4px;
    }

    .tabs button {
      flex: 1;
      min-height: 40px;
      border: none;
      background: transparent;
      color: var(--gris);
      padding: 8px 10px;
      border-radius: 11px;
      font-size: 0.85rem;
      font-weight: 800;
      cursor: pointer;
      transition: background 0.2s ease, color 0.2s ease, box-shadow 0.2s ease, transform 0.15s ease;
    }

    .tabs button:active {
      transform: scale(0.97);
    }

    .tabs button.activo {
      background: #ffffff;
      color: var(--verde);
      box-shadow: 0 3px 10px rgba(19, 42, 36, 0.09);
    }

    /* ============ TARJETAS Y ESTADO VACÍO ============ */
    .tarjeta {
      background: #ffffff;
      border-radius: 22px;
      border: 1px solid #e9f2ef;
      box-shadow: 0 6px 20px rgba(19, 42, 36, 0.07);
      padding: 16px;
      animation: entrarBloque 0.35s ease backwards;
    }

    .solicitud-card {
      transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.2s ease;
    }

    .solicitud-card:nth-child(3) { animation-delay: 0.04s; }
    .solicitud-card:nth-child(4) { animation-delay: 0.08s; }
    .solicitud-card:nth-child(5) { animation-delay: 0.12s; }

    .solicitud-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 10px 24px rgba(19, 42, 36, 0.11);
    }

    .estado-vacio {
      text-align: center;
      padding: 34px 20px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
    }

    .icono-vacio {
      width: 66px;
      height: 66px;
      border-radius: 50%;
      background: linear-gradient(135deg, var(--verde-claro) 0%, var(--lila-claro) 100%);
      display: grid;
      place-items: center;
      font-size: 1.8rem;
      margin-bottom: 4px;
      animation: flotarSuave 2.8s ease-in-out infinite;
    }

    .estado-vacio h3 {
      font-size: 1.06rem;
      font-weight: 800;
      color: var(--tinta);
      margin: 0;
    }

    .estado-vacio p {
      font-size: 0.88rem;
      line-height: 1.45;
      color: var(--gris);
      max-width: 270px;
      margin: 0;
    }

    .btn-explorar {
      display: inline-block;
      margin-top: 6px;
      padding: 10px 18px;
      border-radius: 13px;
      background: var(--coral);
      color: #ffffff;
      text-decoration: none;
      font-size: 0.86rem;
      font-weight: 800;
      box-shadow: 0 4px 12px rgba(255, 77, 94, 0.26);
      transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    .btn-explorar:active {
      transform: scale(0.95);
    }

    .fila-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
    }

    .badge {
      display: inline-block;
      padding: 4px 11px;
      border-radius: 999px;
      font-size: 0.7rem;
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

    .estado {
      font-size: 0.72rem;
      font-weight: 800;
      padding: 3px 10px;
      border-radius: 999px;
      background: #f1f5f4;
      color: var(--gris);
    }

    .estado-pendiente {
      background: #fef3c7;
      color: #b45309;
    }

    .estado-aceptada {
      background: var(--verde-claro);
      color: var(--verde);
    }

    .estado-rechazada {
      background: var(--coral-claro);
      color: var(--coral-oscuro);
    }

    .estado-finalizada {
      background: var(--lila-claro);
      color: var(--lila);
    }

    .solicitud-card h3 {
      font-size: 1.06rem;
      font-weight: 800;
      color: var(--tinta);
      margin: 9px 0 6px 0;
    }

    .sub {
      font-size: 0.84rem;
      color: var(--gris);
      margin: 0 0 4px 0;
    }

    .sub b {
      color: var(--tinta);
    }

    /* ============ BOTONES DE ACCIÓN ============ */
    .acciones {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 12px;
      padding-top: 10px;
      border-top: 1px solid #eef3f1;
    }

    .btn-ok,
    .btn-no,
    .btn-secundario,
    .btn-primario {
      min-height: 38px;
      padding: 0 14px;
      border-radius: 13px;
      font-size: 0.82rem;
      font-weight: 800;
      cursor: pointer;
      transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1), background 0.15s ease, border-color 0.15s ease;
    }

    .btn-ok:active,
    .btn-no:active,
    .btn-secundario:active,
    .btn-primario:active {
      transform: scale(0.95);
    }

    .btn-ok {
      background: var(--verde);
      color: #ffffff;
      border: 1.5px solid var(--verde);
      box-shadow: 0 4px 10px rgba(22, 163, 122, 0.2);
    }

    .btn-ok:hover {
      background: var(--verde-hover);
      border-color: var(--verde-hover);
    }

    .btn-no {
      background: var(--coral-claro);
      color: var(--coral-oscuro);
      border: 1.5px solid #fecdd3;
    }

    .btn-no:hover {
      background: #ffd6dc;
    }

    .btn-secundario {
      background: #ffffff;
      color: var(--tinta);
      border: 1.5px solid var(--borde);
    }

    .btn-secundario:hover {
      background: var(--verde-claro);
      border-color: var(--verde);
      color: var(--verde);
    }

    /* ============ CAJA DE CHAT Y VALORACIÓN ============ */
    .chat-box {
      margin-top: 4px;
      border: 2px solid var(--verde);
      background: linear-gradient(155deg, var(--verde-claro) 0%, #ffffff 28%, var(--lila-claro) 100%);
    }

    .chat-header b {
      font-size: 0.96rem;
      color: var(--tinta);
    }

    .btn-cerrar {
      min-height: 32px;
      padding: 0 11px;
      font-size: 0.78rem;
    }

    .mensajes {
      max-height: 215px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin: 12px 0;
      padding: 6px 2px;
      scrollbar-width: thin;
      scrollbar-color: rgba(19, 42, 36, 0.18) transparent;
    }

    .chat-vacio {
      text-align: center;
      font-size: 0.82rem;
      color: var(--gris);
      background: rgba(255, 255, 255, 0.75);
      padding: 12px;
      border-radius: 14px;
      margin: 0;
    }

    .msg {
      background: #ffffff;
      border: 1px solid #e6ecea;
      padding: 9px 12px;
      border-radius: 16px 16px 16px 4px;
      max-width: 82%;
      font-size: 0.86rem;
      box-shadow: 0 2px 6px rgba(19, 42, 36, 0.04);
      animation: entrarMensaje 0.22s ease-out;
    }

    .msg small {
      display: block;
      font-size: 0.72rem;
      font-weight: 800;
      color: var(--lila);
      margin-bottom: 2px;
    }

    .msg p {
      margin: 0;
      line-height: 1.38;
      color: var(--tinta);
    }

    .msg.mio {
      align-self: flex-end;
      background: var(--verde-claro);
      border-color: #c5efe0;
      border-radius: 16px 16px 4px 16px;
    }

    .msg.mio small {
      color: var(--verde);
    }

    .enviar-row {
      display: flex;
      gap: 6px;
      align-items: center;
    }

    .enviar-row input {
      flex: 1;
      min-width: 0;
      min-height: 42px;
      padding: 0 12px;
      border-radius: 13px;
      border: 1.5px solid var(--borde);
      background: #ffffff;
      color: var(--tinta);
      font-size: 0.86rem;
      outline: none;
    }

    .enviar-row select {
      width: 72px;
      flex-shrink: 0;
      min-height: 42px;
      padding: 0 8px;
      border-radius: 13px;
      border: 1.5px solid var(--borde);
      background: #ffffff;
      color: var(--tinta);
      font-size: 0.84rem;
      font-weight: 800;
      outline: none;
    }

    .enviar-row input:focus,
    .enviar-row select:focus {
      border-color: var(--verde);
      box-shadow: 0 0 0 3px rgba(22, 163, 122, 0.18);
    }

    .btn-primario {
      flex-shrink: 0;
      min-height: 42px;
      background: var(--verde);
      color: #ffffff;
      border: 1.5px solid var(--verde);
      box-shadow: 0 4px 10px rgba(22, 163, 122, 0.2);
    }

    .btn-primario:hover {
      background: var(--verde-hover);
      border-color: var(--verde-hover);
    }

    .valorar-box {
      margin-top: 14px;
      padding-top: 12px;
      border-top: 1px solid #dcf3eb;
    }

    .valorar-box h4 {
      font-size: 0.92rem;
      font-weight: 800;
      color: var(--tinta);
      margin: 0 0 8px 0;
    }
  `]
})

export class SolicitudesComponent implements OnInit {
  vista = 'recibidas';
  recibidas: SolicitudResponse[] = [];
  enviadas: SolicitudResponse[] = [];
  activa?: SolicitudResponse;
  mensajes: MensajeResponse[] = [];
  nuevoMensaje = '';
  puntuacion = 5;
  comentarioVal = '';
  miId = 0;

  constructor(
    private solicitudService: SolicitudService,
    private interaccionService: InteraccionService,
    private auth: AuthService
  ) {}

  get listaActual(): SolicitudResponse[] {
    if (this.vista === 'recibidas') {
      return this.recibidas;
    }
    return this.enviadas;
  }

  ngOnInit(): void {
    this.miId = this.auth.obtenerUsuarioId();
    this.cargar();
  }

  cargar(): void {
    this.solicitudService.listar('recibidas').subscribe(r => this.recibidas = r);
    this.solicitudService.listar('enviadas').subscribe(e => this.enviadas = e);
  }

  aceptar(id: number): void {
    this.solicitudService.cambiarEstado(id, 'ACEPTADA').subscribe(() => this.cargar());
  }

  rechazar(id: number): void {
    this.solicitudService.cambiarEstado(id, 'RECHAZADA').subscribe(() => this.cargar());
  }

  cancelar(id: number): void {
    this.solicitudService.cambiarEstado(id, 'CANCELADA').subscribe(() => this.cargar());
  }

  finalizar(id: number): void {
    this.solicitudService.cambiarEstado(id, 'FINALIZADA').subscribe(() => this.cargar());
  }

  abrirChat(s: SolicitudResponse): void {
    this.activa = s;
    this.interaccionService.listarMensajes(s.id).subscribe(res => {
      this.mensajes = res.content;
    });
  }

  mandarMensaje(): void {
    if (!this.activa || this.nuevoMensaje.trim() === '') return;

    this.interaccionService.enviarMensaje(this.activa.id, this.nuevoMensaje).subscribe(msg => {
      this.mensajes.push(msg);
      this.nuevoMensaje = '';
    });
  }

  enviarValoracion(): void {
    if (!this.activa) return;

    this.interaccionService.valorar(this.activa.id, this.puntuacion, this.comentarioVal).subscribe({
      next: () => alert('¡Valoración guardada!'),
      error: (err) => alert(err.error?.detail || 'Ya has valorado esta solicitud')
    });
  }
}