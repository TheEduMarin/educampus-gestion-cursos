import axios from "axios";
import type { AxiosError } from "axios";
import type { ErrorApi } from "../types";

export const CLAVE_TOKEN = "gc_token";

/**
 * Cliente HTTP unico de la aplicacion.
 * En desarrollo Vite redirige /api al servidor Express local; en produccion
 * Vercel resuelve la misma ruta con la funcion serverless.
 */
export const http = axios.create({
  baseURL: "/api",
  headers: { "Content-Type": "application/json" },
  timeout: 15000,
});

/** Adjunta el JWT guardado a cada peticion saliente. */
http.interceptors.request.use((config) => {
  const token = localStorage.getItem(CLAVE_TOKEN);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/** Si el token caduca o es invalido se limpia la sesion local. */
http.interceptors.response.use(
  (respuesta) => respuesta,
  (error: AxiosError) => {
    if (error.response?.status === 401) localStorage.removeItem(CLAVE_TOKEN);
    return Promise.reject(error);
  }
);

interface CuerpoError {
  message?: string;
  errores?: Record<string, string>;
}

/** Convierte cualquier fallo de red o de API en un objeto predecible. */
export function normalizarError(error: unknown): ErrorApi {
  if (axios.isAxiosError<CuerpoError>(error)) {
    if (!error.response) {
      return { mensaje: "No se pudo contactar con el servidor. Revisa tu conexion." };
    }
    return {
      mensaje: error.response.data?.message ?? "Ocurrio un error inesperado",
      estado: error.response.status,
      errores: error.response.data?.errores,
    };
  }
  return { mensaje: "Ocurrio un error inesperado" };
}
