import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PrendaService } from '../servicios/prenda.service';
import { CategoriaResumenDTO, PrendaResponse } from '../modelos/swapcloset.models';

@Component({
  selector: 'app-explorar',
  imports: [FormsModule, RouterLink],
  templateUrl: './explorar.component.html',
  styleUrl: './explorar.component.css'
})
export class ExplorarComponent implements OnInit {

  prendas: PrendaResponse[] = [];
  categorias: CategoriaResumenDTO[] = [];

  // Filtros del catálogo
  categoriaId: number | null = null;
  ciudad = '';
  modalidad = '';

  constructor(private prendaService: PrendaService) {}

  ngOnInit(): void {
    this.prendaService.listarCategorias().subscribe(lista => {
      this.categorias = lista;
    });
    this.cargarPrendas();
  }

  cargarPrendas(): void {
    this.prendaService.listarCatalogo(this.categoriaId, this.modalidad, this.ciudad).subscribe(respuesta => {
      this.prendas = respuesta.content;
    });
  }

  elegirCategoria(id: number | null): void {
    this.categoriaId = id;
    this.cargarPrendas();
  }

  limpiarFiltros(): void {
    this.categoriaId = null;
    this.ciudad = '';
    this.modalidad = '';
    this.cargarPrendas();
  }
}