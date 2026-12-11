/** Roles soportados por el sistema. */
export type Rol = "admin" | "invitado";

export interface Usuario {
  id: number;
  usuario: string;
  nombre: string;
  rol: Rol;
}

export type Modalidad = "Presencial" | "Virtual" | "Híbrido";
export type EstadoInscripcion = "Pendiente" | "Confirmada" | "Anulada";

export const MODALIDADES: readonly Modalidad[] = ["Presencial", "Virtual", "Híbrido"];
export const ESTADOS_INSCRIPCION: readonly EstadoInscripcion[] = ["Pendiente", "Confirmada", "Anulada"];

/** Entidad principal del sistema. */
export interface Curso {
  id: number;
  nombre: string;
  descripcion: string;
  categoria: string;
  modalidad: Modalidad;
  duracionHoras: number;
  cupo: number;
  precio: number;
  docente: string;
  fechaInicio: string;
  publicado: boolean;
}

export interface Estudiante {
  id: number;
  nombres: string;
  apellidos: string;
  email: string;
  telefono: string;
  semestre: string;
}

export interface Inscripcion {
  id: number;
  cursoId: number;
  estudianteId: number;
  fecha: string;
  estado: EstadoInscripcion;
}

/** Datos de un formulario antes de asignarle id (alta y edicion). */
export type DatosCurso = Omit<Curso, "id">;
export type DatosEstudiante = Omit<Estudiante, "id">;
export type DatosInscripcion = Omit<Inscripcion, "id">;

export interface RespuestaLogin {
  success: boolean;
  token: string;
  user: Usuario;
}

/** Error normalizado que viaja desde los servicios hasta la interfaz. */
export interface ErrorApi {
  mensaje: string;
  estado?: number;
  errores?: Record<string, string>;
}
