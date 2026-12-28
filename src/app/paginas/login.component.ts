import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../servicios/auth.service';
import { PrendaService } from '../servicios/prenda.service';
import { ErrorApi, EstiloDTO, LoginRequest, RegistroRequest } from '../modelos/swapcloset.models';
import { EdadMinimaDirective } from '../validacion/edad-minima.validator';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, EdadMinimaDirective],
  template: `
    <div class="login-wrapper">
      <!-- ============ VISTA 1: BIENVENIDA CENTRADA Y AMPLIADA ============ -->
      <section *ngIf="modo === 'bienvenida'" class="card-bienvenida">
        <div class="logo-circulo">
          <img src="logo.png" alt="Logo SwapCloset" class="logo-img" />
        </div>

        <span class="pill-superior">
          <img src="armario.png" alt="" aria-hidden="true" class="icono-pill" />
          <span>Tu armario compartido</span>
        </span>

        <h1>Swap<span>Closet</span></h1>

        <p class="subtitulo">
          Intercambia y presta ropa en tu ciudad, de forma fácil, divertida y sostenible.
        </p>

        <div class="pills-ventajas">
          <span class="pill pill-verde">
            <img src="reciclar.png" alt="" aria-hidden="true" class="icono-pill" />
            <span>Moda circular</span>
          </span>

          <span class="pill pill-coral">
            <img src="mapa.png" alt="" aria-hidden="true" class="icono-pill" />
            <span>Cerca de ti</span>
          </span>

          <span class="pill pill-lila">
            <img src="trueque.png" alt="" aria-hidden="true" class="icono-pill" />
            <span>Trueque fácil</span>
          </span>
        </div>

        <div class="acciones-bienvenida">
          <button type="button" class="btn-primario" (click)="cambiarModo('login')">
            Iniciar sesión
          </button>
          <button type="button" class="btn-secundario" (click)="cambiarModo('registro')">
            Crear cuenta gratis
          </button>
        </div>
      </section>

      <!-- ============ VISTA 2: FORMULARIO INICIAR SESIÓN ============ -->
      <section *ngIf="modo === 'login'" class="card-formulario">
        <button type="button" class="btn-volver" (click)="cambiarModo('bienvenida')">
          ← Volver
        </button>

        <div class="cabecera-form">
          <h2>Iniciar sesión</h2>
          <p>Entra con tu cuenta para explorar y proponer trueques.</p>
        </div>

        <div *ngIf="error" class="error-msg" role="alert">{{ error }}</div>

        <form (ngSubmit)="iniciarSesion()">
          <div class="campo">
            <label for="login-user">Usuario</label>
            <input
              id="login-user"
              [(ngModel)]="formLogin.username"
              name="loginUsername"
              placeholder="tu_usuario"
              required />
          </div>

          <div class="campo">
            <label for="login-pass">Contraseña</label>
            <input
              id="login-pass"
              type="password"
              [(ngModel)]="formLogin.password"
              name="loginPassword"
              placeholder="••••••••"
              required />
          </div>

          <button type="submit" class="btn-primario" [disabled]="cargando">
            {{ cargando ? 'Entrando…' : 'Entrar al armario' }}
          </button>
        </form>

        <p class="pie-cambio">
          ¿Aún no tienes cuenta?
          <button type="button" class="link-cambio" (click)="cambiarModo('registro')">
            Crear cuenta gratis
          </button>
        </p>
      </section>

      <!-- ============ VISTA 3: FORMULARIO REGISTRO ============ -->
      <section *ngIf="modo === 'registro'" class="card-formulario">
        <button type="button" class="btn-volver" (click)="cambiarModo('bienvenida')">
          ← Volver
        </button>

        <div class="cabecera-form">
          <h2>Crear cuenta gratis</h2>
          <p>Únete a la comunidad de moda circular en tu ciudad.</p>
        </div>

        <div *ngIf="error" class="error-msg" role="alert">{{ error }}</div>

        <form #fRegistro="ngForm" (ngSubmit)="registrarse()">
          <div class="fila-2">
            <div class="campo">
              <label for="reg-nombre">Nombre</label>
              <input
                id="reg-nombre"
                [(ngModel)]="formRegistro.nombre"
                name="nombre"
                placeholder="Lucía"
                required />
            </div>

            <div class="campo">
              <label for="reg-apellidos">Apellidos</label>
              <input
                id="reg-apellidos"
                [(ngModel)]="formRegistro.apellidos"
                name="apellidos"
                placeholder="García López"
                required />
            </div>
          </div>

          <div class="fila-2">
            <div class="campo">
              <label for="reg-user">Usuario</label>
              <input
                id="reg-user"
                [(ngModel)]="formRegistro.username"
                name="username"
                placeholder="lucia_style"
                required />
            </div>

            <div class="campo">
              <label for="reg-fecha">Nacimiento</label>
              <input
                id="reg-fecha"
                type="date"
                [(ngModel)]="formRegistro.fechaNacimiento"
                name="fechaNacimiento"
                #fechaInput="ngModel"
                appEdadMinima="16"
                required />
              <small
                *ngIf="fechaInput.errors?.['edadMinima'] && (fechaInput.dirty || fechaInput.touched)"
                class="error-campo">
                Debes tener al menos 16 años.
              </small>
            </div>
          </div>

          <div class="campo">
            <label for="reg-email">Correo electrónico</label>
            <input
              id="reg-email"
              type="email"
              [(ngModel)]="formRegistro.email"
              name="email"
              placeholder="lucia@ejemplo.com"
              required />
          </div>

          <div class="fila-2">
            <div class="campo">
              <label for="reg-pass">Contraseña</label>
              <input
                id="reg-pass"
                type="password"
                [(ngModel)]="formRegistro.password"
                name="password"
                placeholder="Mín. 6 caracteres"
                required />
            </div>

            <div class="campo">
              <label for="reg-ciudad">Ciudad</label>
              <input
                id="reg-ciudad"
                [(ngModel)]="formRegistro.ciudad"
                name="ciudad"
                placeholder="Sevilla"
                required />
            </div>
          </div>

          <div *ngIf="estilos.length > 0" class="campo">
            <label>Tus estilos favoritos</label>
            <div class="estilos-grid">
              <button
                type="button"
                *ngFor="let est of estilos"
                class="chip-estilo"
                [class.seleccionado]="estilosSeleccionados.includes(est.id)"
                (click)="toggleEstilo(est.id)">
                {{ est.nombre }}
              </button>
            </div>
          </div>

          <button type="submit" class="btn-primario" [disabled]="cargando || fRegistro.invalid">
            {{ cargando ? 'Creando cuenta…' : 'Crear cuenta' }}
          </button>
        </form>

        <p class="pie-cambio">
          ¿Ya tienes cuenta?
          <button type="button" class="link-cambio" (click)="cambiarModo('login')">
            Iniciar sesión
          </button>
        </p>
      </section>
    </div>
  `,
  styles: [`
    /* ============ CENTRADO TOTAL EN PANTALLA ============ */
    :host {
      --verde: #16a37a;
      --verde-hover: #128564;
      --verde-claro: #dcf8ee;
      --coral: #ff4d5e;
      --coral-claro: #ffe6e9;
      --coral-oscuro: #e11d48;
      --lila: #7c3aed;
      --lila-claro: #efe6ff;
      --tinta: #132a24;
      --gris: #5b6e68;
      --borde: #d5e3de;

      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      min-height: 100%;
      width: 100%;
      color: var(--tinta);
    }

    @keyframes entrarSuave {
      from {
        opacity: 0;
        transform: translateY(14px) scale(0.98);
      }
      to {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
    }

    .login-wrapper {
      width: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 6px 0;
    }

    /* ============ TARJETA DE BIENVENIDA AMPLIADA ============ */
    .card-bienvenida {
      width: 100%;
      padding: 36px 24px 32px;
      border-radius: 32px;
      background: linear-gradient(180deg, #edfaf5 0%, #f9fbfa 55%, #fdf2f4 100%);
      border: 1px solid #e2f1ec;
      box-shadow: 0 12px 32px rgba(19, 42, 36, 0.07);
      text-align: center;
      animation: entrarSuave 0.34s ease-out;
    }

    .logo-circulo {
      width: 136px;
      height: 136px;
      margin: 0 auto 20px;
      border-radius: 50%;
      background: #ffffff;
      display: grid;
      place-items: center;
      box-shadow: 0 8px 24px rgba(19, 42, 36, 0.07);
    }

    .logo-img {
      width: 90px;
      height: 90px;
      object-fit: contain;
      display: block;
    }

    .pill-superior {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 7px;
      padding: 7px 16px;
      border-radius: 999px;
      background: #ffffff;
      border: 1px solid #bce8d8;
      color: var(--verde);
      font-size: 0.85rem;
      font-weight: 700;
    }

    h1 {
      margin: 14px 0 10px;
      font-size: 2.45rem;
      font-weight: 800;
      letter-spacing: -0.9px;
      line-height: 1.08;
      color: var(--tinta);
    }

    h1 span {
      color: var(--coral);
    }

    .subtitulo {
      margin: 0 auto 24px;
      max-width: 320px;
      font-size: 0.96rem;
      line-height: 1.5;
      color: var(--gris);
    }

    /* ============ PÍLDORAS CON IMÁGENES UNIFORMES (20px) ============ */
    .pills-ventajas {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 10px;
      margin-bottom: 28px;
    }

    .pill {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 7px;
      padding: 8px 15px;
      border-radius: 999px;
      font-size: 0.84rem;
      font-weight: 700;
    }

    .icono-pill {
      width: 20px;
      height: 20px;
      object-fit: contain;
      flex-shrink: 0;
      display: block;
    }

    .pill-verde {
      background: var(--verde-claro);
      color: var(--verde-hover);
    }

    .pill-coral {
      background: var(--coral-claro);
      color: var(--coral-oscuro);
    }

    .pill-lila {
      background: var(--lila-claro);
      color: var(--lila);
    }

    /* ============ BOTONES AMPLIOS ============ */
    .acciones-bienvenida {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .btn-primario {
      width: 100%;
      min-height: 54px;
      border: none;
      border-radius: 17px;
      background: var(--verde);
      color: #ffffff;
      font-family: inherit;
      font-size: 1.02rem;
      font-weight: 700;
      cursor: pointer;
      box-shadow: 0 6px 18px rgba(22, 163, 122, 0.2);
      transition: background 0.15s ease, transform 0.15s ease, opacity 0.15s ease;
    }

    .btn-primario:hover:not(:disabled) {
      background: var(--verde-hover);
    }

    .btn-primario:active:not(:disabled) {
      transform: scale(0.97);
    }

    .btn-primario:disabled {
      opacity: 0.65;
      cursor: not-allowed;
    }

    .btn-secundario {
      width: 100%;
      min-height: 54px;
      border-radius: 17px;
      background: #ffffff;
      color: var(--tinta);
      border: 1.5px solid #dce8e4;
      font-family: inherit;
      font-size: 1.02rem;
      font-weight: 700;
      cursor: pointer;
      transition: background 0.15s ease, border-color 0.15s ease, transform 0.15s ease;
    }

    .btn-secundario:hover {
      background: #f6fbf9;
      border-color: #bfe0d5;
    }

    .btn-secundario:active {
      transform: scale(0.97);
    }

    /* ============ FORMULARIOS LOGIN / REGISTRO ============ */
    .card-formulario {
      width: 100%;
      padding: 26px 20px;
      border-radius: 28px;
      background: #ffffff;
      border: 1px solid #e6f0ed;
      box-shadow: 0 12px 30px rgba(19, 42, 36, 0.07);
      animation: entrarSuave 0.3s ease-out;
    }

    .btn-volver {
      border: none;
      background: #f1f8f5;
      color: var(--verde-hover);
      font-family: inherit;
      font-size: 0.84rem;
      font-weight: 700;
      padding: 7px 14px;
      border-radius: 999px;
      cursor: pointer;
      margin-bottom: 14px;
    }

    .cabecera-form {
      margin-bottom: 18px;
    }

    .cabecera-form h2 {
      margin: 0 0 5px;
      font-size: 1.5rem;
      font-weight: 800;
      color: var(--tinta);
    }

    .cabecera-form p {
      margin: 0;
      font-size: 0.9rem;
      color: var(--gris);
    }

    .error-msg {
      background: var(--coral-claro);
      color: var(--coral-oscuro);
      border: 1px solid #fecdd3;
      border-radius: 14px;
      padding: 11px 14px;
      font-size: 0.86rem;
      font-weight: 700;
      margin-bottom: 16px;
    }

    .error-campo {
      color: var(--coral-oscuro);
      font-size: 0.75rem;
      font-weight: 700;
    }

    .campo {
      display: flex;
      flex-direction: column;
      gap: 6px;
      margin-bottom: 14px;
      min-width: 0;
    }

    .campo label {
      font-size: 0.84rem;
      font-weight: 700;
      color: var(--tinta);
    }

    .campo input {
      width: 100%;
      min-width: 0;
      min-height: 48px;
      padding: 0 14px;
      border-radius: 14px;
      border: 1.5px solid var(--borde);
      font-family: inherit;
      font-size: 0.94rem;
      font-weight: 600;
      color: var(--tinta);
      outline: none;
      transition: border-color 0.15s ease, box-shadow 0.15s ease;
    }

    .campo input:focus {
      border-color: var(--verde);
      box-shadow: 0 0 0 3px rgba(22, 163, 122, 0.16);
    }

    .fila-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
    }

    .estilos-grid {
      display: flex;
      flex-wrap: wrap;
      gap: 7px;
    }

    .chip-estilo {
      border: 1.5px solid var(--borde);
      background: #f8fbfa;
      color: var(--gris);
      border-radius: 999px;
      padding: 6px 13px;
      font-size: 0.8rem;
      font-weight: 700;
      cursor: pointer;
    }

    .chip-estilo.seleccionado {
      background: var(--lila-claro);
      border-color: var(--lila);
      color: var(--lila);
    }

    .pie-cambio {
      margin: 16px 0 0;
      text-align: center;
      font-size: 0.86rem;
      color: var(--gris);
    }

    .link-cambio {
      border: none;
      background: transparent;
      color: var(--verde);
      font-family: inherit;
      font-size: 0.86rem;
      font-weight: 800;
      cursor: pointer;
      padding: 0 2px;
    }
  `]
})
export class LoginComponent implements OnInit {
  modo: 'bienvenida' | 'login' | 'registro' = 'bienvenida';
  cargando = false;
  error = '';
  estilos: EstiloDTO[] = [];
  estilosSeleccionados: number[] = [];

