// Interfaces con los mismos campos que el JSON que devuelve el backend (los DTO de Java)

// Tipos (son los enum de Java)
export type Modalidad = 'INTERCAMBIO' | 'PRESTAMO' | 'AMBAS';
export type EstadoUso = 'NUEVA_CON_ETIQUETA' | 'COMO_NUEVA' | 'BUEN_ESTADO' | 'USADA';
export type EstadoPublicacion = 'BORRADOR' | 'DISPONIBLE' | 'RESERVADA' | 'PRESTADA' | 'RETIRADA';
export type EstadoSolicitud =
  'PENDIENTE' | 'ACEPTADA' | 'RECHAZADA' | 'CANCELADA' | 'CADUCADA' | 'RETRASADA' | 'FINALIZADA';

// Login y registro
export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegistroRequest {
  username: string;
  email: string;
  password: string;
  nombre: string;
  apellidos: string;
  ciudad: string;
  fechaNacimiento: string; // "2000-05-20"
  biografia?: string;
  tallaCamiseta?: string;
  tallaPantalon?: number;
  tallaCalzado?: number;
  estilosIds: number[];
}

export interface AuthResponse {
  token: string;
  idUsuario: number;
  username: string;
  rol: string;
}

// Usuarios y estilos
export interface EstiloDTO {
  id: number;
  nombre: string;
  descripcion: string;
}

export interface UsuarioResponse {
  id: number;
  username: string;
  nombre: string;
  apellidos: string;
  ciudad: string;
  biografia?: string;
  tallaCamiseta?: string;
  tallaPantalon?: number;
  tallaCalzado?: number;
  estilos: string[];
  mediaValoraciones: number;
  totalValoraciones: number;
}

export interface ActualizarPerfilRequest {
  nombre: string;
  apellidos: string;
  ciudad: string;
  biografia?: string;
  tallaCamiseta?: string;
  tallaPantalon?: number;
  tallaCalzado?: number;
  estilosIds: number[];
}

// Prendas y categorías
export interface CategoriaResumenDTO {
  id: number;
  nombre: string;
  icono: string;
  color: string;
  prendasDisponibles: number;
}

export interface FotoResponse {
  id: number;
  url: string; // "/api/v1/fotos/7"
  orden: number;
}

export interface PrendaResponse {
  id: number;
  titulo: string;
  descripcion: string;
  marca?: string;
  talla: string;
  estadoUso: EstadoUso;
  modalidad: Modalidad;
  estadoPublicacion: EstadoPublicacion;
  propietarioId: number;
  propietarioUsername: string;
  ciudad: string;
  categoriaId: number;
  categoriaNombre: string;
  fotos: FotoResponse[];
  creadoEn: string;
}

// Versión corta de una prenda (la del armario y la del desplegable de intercambio)
export interface PrendaTarjeta {
  id: number;
  titulo: string;
  talla: string;
  estadoUso: EstadoUso;
  modalidad: Modalidad;
}

export interface PrendaRequest {
  titulo: string;
  descripcion: string;
  marca?: string;
  talla: string;
  estadoUso: EstadoUso;
  modalidad: Modalidad;
  categoriaId: number;
}

// Solicitudes
export interface SolicitudRequest {
  tipo: string;                    // INTERCAMBIO o PRESTAMO
  prendaSolicitadaId: number;
  prendaOfrecidaId: number | null; // solo en intercambios
  fechaInicio: string | null;      // solo en préstamos
  fechaFin: string | null;
}

export interface SolicitudResponse {
  id: number;
  tipo: string;
  estado: EstadoSolicitud;
  solicitanteId: number;
  solicitanteUsername: string;
  prendaSolicitadaId: number;
  prendaSolicitadaTitulo: string;
  prendaOfrecidaId?: number;
  prendaOfrecidaTitulo?: string;
  fechaInicio?: string;
  fechaFin?: string;
  creadaEn: string;
}

// Chat, valoraciones y notificaciones
export interface MensajeResponse {
  id: number;
  contenido: string;
  autorId: number;
  autorUsername: string;
  enviadoEn: string;
}

export interface ValoracionResponse {
  id: number;
  puntuacion: number;
  comentario?: string;
  evaluadorUsername: string;
  creadaEn: string;
}

export interface NotificacionResponse {
  id: number;
  tipo: string;
  mensaje: string;
  recurso: string;
  recursoId: number;
  leida: boolean;
  creadaEn: string;
}

// Lo que devuelve Spring cuando la respuesta es un Page<...>
export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number; // página actual (empieza en 0)
}

// Lo que devuelve el backend cuando hay un error (ProblemDetail)
export interface ErrorApi {
  status: number;
  title: string;
  detail: string;
  errores?: { [campo: string]: string }; // solo en los errores 400 de validación
}