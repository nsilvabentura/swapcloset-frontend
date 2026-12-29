import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { PrendaService } from '../servicios/prenda.service';
import { CategoriaResumenDTO, ErrorApi, PrendaRequest } from '../modelos/swapcloset.models';

@Component({
  selector: 'app-publicar',
  imports: [FormsModule],
  templateUrl: './publicar.component.html',
  styleUrl: './publicar.component.css'
})
export class PublicarComponent implements OnInit {

  categorias: CategoriaResumenDTO[] = [];
  archivo?: File;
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

  constructor(private prendaService: PrendaService, private router: Router) {}

  ngOnInit(): void {
    this.prendaService.listarCategorias().subscribe(lista => {
      this.categorias = lista;
      if (lista.length > 0) {
        this.form.categoriaId = lista[0].id;
      }
    });
  }

  // Guardo el archivo que elige el usuario en el input type="file"
  elegirArchivo(event: any): void {
    this.archivo = event.target.files[0];
  }

  publicar(): void {
    if (!this.archivo) {
      this.error = 'Elige una foto de la prenda';
      return;
    }
    this.subiendo = true;
    this.error = '';

    // 1. Creo la prenda (se queda en BORRADOR)
    this.prendaService.crear(this.form).subscribe({
      next: (prenda) => {
        // 2. Subo la foto. Con la primera foto el backend la pasa a DISPONIBLE
        this.prendaService.subirFoto(prenda.id, this.archivo!).subscribe({
          next: () => this.router.navigate(['/explorar']),
          error: (respuesta) => this.mostrarError(respuesta.error, 'Error al subir la foto')
        });
      },
      error: (respuesta) => this.mostrarError(respuesta.error, 'Error al crear la prenda')
    });
  }

  private mostrarError(error: ErrorApi, textoPorDefecto: string): void {
    this.subiendo = false;
    this.error = error?.detail || textoPorDefecto;
  }
}