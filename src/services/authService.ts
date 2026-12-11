import { http, CLAVE_TOKEN } from "./http";
import type { RespuestaLogin, Usuario } from "../types";

/** POST /api/auth/login - devuelve el JWT y los datos del usuario. */
export async function login(usuario: string, password: string): Promise<RespuestaLogin> {
  const { data } = await http.post<RespuestaLogin>("/auth/login", { usuario, password });
  return data;
}

/** GET /api/auth/verify - valida el token guardado al recargar la pagina. */
export async function verificarSesion(): Promise<Usuario | null> {
  if (!localStorage.getItem(CLAVE_TOKEN)) return null;
  try {
    const { data } = await http.get<{ success: boolean; user: Usuario }>("/auth/verify");
    return data.success ? data.user : null;
  } catch {
    return null;
  }
}

/** POST /api/auth/logout - invalida la sesion en el cliente. */
export async function logout(): Promise<void> {
  try {
    await http.post("/auth/logout");
  } catch {
    // El cierre de sesion siempre debe completarse del lado del cliente.
  } finally {
    localStorage.removeItem(CLAVE_TOKEN);
  }
}

export function guardarToken(token: string) {
  localStorage.setItem(CLAVE_TOKEN, token);
}
