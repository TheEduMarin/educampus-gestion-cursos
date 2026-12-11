import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Marca from "./Marca";
import { useAuth } from "../hooks/useAuth";
import { rutaInicialPorRol } from "../routes/rutas";

/** Cabecera publica con menu colapsable en pantallas pequenas. */
export default function Navbar() {
  const [abierto, setAbierto] = useState(false);
  const { usuario, cerrarSesion } = useAuth();
  const navegar = useNavigate();

  const salir = async () => {
    await cerrarSesion();
    setAbierto(false);
    navegar("/");
  };

  return (
    <header className="cabecera">
      <div className="contenedor cabecera__fila">
        <Marca />

        <button
          type="button"
          className="menu__boton"
          aria-expanded={abierto}
          aria-controls="menu-principal"
          onClick={() => setAbierto((v) => !v)}
        >
          <span className="menu__barras" aria-hidden="true" />
          <span className="visualmente-oculto">Abrir menu de navegacion</span>
        </button>

        <nav id="menu-principal" className="menu" hidden={!abierto} aria-label="Navegacion principal">
          <a href="/#cursos" onClick={() => setAbierto(false)}>
            Cursos
          </a>
          <a href="/#beneficios" onClick={() => setAbierto(false)}>
            Beneficios
          </a>
          <a href="/#instalaciones" onClick={() => setAbierto(false)}>
            Instalaciones
          </a>
          <a href="/#proceso" onClick={() => setAbierto(false)}>
            Inscripcion
          </a>
          <a href="/#contacto" onClick={() => setAbierto(false)}>
            Contacto
          </a>

          {usuario ? (
            <>
              <Link to={rutaInicialPorRol(usuario.rol)} className="boton boton--primario" onClick={() => setAbierto(false)}>
                Ir al panel
              </Link>
              <button type="button" className="boton boton--secundario" onClick={salir}>
                Cerrar sesion
              </button>
            </>
          ) : (
            <Link to="/login" className="boton boton--primario" onClick={() => setAbierto(false)}>
              Iniciar sesion
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
