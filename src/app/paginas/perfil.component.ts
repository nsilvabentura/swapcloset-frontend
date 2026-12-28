import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { UsuarioService } from '../servicios/usuario.service';
import { PrendaService } from '../servicios/prenda.service';
import { AuthService } from '../servicios/auth.service';
import { ErrorApi } from '../modelos/swapcloset.models';

@Component({
  selector: 'app-perfil',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <section class="perfil-page">
      <!-- ESTADO DE CARGA -->
      <div *ngIf="cargando" class="estado-box">
        <div class="spinner"></div>
        <p>Cargando tu perfil y tu armario…</p>
      </div>

      <!-- MENSAJE DE ERROR SI FALLA EL BACKEND -->
      <div *ngIf="!cargando && error" class="error-card" role="alert">
        <p class="error-titulo">No se pudo cargar el perfil completo</p>
        <p class="error-detalle">{{ error }}</p>
        <button type="button" class="btn-reintentar" (click)="cargarDatos()">
          Reintentar
        </button>
      </div>

      <!-- CONTENIDO DEL PERFIL -->
      <ng-container *ngIf="!cargando && usuario">
        <!-- TARJETA CABECERA DE USUARIO -->
        <header class="card-usuario">
          <div class="avatar-circulo">
            <img
              *ngIf="usuario.fotoPerfil || usuario.avatarUrl"
              [src]="usuario.fotoPerfil || usuario.avatarUrl"
              [alt]="usuario.nombre"
              class="avatar-img" />
            <span *ngIf="!usuario.fotoPerfil && !usuario.avatarUrl" class="avatar-iniciales">
              {{ obtenerIniciales() }}
            </span>
          </div>

          <span class="badge-ciudad" *ngIf="usuario.ciudad">
            📍 {{ usuario.ciudad }}
          </span>

          <h1>{{ usuario.nombre }} {{ usuario.apellidos || '' }}</h1>
          <p class="username">&#64;{{ usuario.username }}</p>
          <p class="email" *ngIf="usuario.email">{{ usuario.email }}</p>

          <!-- ESTILOS FAVORITOS DEL USUARIO -->
          <div *ngIf="usuario.estilos?.length > 0" class="estilos-lista">
            <span *ngFor="let est of usuario.estilos" class="chip-estilo">
              {{ est.nombre || est }}
            </span>
          </div>

          <!-- MÉTRICAS RÁPIDAS -->
          <div class="stats-grid">
            <div class="stat-item">
              <strong>{{ prendas.length }}</strong>
              <span>Prendas</span>
            </div>
            <div class="stat-item">
              <strong>{{ usuario.mediaValoraciones }} ★</strong>
              <span>Valoración</span>
            </div>
          </div>
        </header>

        <!-- SECCIÓN MI ARMARIO -->
        <div class="seccion-header">
          <h2>Mi armario ({{ prendas.length }})</h2>
          <a routerLink="/publicar" class="btn-mini-publicar">+ Subir prenda</a>
        </div>

        <!-- ARMARIO VACÍO -->
        <div *ngIf="prendas.length === 0" class="armario-vacio">
          <p class="vacio-titulo">Tu armario aún está vacío</p>
          <p class="vacio-sub">Sube ropa que ya no uses para intercambiarla o prestarla.</p>
          <a routerLink="/publicar" class="btn-primario">Publicar mi primera prenda</a>
        </div>

        <!-- LISTADO DE PRENDAS PUBLICADAS -->
        <div *ngIf="prendas.length > 0" class="grid-prendas">
          <article *ngFor="let p of prendas" class="card-prenda">
            <a [routerLink]="['/prenda', p.id]" class="prenda-link">
              <div class="prenda-img-box">
                <img
                  [src]="p.imagenUrl || p.fotoUrl || 'logo.png'"
                  [alt]="p.titulo"
                  class="prenda-img" />
                <span class="tag-tipo" [class.prestamo]="p.tipo === 'PRESTAMO'">
                  {{ p.tipo === 'PRESTAMO' ? 'Préstamo' : 'Intercambio' }}
                </span>
              </div>

              <div class="prenda-info">
                <h3>{{ p.titulo }}</h3>
                <p class="prenda-meta">
                  Talla {{ p.talla?.nombre || p.talla || 'M' }} · {{ p.categoria?.nombre || p.categoria || 'Moda' }}
                </p>
              </div>
            </a>

            <button
              type="button"
              class="btn-retirar"
              (click)="retirarPrenda(p.id)"
              [disabled]="eliminandoId === p.id">
              {{ eliminandoId === p.id ? 'Retirando…' : 'Retirar prenda' }}
            </button>
          </article>
        </div>
      </ng-container>

      <!-- BOTÓN CERRAR SESIÓN SIEMPRE VISIBLE -->
      <button type="button" class="btn-cerrar-sesion" (click)="cerrarSesion()">
        Cerrar sesión
      </button>
    </section>
  `,
  styles: [`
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

    @keyframes entrar {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }

    @keyframes girar {
      to { transform: rotate(360deg); }
    }

    .perfil-page {
      display: flex;
      flex-direction: column;
      gap: 16px;
      padding-bottom: 20px;
      animation: entrar 0.3s ease-out;
    }

    /* ============ CARGA Y ERROR ============ */
    .estado-box {
      padding: 40px 20px;
      text-align: center;
      background: var(--verde-claro);
      border-radius: 24px;
      color: var(--verde-hover);
      font-weight: 700;
    }

    .spinner {
      width: 34px;
      height: 34px;
      margin: 0 auto 12px;
      border: 3.5px solid #bce8d8;
      border-top-color: var(--verde);
      border-radius: 50%;
      animation: girar 0.7s linear infinite;
    }

    .error-card {
      padding: 18px;
      border-radius: 20px;
      background: var(--coral-claro);
      border: 1px solid #fecdd3;
      color: var(--coral-oscuro);
      text-align: center;
    }

    .error-titulo {
      margin: 0 0 4px;
      font-weight: 800;
      font-size: 0.95rem;
    }

    .error-detalle {
      margin: 0 0 12px;
      font-size: 0.82rem;
    }

    .btn-reintentar {
      border: none;
      background: var(--coral);
      color: #ffffff;
      font-weight: 700;
      padding: 8px 16px;
      border-radius: 12px;
      cursor: pointer;
    }

    /* ============ CABECERA PERFIL ============ */
    .card-usuario {
      padding: 24px 18px 20px;
      border-radius: 26px;
      background: linear-gradient(180deg, #edfaf5 0%, #ffffff 65%, #fdf2f4 100%);
      border: 1px solid #e2f1ec;
      box-shadow: 0 8px 24px rgba(19, 42, 36, 0.06);
      text-align: center;
    }

    .avatar-circulo {
      width: 84px;
      height: 84px;
      margin: 0 auto 12px;
      border-radius: 50%;
      background: linear-gradient(135deg, var(--verde) 0%, #2dd4bf 100%);
      color: #ffffff;
      display: grid;
      place-items: center;
      overflow: hidden;
      box-shadow: 0 6px 18px rgba(22, 163, 122, 0.25);
    }

    .avatar-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .avatar-iniciales {
      font-size: 1.8rem;
      font-weight: 800;
      letter-spacing: 1px;
    }

    .badge-ciudad {
      display: inline-block;
      padding: 4px 12px;
      border-radius: 999px;
      background: #ffffff;
      border: 1px solid #bce8d8;
      color: var(--verde-hover);
      font-size: 0.78rem;
      font-weight: 700;
      margin-bottom: 8px;
    }

    h1 {
      margin: 0;
      font-size: 1.45rem;
      font-weight: 800;
      color: var(--tinta);
    }

    .username {
      margin: 3px 0 2px;
      font-size: 0.88rem;
      font-weight: 700;
      color: var(--coral);
    }

    .email {
      margin: 0 0 12px;
      font-size: 0.8rem;
      color: var(--gris);
    }

    .estilos-lista {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 6px;
      margin-bottom: 16px;
    }

    .chip-estilo {
      background: var(--lila-claro);
      color: var(--lila);
      font-size: 0.75rem;
      font-weight: 700;
      padding: 4px 11px;
      border-radius: 999px;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      padding-top: 14px;
      border-top: 1px solid #e9f2ef;
    }

    .stat-item {
      background: #ffffff;
      border: 1px solid #e6f0ed;
      border-radius: 16px;
      padding: 10px;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .stat-item strong {
      font-size: 1.15rem;
      font-weight: 800;
      color: var(--tinta);
    }

    .stat-item span {
      font-size: 0.75rem;
      font-weight: 600;
      color: var(--gris);
    }

    /* ============ SECCIÓN ARMARIO ============ */
    .seccion-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0 4px;
    }

    .seccion-header h2 {
      margin: 0;
      font-size: 1.12rem;
      font-weight: 800;
    }

    .btn-mini-publicar {
      text-decoration: none;
      background: var(--verde-claro);
      color: var(--verde-hover);
      font-size: 0.8rem;
      font-weight: 800;
      padding: 6px 12px;
      border-radius: 999px;
    }

    .armario-vacio {
      padding: 26px 18px;
      border-radius: 22px;
      background: #f8fbfa;
      border: 1.5px dashed var(--borde);
      text-align: center;
    }

    .vacio-titulo {
      margin: 0 0 4px;
      font-weight: 800;
      font-size: 0.98rem;
    }

    .vacio-sub {
      margin: 0 0 16px;
      font-size: 0.84rem;
      color: var(--gris);
    }

    .btn-primario {
      display: inline-block;
      text-decoration: none;
      background: var(--verde);
      color: #ffffff;
      font-weight: 700;
      font-size: 0.9rem;
      padding: 12px 20px;
      border-radius: 14px;
    }

    .grid-prendas {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }

    .card-prenda {
      background: #ffffff;
      border-radius: 20px;
      border: 1px solid #e6f0ed;
      box-shadow: 0 4px 14px rgba(19, 42, 36, 0.05);
      overflow: hidden;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }

    .prenda-link {
      text-decoration: none;
      color: inherit;
      display: block;
    }

    .prenda-img-box {
      position: relative;
      width: 100%;
      height: 145px;
      background: #f1f6f4;
    }

    .prenda-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }

    .tag-tipo {
      position: absolute;
      top: 8px;
      left: 8px;
      background: var(--verde);
      color: #ffffff;
      font-size: 0.68rem;
      font-weight: 800;
      padding: 3px 8px;
      border-radius: 999px;
    }

    .tag-tipo.prestamo {
      background: var(--lila);
    }

    .prenda-info {
      padding: 10px 10px 6px;
    }

    .prenda-info h3 {
      margin: 0 0 3px;
      font-size: 0.88rem;
      font-weight: 800;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .prenda-meta {
      margin: 0;
      font-size: 0.74rem;
      color: var(--gris);
    }

    .btn-retirar {
      margin: 6px 10px 10px;
      padding: 7px;
      border: 1px solid #fecdd3;
      background: var(--coral-claro);
      color: var(--coral-oscuro);
      border-radius: 10px;
      font-family: inherit;
      font-size: 0.75rem;
      font-weight: 700;
      cursor: pointer;
    }

    .btn-retirar:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    /* ============ CERRAR SESIÓN ============ */
    .btn-cerrar-sesion {
      width: 100%;
      min-height: 48px;
      margin-top: 6px;
      border-radius: 15px;
      border: 1.5px solid #fecdd3;
      background: #ffffff;
      color: var(--coral-oscuro);
      font-family: inherit;
      font-size: 0.92rem;
      font-weight: 800;
      cursor: pointer;
      transition: background 0.15s ease;
    }

    .btn-cerrar-sesion:hover {
      background: var(--coral-claro);
    }
  `]
})
export class PerfilComponent implements OnInit {
  usuario: any = null;
  prendas: any[] = [];
  cargando = true;
  error = '';
  eliminandoId: number | null = null;

  constructor(
    private usuarioService: UsuarioService,
    private prendaService: PrendaService,
    private auth: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cargarDatos();
  }

  cargarDatos(): void {
    this.cargando = true;
    this.error = '';
    this.cdr.detectChanges();

    this.usuarioService.miPerfil().subscribe({
      next: (perfil: any) => {
        this.usuario = perfil;
        this.cargando = false;
        this.cdr.detectChanges();

        if (perfil?.id) {
          this.cargarArmario(perfil.id);
        }
      },
            error: (respuesta) => {
        const error: ErrorApi = respuesta.error;
        this.cargando = false;
        this.error = error?.detail || 'No se pudo cargar tu perfil';
        this.cdr.detectChanges();
      }
    });
  }

  cargarArmario(usuarioId: number): void {
    this.usuarioService.listarArmario(usuarioId).subscribe({
      next: (lista: any[]) => {
        this.prendas = lista || [];
        this.cdr.detectChanges();
      },
      error: () => {
        this.prendas = [];
        this.cdr.detectChanges();
      }
    });
  }

  retirarPrenda(id: number): void {
    this.eliminandoId = id;
    this.cdr.detectChanges();

    this.prendaService.retirar(id).subscribe({
      next: () => {
        this.prendas = this.prendas.filter((p) => p.id !== id);
        this.eliminandoId = null;
        this.cdr.detectChanges();
      },
      error: () => {
        this.eliminandoId = null;
        this.cdr.detectChanges();
      }
    });
  }

  obtenerIniciales(): string {
    const nombre = this.usuario?.nombre || this.usuario?.username || 'U';
    return nombre.substring(0, 2).toUpperCase();
  }

  cerrarSesion(): void {
    const authAny = this.auth as any;
    if (typeof authAny.cerrarSesion === 'function') {
      authAny.cerrarSesion();
    } else if (typeof authAny.logout === 'function') {
      authAny.logout();
    } else {
      localStorage.clear();
    }
    this.router.navigate(['/login']);
  }
}