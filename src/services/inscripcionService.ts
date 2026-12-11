import { http } from "./http";
import type { DatosInscripcion, Inscripcion } from "../types";

const RECURSO = "/inscripciones";

export async function listarInscripciones(): Promise<Inscripcion[]> {
  const { data } = await http.get<{ inscripciones: Inscripcion[] }>(RECURSO);
  return data.inscripciones;
}

export async function crearInscripcion(datos: DatosInscripcion): Promise<Inscripcion> {
  const { data } = await http.post<{ inscripcion: Inscripcion }>(RECURSO, datos);
  return data.inscripcion;
}

export async function actualizarInscripcion(id: number, datos: DatosInscripcion): Promise<Inscripcion> {
  const { data } = await http.put<{ inscripcion: Inscripcion }>(`${RECURSO}/${id}`, datos);
  return data.inscripcion;
}

export async function eliminarInscripcion(id: number): Promise<void> {
  await http.delete(`${RECURSO}/${id}`);
}
