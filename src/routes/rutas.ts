import type { Rol } from "../types";

/** Catalogo central de rutas para evitar cadenas repetidas. */
export const RUTAS = {
  landing: "/",
  login: "/login",
  panel: "/panel",
  cursos: "/panel/cursos",
  estudiantes: "/panel/estudiantes",
  inscripciones: "/panel/inscripciones",
  catalogo: "/panel/catalogo",
} as const;

/** Pagina de aterrizaje tras iniciar sesion segun el rol. */
export function rutaInicialPorRol(rol: Rol): string {
  return rol === "admin" ? RUTAS.panel : RUTAS.catalogo;
}

export interface EnlaceNavegacion {
  a: string;
  texto: string;
  icono: string;
  soloAdmin: boolean;
}

/** Menu lateral del panel; los enlaces de admin se ocultan al invitado. */
export const ENLACES_PANEL: EnlaceNavegacion[] = [
  { a: RUTAS.panel, texto: "Resumen", icono: "▦", soloAdmin: true },
  { a: RUTAS.cursos, texto: "Cursos", icono: "▤", soloAdmin: true },
  { a: RUTAS.estudiantes, texto: "Estudiantes", icono: "☰", soloAdmin: true },
  { a: RUTAS.inscripciones, texto: "Inscripciones", icono: "✓", soloAdmin: true },
  { a: RUTAS.catalogo, texto: "Catalogo de cursos", icono: "◉", soloAdmin: false },
];
