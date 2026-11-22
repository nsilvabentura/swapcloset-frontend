import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { PrendaService } from '../servicios/prenda.service';
import { CategoriaResumenDTO, PrendaRequest } from '../modelos/swapcloset.models';

@Component({
  selector: 'app-publicar',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="publicar-page">
      <!-- CABECERA JUVENIL -->
      <header class="cabecera-publicar">
        <div>
          <p class="eyebrow">♻️ Segunda vida</p>
          <h2>Subir prenda <span>al armario</span></h2>
        </div>
        <span class="tag-pill">✨ Nuevo</span>
      </header>

      <div *ngIf="error" class="error-msg" role="alert">{{ error }}</div>

      <form (ngSubmit)="guardarYPublicar()" class="tarjeta">
        <!-- ZONA DE FOTO DESTACADA -->
        <div class="campo campo-foto" [class.con-archivo]="archivoSeleccionado">
          <label>📸 Foto de la prenda (obligatoria)</label>
          <input type="file" accept="image/*" (change)="alSeleccionarArchivo($event)" required />
          <span *ngIf="archivoSeleccionado" class="archivo-ok">
            ✓ Lista: {{ archivoSeleccionado.name }}
          </span>
        </div>

        <h3 class="grupo-titulo">Detalles de la prenda</h3>

        <div class="campo">
          <label>Título</label>
          <input [(ngModel)]="form.titulo" name="titulo" placeholder="Ej: Chaqueta bomber verde" required />
        </div>

        <div class="campo">
          <label>Descripción</label>
          <textarea rows="3" [(ngModel)]="form.descripcion" name="descripcion" placeholder="Describe estado, tejido, medidas..." required></textarea>
        </div>

        <div class="fila-2">
          <div class="campo">
            <label>Categoría</label>
            <select [(ngModel)]="form.categoriaId" name="categoriaId" required>
              <option *ngFor="let c of categorias" [ngValue]="c.id">{{ c.nombre }}</option>
            </select>
          </div>
          <div class="campo">
            <label>Talla</label>
            <input [(ngModel)]="form.talla" name="talla" placeholder="M, L, 40..." required />
          </div>
        </div>

        <h3 class="grupo-titulo">Estado y trueque</h3>

        <div class="fila-2">
          <div class="campo">
            <label>Marca</label>
            <input [(ngModel)]="form.marca" name="marca" placeholder="Zara, Nike..." />
          </div>
          <div class="campo">
            <label>Estado de uso</label>
            <select [(ngModel)]="form.estadoUso" name="estadoUso">
              <option value="NUEVA_CON_ETIQUETA">Nueva con etiqueta</option>
              <option value="COMO_NUEVA">Como nueva</option>
              <option value="BUEN_ESTADO">Buen estado</option>
              <option value="USADA">Usada</option>
            </select>
          </div>
        </div>

        <div class="campo">
          <label>Modalidad</label>
          <select [(ngModel)]="form.modalidad" name="modalidad">
            <option value="AMBAS">⚡ Intercambio o Préstamo</option>
            <option value="INTERCAMBIO">🔄 Solo Intercambio</option>
            <option value="PRESTAMO">🤝 Solo Préstamo</option>
          </select>
        </div>

        <button type="submit" class="btn-primario" [disabled]="subiendo">
          {{ subiendo ? 'Publicando prenda…' : '✨ Publicar prenda' }}
        </button>
      </form>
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

    @keyframes sacudirError {
      0%, 100% { transform: translateX(0); }
      25% { transform: translateX(-5px); }
      75% { transform: translateX(5px); }
    }

    .publicar-page {
      display: flex;
      flex-direction: column;
      gap: 14px;
      padding-bottom: 16px;
    }

    /* ============ CABECERA DEGRADADA ============ */
    .cabecera-publicar {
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

    .tag-pill {
      background: var(--lila-claro);
      color: var(--lila);
      border: 1px solid #e9d5ff;
      font-size: 0.76rem;
      font-weight: 800;
      padding: 6px 12px;
      border-radius: 999px;
      white-space: nowrap;
    }

    /* ============ MENSAJE DE ERROR ============ */
    .error-msg {
      background: var(--coral-claro);
      color: var(--coral-oscuro);
      border: 1px solid #fecdd3;
      border-radius: 14px;
      padding: 11px 14px;
      font-size: 0.86rem;
      font-weight: 600;
      animation: sacudirError 0.3s ease;
    }

    /* ============ TARJETA DEL FORMULARIO ============ */
    .tarjeta {
      background: #ffffff;
      border-radius: 22px;
      border: 1px solid #e9f2ef;
      box-shadow: 0 6px 22px rgba(19, 42, 36, 0.07);
      padding: 18px;
      animation: entrarBloque 0.36s ease-out 0.05s backwards;
    }

    .grupo-titulo {
      font-size: 0.76rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--verde);
      margin: 6px 0 10px 0;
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

    /* ============ CAMPO DE FOTO DESTACADO ============ */
    .campo-foto {
      background: linear-gradient(135deg, var(--verde-claro) 0%, var(--lila-claro) 100%);
      border: 1.5px dashed var(--verde);
      border-radius: 18px;
      padding: 14px;
      transition: border-color 0.2s ease, transform 0.2s ease;
    }

    .campo-foto.con-archivo {
      border-style: solid;
      background: var(--verde-claro);
    }

    .campo-foto label {
      color: var(--tinta);
      font-weight: 800;
    }

    .campo-foto input[type="file"] {
      width: 100%;
      font-size: 0.84rem;
      color: var(--gris);
      cursor: pointer;
    }

    .campo-foto input[type="file"]::file-selector-button {
      background: var(--verde);
      color: #ffffff;
      border: none;
      border-radius: 11px;
      padding: 8px 13px;
      margin-right: 10px;
      font-size: 0.8rem;
      font-weight: 800;
      cursor: pointer;
      transition: background 0.15s ease, transform 0.15s ease;
    }

    .campo-foto input[type="file"]::file-selector-button:hover {
      background: var(--verde-hover);
    }

    .archivo-ok {
      display: inline-block;
      margin-top: 4px;
      font-size: 0.78rem;
      font-weight: 800;
      color: var(--verde);
      background: #ffffff;
      padding: 4px 10px;
      border-radius: 999px;
      width: fit-content;
      max-width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    /* ============ INPUTS, SELECTS Y TEXTAREA ============ */
    .campo input:not([type="file"]),
    .campo select,
    .campo textarea {
      width: 100%;
      box-sizing: border-box;
      min-width: 0;
      border-radius: 14px;
      border: 1.5px solid var(--borde);
      background: #ffffff;
      color: var(--tinta);
      font-family: inherit;
      font-size: 0.9rem;
      font-weight: 600;
      outline: none;
      transition: border-color 0.15s ease, box-shadow 0.15s ease;
    }

    .campo input:not([type="file"]),
    .campo select {
      min-height: 46px;
      padding: 0 12px;
    }

    .campo textarea {
      padding: 11px 12px;
      resize: vertical;
      line-height: 1.4;
      font-weight: 500;
    }

    .campo input::placeholder,
    .campo textarea::placeholder {
      color: #96a8a2;
      font-weight: 500;
    }

    .campo input:not([type="file"]):focus,
    .campo select:focus,
    .campo textarea:focus {
      border-color: var(--verde);
      box-shadow: 0 0 0 3px rgba(22, 163, 122, 0.18);
    }

    .fila-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
    }

    /* ============ BOTÓN PUBLICAR ============ */
    .btn-primario {
      width: 100%;
      min-height: 50px;
      margin-top: 6px;
      padding: 0 18px;
      font-size: 0.98rem;
      font-weight: 800;
      color: #ffffff;
      background: var(--verde);
      border: 2px solid var(--verde);
      border-radius: 15px;
      cursor: pointer;
      box-shadow: 0 6px 16px rgba(22, 163, 122, 0.24);
      transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1), background 0.15s ease, border-color 0.15s ease, opacity 0.15s ease;
    }

    .btn-primario:hover:not(:disabled) {
      background: var(--verde-hover);
      border-color: var(--verde-hover);
      transform: translateY(-1px);
    }

    .btn-primario:active:not(:disabled) {
      transform: scale(0.96);
    }

    .btn-primario:disabled {
      opacity: 0.65;
      cursor: not-allowed;
    }
  `]
})
export class PublicarComponent implements OnInit {
  categorias: CategoriaResumenDTO[] = [];
  archivoSeleccionado?: File;
  subiendo = false;
  error = '';

  form: PrendaRequest = {
    titulo: '',
    descripcion: '',
    marca: '',
    talla: 'M',
    estadoUso: 'COMO_NUEVA',
    modalidad: 'AMBAS',
    categoriaId: 1
  };

  constructor(
    private prendaService: PrendaService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.prendaService.listarCategorias().subscribe(cats => {
      this.categorias = cats;
      if (cats.length > 0) {
        this.form.categoriaId = cats[0].id;
      }
    });
  }

  alSeleccionarArchivo(event: any): void {
    if (event.target.files && event.target.files.length > 0) {
      this.archivoSeleccionado = event.target.files[0];
    }
  }

  guardarYPublicar(): void {
    if (!this.archivoSeleccionado) {
      this.error = 'Selecciona una imagen de la prenda';
      return;
    }

    this.subiendo = true;
    this.error = '';

    // Paso 1: Crear el borrador de la prenda
    this.prendaService.crear(this.form).subscribe({
      next: (prendaCreada) => {
        // Paso 2: Subir la foto asociada a esa prenda
        this.prendaService.subirFoto(prendaCreada.id, this.archivoSeleccionado!).subscribe({
          next: () => {
            // Paso 3: Cambiar estado a PUBLICADA y volver al catálogo
            this.prendaService.publicar(prendaCreada.id).subscribe({
              next: () => {
                this.router.navigate(['/explorar']);
              },
              error: () => {
                this.subiendo = false;
                this.error = 'Error al publicar la prenda';
              }
            });
          },
          error: () => {
            this.subiendo = false;
            this.error = 'Error al subir la fotografía';
          }
        });
      },
      error: (err) => {
        this.subiendo = false;
        this.error = err.error?.mensaje || 'Error al crear la prenda';
      }
    });
  }
}