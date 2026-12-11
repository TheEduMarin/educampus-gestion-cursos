import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

/** Acceso tipado a la sesion actual. Falla rapido si falta el proveedor. */
export function useAuth() {
  const contexto = useContext(AuthContext);
  if (!contexto) throw new Error("useAuth debe usarse dentro de <AuthProvider>");
  return contexto;
}
