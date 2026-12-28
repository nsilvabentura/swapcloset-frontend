import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { InteraccionService } from '../servicios/interaccion.service';
import { NotificacionResponse } from '../modelos/swapcloset.models';

@Component({
  selector: 'app-notificaciones',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="notif-page">
      <!-- CABECERA JUVENIL A JUEGO CON EXPLORAR Y LOGIN -->
      <header class="cabecera-notif">
        <div class="cabecera-top">
          <div>
            <p class="eyebrow">🔔 Tu actividad</p>
            <h2>Notificaciones <span>recientes</span></h2>
          </div>

          <span class="contador-pill" [class.tiene-nuevas]="noLeidas > 0">
            {{ noLeidas > 0 ? noLeidas + ' nuevas' : '✨ Al día' }}
          </span>
        </div>
      </header>

      <!-- ESTADO VACÍO -->
      <div *ngIf="lista.length === 0" class="tarjeta estado-vacio">
        <div class="icono-vacio">🔔</div>
        <h3>Todo tranquilo por aquí</h3>
        <p>No tienes notificaciones todavía. Cuando alguien quiera intercambiar o pedir una prenda, te avisaremos aquí.</p>
      </div>

      <!-- LISTADO DE NOTIFICACIONES -->
      <div class="lista-notif" *ngIf="lista.length > 0">
        <div
          *ngFor="let n of lista"
          class="tarjeta notif"
          [class.no-leida]="!n.leida"
          (click)="leer(n)">

          <div class="notif-icono" [class.icono-coral]="!n.leida">
            <span>{{ iconoPorTipo(n.tipo) }}</span>
            <span *ngIf="!n.leida" class="punto-nuevo"></span>
          </div>

          <div class="notif-cuerpo">
            <div class="notif-meta-top">
              <span class="tipo-pill" [class.tipo-coral]="!n.leida">{{ n.tipo }}</span>
              <span class="estado-texto" [class.estado-nuevo]="!n.leida">
                {{ n.leida ? '✓ Leída' : 'Toca para leer' }}
              </span>
            </div>

            <p>{{ n.mensaje }}</p>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    /* ============ PALETA JUVENIL SWAPCLOSET ============ */
    :host {
      --verde: #16a37a;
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

    .notif-page {
      display: flex;
      flex-direction: column;
      gap: 14px;
      padding-bottom: 14px;
    }

    /* ============ ANIMACIONES KEYFRAMES ============ */
    @keyframes entrarNotif {
      from {
        opacity: 0;
        transform: translateY(12px) scale(0.98);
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

    @keyframes pulsoNuevo {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.22); }
    }

    /* ============ CABECERA DEGRADADA ============ */
    .cabecera-notif {
      padding: 16px 18px;
      border-radius: 22px;
      background: linear-gradient(135deg, var(--verde-claro) 0%, #ffffff 65%, var(--coral-claro) 100%);
      border: 1px solid #dcf3eb;
      box-shadow: 0 6px 20px rgba(19, 42, 36, 0.06);
    }

    .cabecera-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
    }

    .eyebrow {
      font-size: 0.78rem;
      font-weight: 800;
      color: var(--verde);
      margin: 0 0 2px 0;
    }

    h2 {
      font-size: 1.48rem;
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
      color: var(--verde);
      border: 1.5px solid #d4efe5;
      font-size: 0.76rem;
      font-weight: 800;
      padding: 6px 12px;
      border-radius: 999px;
      white-space: nowrap;
      box-shadow: 0 2px 8px rgba(22, 163, 122, 0.1);
    }

    .contador-pill.tiene-nuevas {
      background: var(--coral);
      border-color: var(--coral);
      color: #ffffff;
      box-shadow: 0 4px 12px rgba(255, 77, 94, 0.3);
    }

    /* ============ TARJETAS BASE ============ */
    .tarjeta {
      background: #ffffff;
      border-radius: 22px;
      border: 1px solid #e9f2ef;
      box-shadow: 0 6px 20px rgba(19, 42, 36, 0.07);
    }

    /* ============ ESTADO VACÍO ============ */
    .estado-vacio {
      text-align: center;
      padding: 34px 20px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      animation: entrarNotif 0.35s ease;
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

    /* ============ LISTA Y TARJETAS DE NOTIFICACIÓN ============ */
    .lista-notif {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .notif {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 14px;
      cursor: pointer;
      opacity: 0.88;
      animation: entrarNotif 0.35s ease backwards;
      transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.2s ease, opacity 0.2s ease, background 0.2s ease;
    }

    .notif:nth-child(2) { animation-delay: 0.04s; }
    .notif:nth-child(3) { animation-delay: 0.08s; }
    .notif:nth-child(4) { animation-delay: 0.12s; }
    .notif:nth-child(5) { animation-delay: 0.16s; }
    .notif:nth-child(6) { animation-delay: 0.20s; }

    .notif:hover {
      opacity: 1;
      transform: translateY(-2px);
      box-shadow: 0 10px 24px rgba(19, 42, 36, 0.11);
    }

    .notif:active {
      transform: scale(0.97);
    }

    .notif.no-leida {
      opacity: 1;
      border: 1.5px solid #fecdd3;
      background: linear-gradient(135deg, var(--coral-claro) 0%, #ffffff 58%);
      box-shadow: 0 8px 22px rgba(255, 77, 94, 0.14);
    }

    /* ============ AVATAR / ICONO CIRCULAR ============ */
    .notif-icono {
      position: relative;
      flex-shrink: 0;
      width: 44px;
      height: 44px;
      border-radius: 15px;
      background: var(--verde-claro);
      display: grid;
      place-items: center;
      font-size: 1.25rem;
      transition: transform 0.2s ease;
    }

    .notif:hover .notif-icono {
      transform: scale(1.06);
    }

    .notif-icono.icono-coral {
      background: #ffffff;
      box-shadow: 0 3px 10px rgba(255, 77, 94, 0.2);
    }

    .punto-nuevo {
      position: absolute;
      top: -3px;
      right: -3px;
      width: 11px;
      height: 11px;
      border-radius: 50%;
      background: var(--coral);
      border: 2px solid #ffffff;
      animation: pulsoNuevo 1.8s ease-in-out infinite;
    }

    /* ============ TEXTO Y ETIQUETAS ============ */
    .notif-cuerpo {
      flex: 1;
      min-width: 0;
    }

    .notif-meta-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      margin-bottom: 6px;
    }

    .tipo-pill {
      display: inline-block;
      padding: 3px 10px;
      border-radius: 999px;
      font-size: 0.68rem;
      font-weight: 800;
      letter-spacing: 0.2px;
      background: var(--lila-claro);
      color: var(--lila);
    }

    .tipo-pill.tipo-coral {
      background: var(--coral);
      color: #ffffff;
    }

    .estado-texto {
      font-size: 0.72rem;
      font-weight: 700;
      color: var(--gris);
      white-space: nowrap;
    }

    .estado-texto.estado-nuevo {
      color: var(--coral-oscuro);
      font-weight: 800;
    }

    .notif p {
      font-size: 0.91rem;
      font-weight: 500;
      line-height: 1.42;
      color: var(--tinta);
      margin: 0;
    }

    .notif.no-leida p {
      font-weight: 700;
    }
  `]
})
export class NotificacionesComponent implements OnInit {
  lista: NotificacionResponse[] = [];

  constructor(private interaccionService: InteraccionService) {}

  get noLeidas(): number {
    return this.lista.filter(n => !n.leida).length;
  }

  ngOnInit(): void {
    this.interaccionService.listarNotificaciones().subscribe(res => {
      this.lista = res.content;
    });
  }

  leer(n: NotificacionResponse): void {
    if (!n.leida) {
      this.interaccionService.marcarLeida(n.id).subscribe(() => {
        n.leida = true;
      });
    }
  }

  iconoPorTipo(tipo?: string): string {
    const t = (tipo || '').toUpperCase();
    if (t.includes('ACEPT')) return '✅';
    if (t.includes('RECHAZ') || t.includes('CANCEL')) return '❌';
    if (t.includes('SOLICIT') || t.includes('TRUEQUE') || t.includes('INTERCAMBIO')) return '🔄';
    if (t.includes('MENSAJE') || t.includes('CHAT')) return '💬';
    return '🔔';
  }
}