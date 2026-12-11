import { createHash } from "node:crypto";
import type { Curso, Estudiante, Inscripcion, Usuario } from "./types.js";

const sha1 = (texto: string) => createHash("sha1").update(texto).digest("hex");

/**
 * Almacen en memoria del proceso serverless.
 * Se siembra una sola vez por instancia; las operaciones POST/PUT/DELETE
 * mutan estas colecciones. Para persistencia definitiva basta con sustituir
 * este modulo por un cliente de base de datos respetando la misma interfaz.
 */
export const db = {
  usuarios: <Usuario[]>[
    { id: 1, usuario: "admin", nombre: "Eduardo Marin", password: sha1("admin123"), rol: "admin" },
    { id: 2, usuario: "invitado", nombre: "Visitante Academico", password: sha1("invitado123"), rol: "invitado" },
  ],

  cursos: <Curso[]>[
    {
      id: 1,
      nombre: "Desarrollo Web con React y TypeScript",
      descripcion:
        "Construccion de interfaces modernas con componentes reutilizables, enrutamiento y consumo de APIs REST autenticadas.",
      categoria: "Desarrollo de Software",
      modalidad: "Presencial",
      duracionHoras: 40,
      cupo: 25,
      precio: 850,
      docente: "Maria Fernanda Lopez",
      fechaInicio: "2027-01-12",
      publicado: true,
    },
    {
      id: 2,
      nombre: "Bases de Datos Relacionales con MySQL",
      descripcion:
        "Modelado entidad-relacion, normalizacion, consultas SQL avanzadas y administracion de motores relacionales.",
      categoria: "Datos",
      modalidad: "Virtual",
      duracionHoras: 32,
      cupo: 40,
      precio: 620,
      docente: "Carlos Alberto Mendez",
      fechaInicio: "2027-01-19",
      publicado: true,
    },
    {
      id: 3,
      nombre: "Programacion Backend con PHP",
      descripcion:
        "Fundamentos del desarrollo de servicios web, arquitectura MVC, seguridad y autenticacion mediante JWT.",
      categoria: "Desarrollo de Software",
      modalidad: "Hibrido",
      duracionHoras: 36,
      cupo: 30,
      precio: 700,
      docente: "Jorge Luis Vargas",
      fechaInicio: "2027-02-02",
      publicado: true,
    },
    {
      id: 4,
      nombre: "Fundamentos de Redes y Telecomunicaciones",
      descripcion:
        "Direccionamiento IP, modelo OSI, enrutamiento, servicios de red y monitoreo de trafico en infraestructuras reales.",
      categoria: "Infraestructura",
      modalidad: "Virtual",
      duracionHoras: 24,
      cupo: 35,
      precio: 480,
      docente: "Patricia Gutierrez",
      fechaInicio: "2027-02-09",
      publicado: true,
    },
    {
      id: 5,
      nombre: "Diseno de Interfaces y Accesibilidad Web",
      descripcion:
        "Principios de usabilidad, sistemas de diseno, diseno adaptable y cumplimiento de pautas de accesibilidad WCAG.",
      categoria: "Diseno",
      modalidad: "Presencial",
      duracionHoras: 30,
      cupo: 20,
      precio: 560,
      docente: "Daniela Rojas",
      fechaInicio: "2027-02-16",
      publicado: false,
    },
    {
      id: 6,
      nombre: "Introduccion a la Ciberseguridad",
      descripcion:
        "Analisis de vulnerabilidades, hardening de servidores, criptografia aplicada y respuesta ante incidentes.",
      categoria: "Infraestructura",
      modalidad: "Hibrido",
      duracionHoras: 45,
      cupo: 18,
      precio: 980,
      docente: "Marco Antonio Salazar",
      fechaInicio: "2027-03-02",
      publicado: true,
    },
  ],

  estudiantes: <Estudiante[]>[
    { id: 1, nombres: "Ana Paula", apellidos: "Fernandez Cruz", email: "afernandez@estudiante.edu", telefono: "70011223", semestre: "Primer semestre" },
    { id: 2, nombres: "Luis Miguel", apellidos: "Quispe Rocha", email: "lquispe@estudiante.edu", telefono: "71122334", semestre: "Segundo semestre" },
    { id: 3, nombres: "Daniela", apellidos: "Rojas Flores", email: "drojas@estudiante.edu", telefono: "72233445", semestre: "Tercer semestre" },
    { id: 4, nombres: "Marco Antonio", apellidos: "Salazar Lima", email: "msalazar@estudiante.edu", telefono: "73344556", semestre: "Cuarto semestre" },
    { id: 5, nombres: "Valeria", apellidos: "Cespedes Molina", email: "vcespedes@estudiante.edu", telefono: "74455667", semestre: "Primer semestre" },
    { id: 6, nombres: "Diego", apellidos: "Arce Camacho", email: "darce@estudiante.edu", telefono: "75566778", semestre: "Segundo semestre" },
  ],

  inscripciones: <Inscripcion[]>[
    { id: 1, cursoId: 1, estudianteId: 1, fecha: "2026-12-01", estado: "Confirmada" },
    { id: 2, cursoId: 1, estudianteId: 2, fecha: "2026-12-02", estado: "Pendiente" },
    { id: 3, cursoId: 2, estudianteId: 3, fecha: "2026-12-03", estado: "Confirmada" },
    { id: 4, cursoId: 4, estudianteId: 5, fecha: "2026-12-05", estado: "Confirmada" },
    { id: 5, cursoId: 6, estudianteId: 4, fecha: "2026-12-06", estado: "Pendiente" },
  ],
};

/** Devuelve el siguiente id disponible de una coleccion. */
export function siguienteId(coleccion: { id: number }[]): number {
  return coleccion.reduce((max, item) => Math.max(max, item.id), 0) + 1;
}

export { sha1 };
