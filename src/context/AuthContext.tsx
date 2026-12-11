import { createContext, useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import * as authService from "../services/authService";
import { normalizarError } from "../services/http";
import type { Rol, Usuario } from "../types";

interface ValorAuth {
  usuario: Usuario | null;
  cargando: boolean;
  esAdmin: boolean;
  iniciarSesion: (usuario: string, password: string) => Promise<Usuario>;
  cerrarSesion: () => Promise<void>;
  tieneRol: (...roles: Rol[]) => boolean;
}

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext<ValorAuth | null>(null);

/**
 * Gestiona el ciclo de vida de la sesion JWT:
 * login, persistencia en localStorage, revalidacion al recargar y logout.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargando, setCargando] = useState(true);

  // Al montar la aplicacion se revalida el token contra la API.
  useEffect(() => {
    let activo = true;
    authService
      .verificarSesion()
      .then((u) => activo && setUsuario(u))
      .finally(() => activo && setCargando(false));
    return () => {
      activo = false;
    };
  }, []);

  const iniciarSesion = useCallback(async (nombreUsuario: string, password: string) => {
    try {
      const respuesta = await authService.login(nombreUsuario, password);
      authService.guardarToken(respuesta.token);
      setUsuario(respuesta.user);
      return respuesta.user;
    } catch (error) {
      throw normalizarError(error);
    }
  }, []);

  const cerrarSesion = useCallback(async () => {
    await authService.logout();
    setUsuario(null);
  }, []);

  const tieneRol = useCallback((...roles: Rol[]) => !!usuario && roles.includes(usuario.rol), [usuario]);

  const valor = useMemo<ValorAuth>(
    () => ({
      usuario,
      cargando,
      esAdmin: usuario?.rol === "admin",
      iniciarSesion,
      cerrarSesion,
      tieneRol,
    }),
    [usuario, cargando, iniciarSesion, cerrarSesion, tieneRol]
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}
