// ============ TIPOS COMUNES ============
export type ModalidadPrenda = 'INTERCAMBIO' | 'PRESTAMO' | 'AMBAS';
export type EstadoUso = 'NUEVA_CON_ETIQUETA' | 'COMO_NUEVA' | 'BUEN_ESTADO' | 'USADA';
export type EstadoSolicitud = 'PENDIENTE' | 'ACEPTADA' | 'RECHAZADA' | 'CANCELADA' | 'FINALIZADA';

// ============ AUTENTICACIÓN Y REGISTRO ============
export interface AuthResponse {
  token: string;
  idUsuario: number;
  username: string;
  rol: string;
}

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
  fechaNacimiento: string;
  biografia?: string;
  tallaCamiseta?: string;
  tallaPantalon?: number;
  tallaCalzado?: number;
  estilosIds: number[];
}

// ============ USUARIOS Y ESTILOS ============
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
  estilos?: string[];
  valoracionMedia: number;
  totalValoraciones: number;
}

// ============ PRENDAS Y CATEGORÍAS ============
export interface CategoriaResumenDTO {
  id: number;
  nombre: string;
  icono: string;
  color: string;
  totalPrendas: number;
}

export interface FotoResponse {
  id: number;
  url: string;
  orden: number;
}

export interface PrendaResponse {
  id: number;
  titulo: string;
  descripcion: string;
  marca?: string;
  talla: string;
  estadoUso: EstadoUso;
  modalidad: ModalidadPrenda;
  estadoPublicacion: string;
  propietarioId: number;
  propietarioUsername: string;
  ciudad: string;
  categoriaId: number;
  categoriaNombre: string;
  fotos?: FotoResponse[];
}

export interface PrendaRequest {
  titulo: string;
  descripcion: string;
  marca?: string;
  talla: string;
  estadoUso: EstadoUso;
  modalidad: ModalidadPrenda;
  categoriaId: number;
}

// ============ SOLICITUDES Y CHAT ============
export interface SolicitudRequest {
  tipo: string;
  prendaSolicitadaId: number;
  prendaOfrecidaId: number | null;
  fechaInicio: string | null;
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

export interface MensajeResponse {
  id: number;
  contenido: string;
  autorId: number;
  autorUsername: string;
  enviadoEn: string;
}

// ============ NOTIFICACIONES Y PAGINACIÓN ============
export interface NotificacionResponse {
  id: number;
  tipo: string;
  mensaje: string;
  recurso: string;
  recursoId: number;
  leida: boolean;
  creadaEn: string;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
}