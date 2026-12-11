import { useState } from "react";
import type { ReactNode } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import Marca from "./Marca";
import Etiqueta from "./Etiqueta";
import { useAuth } from "../hooks/useAuth";
import { ENLACES_PANEL } from "../routes/rutas";

interface Props {
  titulo: string;
  descripcion: string;
  acciones?: ReactNode;
  children: ReactNode;
}

/**
 * Estructura del area privada. El menu lateral se construye a partir del rol,
 * de modo que el invitado nunca ve los accesos de administracion.
 */
export default function LayoutPanel({ titulo, descripcion, acciones, children }: Props) {
  const { usuario, esAdmin, cerrarSesion } = useAuth();
  const navegar = useNavigate();
  const [saliendo, setSaliendo] = useState(false);

  const salir = async () => {
    setSaliendo(true);
    await cerrarSesion();
    navegar("/login", { replace: true });
  };

  const iniciales = (usuario?.nombre ?? "US")
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();

  const enlaces = ENLACES_PANEL.filter((e) => !e.soloAdmin || esAdmin);

  return (
    <div className="panel">
      <aside className="barra-lateral">
        <Marca a="/" />

        <nav className="barra-lateral__nav" aria-label="Navegacion del panel">
          {enlaces.map((enlace) => (
            <NavLink
              key={enlace.a}
              to={enlace.a}
              end={enlace.a === "/panel"}
              className={({ isActive }) => `barra-lateral__enlace${isActive ? " activo" : ""}`}
            >
              <span aria-hidden="true">{enlace.icono}</span>
              {enlace.texto}
            </NavLink>
          ))}
        </nav>

        <div className="barra-lateral__pie">
          <div className="barra-lateral__usuario">
            <span className="avatar" aria-hidden="true">
              {iniciales}
            </span>
            <span>
              <strong style={{ color: "#fff", display: "block", fontSize: "0.88rem" }}>{usuario?.nombre}</strong>
              <Etiqueta variante={esAdmin ? "ok" : "neutra"}>{esAdmin ? "Administrador" : "Invitado"}</Etiqueta>
            </span>
          </div>
          <button type="button" className="boton boton--secundario boton--sm boton--bloque" onClick={salir} disabled={saliendo}>
            {saliendo ? "Cerrando..." : "Cerrar sesion"}
          </button>
        </div>
      </aside>

      <div className="panel__contenido">
        <header className="panel__cabecera">
          <div>
            <h1>{titulo}</h1>
            <p>{descripcion}</p>
          </div>
          {acciones && <div className="panel__barra-superior">{acciones}</div>}
        </header>

        <main className="panel__cuerpo" id="contenido">
          {children}
        </main>
      </div>
    </div>
  );
}
