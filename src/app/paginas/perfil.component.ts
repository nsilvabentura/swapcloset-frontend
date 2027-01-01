import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { UsuarioService } from '../servicios/usuario.service';
import { PrendaService } from '../servicios/prenda.service';
import { AuthService } from '../servicios/auth.service';
import {
  ActualizarPerfilRequest,
  ErrorApi,
  EstiloDTO,
  PrendaTarjeta,
  UsuarioResponse
} from '../modelos/swapcloset.models';

@Component({
  selector: 'app-perfil',
  imports: [FormsModule, RouterLink],
  templateUrl: './perfil.component.html',
  styleUrl: './perfil.component.css'
})
export class PerfilComponent implements OnInit {

  usuario?: UsuarioResponse;
  prendas: PrendaTarjeta[] = [];
  todosLosEstilos: EstiloDTO[] = [];
  error = '';

  // true cuando se está editando el perfil (muestra el formulario)
  editando = signal(false);

  // Datos del formulario de edición
  form: ActualizarPerfilRequest = {
    nombre: '',
    apellidos: '',
    ciudad: '',
    biografia: '',
    tallaCamiseta: '',
    tallaPantalon: undefined,
    tallaCalzado: undefined,
    estilosIds: []
  };

  tallasCamiseta = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

  constructor(
    private usuarioService: UsuarioService,
    private prendaService: PrendaService,
    private auth: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.cargarPerfil();
    this.prendaService.listarEstilos().subscribe(lista => this.todosLosEstilos = lista);
  }

  cargarPerfil(): void {
    this.usuarioService.miPerfil().subscribe({
      next: (usuario) => {
        this.usuario = usuario;
        this.usuarioService.listarArmario(usuario.id).subscribe(lista => this.prendas = lista);
      },
      error: (respuesta) => {
        const error: ErrorApi = respuesta.error;
        this.error = error?.detail || 'No se pudo cargar tu perfil';
      }
    });
  }

  // Relleno el formulario con mis datos y lo muestro
  empezarEdicion(): void {
    if (!this.usuario) {
      return;
    }
    // El perfil trae los nombres de los estilos, pero para guardar hacen falta sus ids
    const ids = this.todosLosEstilos
      .filter(e => this.usuario!.estilos.includes(e.nombre))
      .map(e => e.id);

    this.form = {
      nombre: this.usuario.nombre,
      apellidos: this.usuario.apellidos,
      ciudad: this.usuario.ciudad,
      biografia: this.usuario.biografia,
      tallaCamiseta: this.usuario.tallaCamiseta,
      tallaPantalon: this.usuario.tallaPantalon,
      tallaCalzado: this.usuario.tallaCalzado,
      estilosIds: ids
    };
    this.error = '';
    this.editando.set(true);
  }

  cancelarEdicion(): void {
    this.editando.set(false);
  }

  marcarEstilo(id: number): void {
    if (this.form.estilosIds.includes(id)) {
      this.form.estilosIds = this.form.estilosIds.filter(e => e !== id);
    } else {
      this.form.estilosIds.push(id);
    }
  }

  guardar(): void {
    this.usuarioService.actualizarMiPerfil(this.form).subscribe({
      next: (usuario) => {
        this.usuario = usuario;
        this.editando.set(false);
      },
      error: (respuesta) => {
        const error: ErrorApi = respuesta.error;
        // Si es un error 400 de validación, enseño el mensaje de cada campo
        if (error?.errores) {
          this.error = Object.values(error.errores).join('. ');
        } else {
          this.error = error?.detail || 'No se pudo guardar el perfil';
        }
      }
    });
  }

  retirar(prenda: PrendaTarjeta): void {
    if (!confirm('¿Seguro que quieres retirar "' + prenda.titulo + '"?')) {
      return;
    }
    this.prendaService.retirar(prenda.id).subscribe(() => {
      this.prendas = this.prendas.filter(p => p.id !== prenda.id);
    });
  }

  cerrarSesion(): void {
    this.auth.cerrarSesion();
    this.router.navigate(['/login']);
  }
}