  formLogin: LoginRequest = {
    username: '',
    password: ''
  };

  formRegistro: RegistroRequest = {
    username: '',
    email: '',
    password: '',
    nombre: '',
    ciudad: '',
    estilosIds: [],
    apellidos: '',
    fechaNacimiento: ''
  };

  constructor(
    private auth: AuthService,
    private prendaService: PrendaService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.prendaService.listarEstilos().subscribe({
      next: (lista) => (this.estilos = lista),
      error: () => (this.estilos = [])
    });
  }

  cambiarModo(nuevoModo: 'bienvenida' | 'login' | 'registro'): void {
    this.modo = nuevoModo;
    this.error = '';
  }

  toggleEstilo(id: number): void {
    if (this.estilosSeleccionados.includes(id)) {
      this.estilosSeleccionados = this.estilosSeleccionados.filter((e) => e !== id);
    } else {
      this.estilosSeleccionados.push(id);
    }
  }

  iniciarSesion(): void {
    this.cargando = true;
    this.error = '';

    this.auth.login(this.formLogin).subscribe({
      next: (res) => {
        this.auth.guardarSesion(res);
        this.router.navigate(['/explorar']);
      },
      error: (respuesta) => {
        const error: ErrorApi = respuesta.error;
        this.cargando = false;
        this.error = error?.detail || 'No se puede conectar con el servidor';
      }
    });
  }

  registrarse(): void {
    this.cargando = true;
    this.error = '';
    this.formRegistro.estilosIds = this.estilosSeleccionados;

    this.auth.registro(this.formRegistro).subscribe({
      next: (res) => {
        this.auth.guardarSesion(res);
        this.router.navigate(['/explorar']);
      },
      error: (respuesta) => {
        const error: ErrorApi = respuesta.error;
        this.cargando = false;

        // Si es un error 400 de validación, enseño el mensaje de cada campo
        if (error?.errores) {
          this.error = Object.values(error.errores).join('. ');
        } else {
          this.error = error?.detail || 'No se pudo completar el registro';
        }
      }
    });
  }
}