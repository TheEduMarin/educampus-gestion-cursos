import { http } from "./http";
import type { Curso, DatosCurso } from "../types";

const RECURSO = "/cursos";

/** GET publico usado por la landing (no requiere token). */
export async function listarCursosPublicos(): Promise<Curso[]> {
  const { data } = await http.get<{ cursos: Curso[] }>(`${RECURSO}/publicos`);
  return data.cursos;
}

/** GET - requiere sesion (admin o invitado). */
export async function listarCursos(): Promise<Curso[]> {
  const { data } = await http.get<{ cursos: Curso[] }>(RECURSO);
  return data.cursos;
}

/** POST - solo admin. */
export async function crearCurso(datos: DatosCurso): Promise<Curso> {
  const { data } = await http.post<{ curso: Curso }>(RECURSO, datos);
  return data.curso;
}

/** PUT - solo admin. */
export async function actualizarCurso(id: number, datos: DatosCurso): Promise<Curso> {
  const { data } = await http.put<{ curso: Curso }>(`${RECURSO}/${id}`, datos);
  return data.curso;
}

/** DELETE - solo admin. */
export async function eliminarCurso(id: number): Promise<void> {
  await http.delete(`${RECURSO}/${id}`);
}
