import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import Cargador from "../components/Cargador";
import { useAuth } from "../hooks/useAuth";
import { rutaInicialPorRol } from "./rutas";
import type { Rol } from "../types";

interface Props {
  /** Roles autorizados. Si se omite, basta con tener sesion iniciada. */
  roles?: Rol[];
  children: ReactNode;
}

/**
 * Guardian de rutas privadas:
 * 1. Espera a que termine la validacion del token.
 * 2. Sin sesion redirige al login recordando el destino solicitado.
 * 3. Con sesion pero sin el rol requerido devuelve al area permitida.
 */
export default function RutaProtegida({ roles, children }: Props) {
  const { usuario, cargando } = useAuth();
  const ubicacion = useLocation();

  if (cargando) return <Cargador texto="Verificando sesion..." />;

  if (!usuario) return <Navigate to="/login" state={{ destino: ubicacion.pathname }} replace />;

  if (roles && !roles.includes(usuario.rol)) {
    return <Navigate to={rutaInicialPorRol(usuario.rol)} replace />;
  }

  return <>{children}</>;
}
