import { http } from "./http";
import type { DatosEstudiante, Estudiante } from "../types";

const RECURSO = "/estudiantes";

export async function listarEstudiantes(): Promise<Estudiante[]> {
  const { data } = await http.get<{ estudiantes: Estudiante[] }>(RECURSO);
  return data.estudiantes;
}

export async function crearEstudiante(datos: DatosEstudiante): Promise<Estudiante> {
  const { data } = await http.post<{ estudiante: Estudiante }>(RECURSO, datos);
  return data.estudiante;
}

export async function actualizarEstudiante(id: number, datos: DatosEstudiante): Promise<Estudiante> {
  const { data } = await http.put<{ estudiante: Estudiante }>(`${RECURSO}/${id}`, datos);
  return data.estudiante;
}

export async function eliminarEstudiante(id: number): Promise<void> {
  await http.delete(`${RECURSO}/${id}`);
}
