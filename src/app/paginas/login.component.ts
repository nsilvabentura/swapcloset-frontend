import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../servicios/auth.service';
import { PrendaService } from '../servicios/prenda.service';
import { ErrorApi, EstiloDTO, LoginRequest, RegistroRequest } from '../modelos/swapcloset.models';
import { EdadMinimaDirective } from '../validacion/edad-minima.validator';

@Component({
  selector: 'app-login',
  imports: [FormsModule, EdadMinimaDirective],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent implements OnInit {

  // Qué pantalla se ve: 'bienvenida', 'login' o 'registro'
  modo = 'bienvenida';
  cargando = false;
  error = '';
  estilos: EstiloDTO[] = [];
  tallasCamiseta = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

  formLogin: LoginRequest = {
    username: '',
    password: ''
  };

  formRegistro: RegistroRequest = {
    username: '',
    email: '',
    password: '',
    nombre: '',
    apellidos: '',
    ciudad: '',
    fechaNacimiento: '',
    tallaCamiseta: 'M',
    tallaPantalon: 40,
    tallaCalzado: 40,
    estilosIds: []
  };

  constructor(
    private auth: AuthService,
    private prendaService: PrendaService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.prendaService.listarEstilos().subscribe(lista => this.estilos = lista);
  }

  cambiarModo(nuevoModo: string): void {
    this.modo = nuevoModo;
    this.error = '';
  }

  marcarEstilo(id: number): void {
    const ids = this.formRegistro.estilosIds;
    if (ids.includes(id)) {
      this.formRegistro.estilosIds = ids.filter(e => e !== id);
    } else {
      ids.push(id);
    }
  }

  iniciarSesion(): void {
    this.cargando = true;
    this.error = '';

    this.auth.login(this.formLogin).subscribe({
      next: (respuesta) => {
        this.auth.guardarSesion(respuesta);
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

    this.auth.registro(this.formRegistro).subscribe({
      next: (respuesta) => {
        this.auth.guardarSesion(respuesta);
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