export type Rol = "admin" | "invitado";

export interface Usuario {
  id: number;
  usuario: string;
  nombre: string;
  password: string; // SHA-1, misma estrategia que la API PHP de la materia
  rol: Rol;
}

export interface UsuarioPublico {
  id: number;
  usuario: string;
  nombre: string;
  rol: Rol;
}

export interface Curso {
  id: number;
  nombre: string;
  descripcion: string;
  categoria: string;
  modalidad: "Presencial" | "Virtual" | "Híbrido";
  duracionHoras: number;
  cupo: number;
  precio: number;
  docente: string;
  fechaInicio: string; // YYYY-MM-DD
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
  fecha: string; // YYYY-MM-DD
  estado: "Pendiente" | "Confirmada" | "Anulada";
}
