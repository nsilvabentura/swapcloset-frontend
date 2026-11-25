import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { PrendaService } from '../servicios/prenda.service';
import { CategoriaResumenDTO, PrendaResponse } from '../modelos/swapcloset.models';

@Component({
  selector: 'app-explorar',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <section class="explorar-page">
      <!-- CABECERA JUVENIL DE MODA CIRCULAR -->
      <header class="hero-explorar">
        <div>
          <p class="eyebrow">
            <img src="reciclar.png" alt="Moda circular" class="icono-inline" />
          </p>
          <h2>Renueva tu <span>armario</span></h2>
        </div>
        <span class="contador-pill">{{ prendas.length }} prendas</span>
      </header>

      <!-- BUSCADOR Y FILTRO DE MODALIDAD -->
      <div class="buscador">
        <div class="input-wrap">
          <img src="lupa.png" alt="Buscar" class="icono-lupa" />
          <input
            [(ngModel)]="ciudad"
            (keyup.enter)="cargarPrendas()"
            placeholder="Ciudad (ej: Sevilla)..." />
          <button
            *ngIf="ciudad"
            type="button"
            class="btn-limpiar-input"
            (click)="ciudad = ''; cargarPrendas()">
            ✕
          </button>
        </div>

        <select [(ngModel)]="modalidad" (change)="cargarPrendas()">
          <option value="">Todas</option>
          <option value="INTERCAMBIO">Intercambio</option>
          <option value="PRESTAMO">Préstamo</option>
          <option value="AMBAS">Ambas</option>
        </select>
      </div>

      <!-- CHIPS DE CATEGORÍAS CON SCROLLBAR LATERAL -->
      <div class="categorias-scroll">
        <button
          type="button"
          class="cat-chip"
          [class.activa]="categoriaId === null"
          (click)="seleccionarCategoria(null)">
          Todas
        </button>
        <button
          type="button"
          class="cat-chip"
          *ngFor="let cat of categorias"
          [class.activa]="categoriaId === cat.id"
          (click)="seleccionarCategoria(cat.id)">
          {{ cat.nombre }} <span class="cat-num">{{ cat.totalPrendas }}</span>
        </button>
      </div>

      <!-- ESTADO VACÍO CON TU IMAGEN -->
      <div *ngIf="prendas.length === 0" class="vacio tarjeta">
        <div class="icono-vacio">
          <img src="armario.png" alt="Sin prendas" class="img-vacio" />
        </div>
        <h3>No hay prendas con esos filtros</h3>
        <p>Prueba con otra ciudad o vuelve a mostrar todo el catálogo.</p>
        <button
          *ngIf="ciudad || modalidad || categoriaId !== null"
          type="button"
          class="btn-reset"
          (click)="limpiarFiltros()">
          Ver todas las prendas
        </button>
      </div>

      <!-- GRID DE PRENDAS -->
      <div class="grid-prendas" *ngIf="prendas.length > 0">
        <a *ngFor="let p of prendas" [routerLink]="['/prenda', p.id]" class="card-prenda tarjeta">
          <div class="foto-box">
            <img
              *ngIf="p.fotos && p.fotos.length > 0"
              [src]="prendaService.baseUploads + p.fotos[0].url"
              [alt]="p.titulo" />
            <div *ngIf="!p.fotos || p.fotos.length === 0" class="sin-foto">
              <img src="imagenes/sin-foto.png" alt="Sin foto" class="img-sin-foto" />
            </div>

            <span class="talla-pill">{{ p.talla }}</span>
            <span
              class="badge-flotante"
              [class.badge-intercambio]="p.modalidad === 'INTERCAMBIO'"
              [class.badge-prestamo]="p.modalidad === 'PRESTAMO'"
              [class.badge-ambas]="p.modalidad === 'AMBAS'">
              {{ p.modalidad }}
            </span>
          </div>

          <div class="info">
            <span class="marca-tag">{{ p.marca || p.categoriaNombre }}</span>
            <h3>{{ p.titulo }}</h3>
            <p class="meta">{{ p.ciudad }} · <b>&#64;{{ p.propietarioUsername }}</b></p>
          </div>
        </a>
      </div>
    </section>
  `,
  styles: [`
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

    .explorar-page {
      display: flex;
      flex-direction: column;
      gap: 12px;
      padding-bottom: 14px;
    }

    @keyframes entrarTarjeta {
      from {
        opacity: 0;
        transform: translateY(14px) scale(0.97);
      }
      to {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
    }

    @keyframes flotarSuave {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-4px); }
    }

    /* ============ CABECERA HERO ============ */
    .hero-explorar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 18px;
      border-radius: 22px;
      background: linear-gradient(135deg, var(--verde-claro) 0%, #ffffff 65%, var(--coral-claro) 100%);
      border: 1px solid #dcf3eb;
      box-shadow: 0 6px 20px rgba(19, 42, 36, 0.06);
    }

    .eyebrow {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 0.78rem;
      font-weight: 800;
      color: var(--verde);
      margin: 0 0 2px 0;
    }

    .icono-inline {
      width: 16px;
      height: 16px;
      object-fit: contain;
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
      color: var(--tinta);
      border: 1.5px solid #d4efe5;
      font-size: 0.76rem;
      font-weight: 800;
      padding: 6px 12px;
      border-radius: 999px;
      white-space: nowrap;
      box-shadow: 0 2px 8px rgba(22, 163, 122, 0.12);
    }

    /* ============ BUSCADOR ============ */
    .buscador {
      display: flex;
      gap: 8px;
    }

    .input-wrap {
      position: relative;
      flex: 1;
      min-width: 0;
      display: flex;
      align-items: center;
    }

    .icono-lupa {
      position: absolute;
      left: 12px;
      width: 16px;
      height: 16px;
      object-fit: contain;
      pointer-events: none;
    }

    .buscador input {
      width: 100%;
      min-height: 46px;
      padding: 0 34px 0 34px;
      border-radius: 14px;
      border: 1.5px solid var(--borde);
      background: #ffffff;
      color: var(--tinta);
      font-size: 0.9rem;
      font-weight: 500;
      outline: none;
      transition: border-color 0.2s ease, box-shadow 0.2s ease;
    }

    .buscador input::placeholder {
      color: #96a8a2;
    }

    .btn-limpiar-input {
      position: absolute;
      right: 8px;
      width: 24px;
      height: 24px;
      border: none;
      border-radius: 50%;
      background: #eef3f1;
      color: var(--gris);
      font-size: 0.75rem;
      font-weight: 700;
      cursor: pointer;
      display: grid;
      place-items: center;
    }

    .buscador select {
      min-height: 46px;
      padding: 0 12px;
      border-radius: 14px;
      border: 1.5px solid var(--borde);
      background: #ffffff;
      color: var(--tinta);
      font-size: 0.84rem;
      font-weight: 700;
      outline: none;
      cursor: pointer;
      transition: border-color 0.2s ease, box-shadow 0.2s ease;
    }

    .buscador input:focus,
    .buscador select:focus {
      border-color: var(--verde);
      box-shadow: 0 0 0 3px rgba(22, 163, 122, 0.18);
    }

    /* ============ CHIPS DE CATEGORÍAS CON SCROLLBAR VISIBLE ============ */
    .categorias-scroll {
      display: flex;
      gap: 8px;
      overflow-x: auto;
      padding: 2px 2px 10px 2px;
      -webkit-overflow-scrolling: touch;
      scrollbar-width: thin;
      scrollbar-color: #b7d4cb #eef5f2;
    }

    .categorias-scroll::-webkit-scrollbar {
      height: 6px;
    }

    .categorias-scroll::-webkit-scrollbar-track {
      background: #eef5f2;
      border-radius: 999px;
    }

    .categorias-scroll::-webkit-scrollbar-thumb {
      background: #b7d4cb;
      border-radius: 999px;
    }

    .categorias-scroll::-webkit-scrollbar-thumb:hover {
      background: var(--verde);
    }

    .cat-chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
      white-space: nowrap;
      min-height: 38px;
      padding: 0 14px;
      border: 1.5px solid var(--borde);
      background: #ffffff;
      color: var(--tinta);
      border-radius: 999px;
      font-size: 0.84rem;
      font-weight: 700;
      cursor: pointer;
      transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1), background 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;
    }

    .cat-chip:hover {
      border-color: var(--verde);
      transform: translateY(-1px);
    }

    .cat-chip:active {
      transform: scale(0.93);
    }

    .cat-chip.activa {
      background: var(--verde);
      border-color: var(--verde);
      color: #ffffff;
      box-shadow: 0 4px 12px rgba(22, 163, 122, 0.28);
    }

    .cat-num {
      font-size: 0.72rem;
      padding: 1px 7px;
      border-radius: 999px;
      background: #f0f6f4;
      color: var(--gris);
    }

    .cat-chip.activa .cat-num {
      background: rgba(255, 255, 255, 0.22);
      color: #ffffff;
    }

    /* ============ GRID Y TARJETAS DE PRENDAS ============ */
    .grid-prendas {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }

    .card-prenda {
      padding: 0;
      overflow: hidden;
      text-decoration: none;
      color: inherit;
      display: flex;
      flex-direction: column;
      background: #ffffff;
      border-radius: 22px;
      border: 1px solid #e9f2ef;
      box-shadow: 0 6px 20px rgba(19, 42, 36, 0.07);
      animation: entrarTarjeta 0.35s ease backwards;
      transition: transform 0.22s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.22s ease;
    }

    .card-prenda:nth-child(2) { animation-delay: 0.04s; }
    .card-prenda:nth-child(3) { animation-delay: 0.08s; }
    .card-prenda:nth-child(4) { animation-delay: 0.12s; }
    .card-prenda:nth-child(5) { animation-delay: 0.16s; }
    .card-prenda:nth-child(6) { animation-delay: 0.20s; }

    .card-prenda:hover {
      transform: translateY(-4px);
      box-shadow: 0 12px 26px rgba(19, 42, 36, 0.13);
    }

    .card-prenda:active {
      transform: scale(0.97);
    }

    .foto-box {
      position: relative;
      height: 165px;
      background: linear-gradient(160deg, var(--verde-claro) 0%, #f7fcfa 60%, var(--coral-claro) 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }

    .foto-box img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.35s ease;
    }

    .card-prenda:hover .foto-box img {
      transform: scale(1.06);
    }

    .sin-foto {
      display: flex;
      align-items: center;
      justify-content: center;
      animation: flotarSuave 3s ease-in-out infinite;
    }

    .img-sin-foto {
      width: 52px !important;
      height: 52px !important;
      object-fit: contain !important;
    }

    .talla-pill {
      position: absolute;
      top: 9px;
      right: 9px;
      background: rgba(19, 42, 36, 0.78);
      backdrop-filter: blur(6px);
      color: #ffffff;
      font-size: 0.72rem;
      font-weight: 800;
      padding: 3px 9px;
      border-radius: 999px;
    }

    .badge-flotante {
      position: absolute;
      bottom: 9px;
      left: 9px;
      padding: 3px 9px;
      border-radius: 999px;
      font-size: 0.67rem;
      font-weight: 800;
      letter-spacing: 0.2px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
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

    .info {
      padding: 11px 12px 13px;
    }

    .marca-tag {
      display: block;
      font-size: 0.69rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.4px;
      color: var(--verde);
    }

    .info h3 {
      font-size: 0.95rem;
      font-weight: 800;
      color: var(--tinta);
      margin: 3px 0 5px 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .meta {
      font-size: 0.75rem;
      color: var(--gris);
      margin: 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .meta b {
      color: var(--tinta);
    }

    /* ============ ESTADO VACÍO ============ */
    .vacio {
      text-align: center;
      background: #ffffff;
      border-radius: 22px;
      border: 1px solid #eef3f1;
      box-shadow: 0 4px 20px rgba(19, 42, 36, 0.07);
      padding: 32px 20px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
    }

    .icono-vacio {
      width: 68px;
      height: 68px;
      border-radius: 50%;
      background: var(--verde-claro);
      display: grid;
      place-items: center;
      animation: flotarSuave 2.8s ease-in-out infinite;
    }

    .img-vacio {
      width: 40px;
      height: 40px;
      object-fit: contain;
    }

    .vacio h3 {
      font-size: 1.05rem;
      font-weight: 800;
      margin: 0;
    }

    .vacio p {
      font-size: 0.86rem;
      color: var(--gris);
      max-width: 250px;
      margin: 0;
    }

    .btn-reset {
      margin-top: 6px;
      padding: 9px 16px;
      border-radius: 12px;
      border: none;
      background: var(--coral);
      color: #ffffff;
      font-size: 0.84rem;
      font-weight: 700;
      cursor: pointer;
    }
  `]
})
export class ExplorarComponent implements OnInit {
  prendas: PrendaResponse[] = [];
  categorias: CategoriaResumenDTO[] = [];
  categoriaId: number | null = null;
  ciudad = '';
  modalidad = '';

  constructor(public prendaService: PrendaService) {}

  ngOnInit(): void {
    this.prendaService.listarCategorias().subscribe(res => {
      this.categorias = res;
    });
    this.cargarPrendas();
  }

  seleccionarCategoria(id: number | null): void {
    this.categoriaId = id;
    this.cargarPrendas();
  }

  limpiarFiltros(): void {
    this.ciudad = '';
    this.modalidad = '';
    this.categoriaId = null;
    this.cargarPrendas();
  }

  cargarPrendas(): void {
    this.prendaService.listarCatalogo(this.categoriaId, this.modalidad, this.ciudad.trim()).subscribe(res => {
      this.prendas = res.content;
    });
  }
}