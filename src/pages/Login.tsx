import { useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";

import Seo from "../components/Seo";
import Aviso from "../components/Aviso";
import Marca from "../components/Marca";
import { CampoTexto } from "../components/Campo";
import { useAuth } from "../hooks/useAuth";
import { useNotificacion } from "../hooks/useNotificacion";
import { rutaInicialPorRol } from "../routes/rutas";
import type { ErrorApi } from "../types";

interface Errores {
  usuario?: string;
  password?: string;
}

/** Validacion en cliente antes de gastar una peticion al servidor. */
function validar(usuario: string, password: string): Errores {
  const errores: Errores = {};

  if (!usuario.trim()) errores.usuario = "El usuario es obligatorio";
  else if (usuario.trim().length < 4) errores.usuario = "Debe tener al menos 4 caracteres";
  else if (!/^[a-zA-Z0-9._-]+$/.test(usuario.trim())) errores.usuario = "Solo letras, numeros, punto, guion y guion bajo";

  if (!password) errores.password = "La contrasena es obligatoria";
  else if (password.length < 6) errores.password = "Debe tener al menos 6 caracteres";

  return errores;
}

/** Formulario de inicio de sesion contra la API JWT. */
export default function Login() {
  const { usuario: sesion, cargando, iniciarSesion } = useAuth();
  const { notificar } = useNotificacion();
  const navegar = useNavigate();
  const ubicacion = useLocation();

  const [usuario, setUsuario] = useState("");
  const [password, setPassword] = useState("");
  const [errores, setErrores] = useState<Errores>({});
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  // Si ya hay sesion activa no tiene sentido mostrar el formulario.
  if (!cargando && sesion) return <Navigate to={rutaInicialPorRol(sesion.rol)} replace />;

  const enviar = async (evento: FormEvent) => {
    evento.preventDefault();
    setErrorGeneral(null);

    const encontrados = validar(usuario, password);
    setErrores(encontrados);
    if (Object.keys(encontrados).length > 0) return;

    setEnviando(true);
    try {
      const autenticado = await iniciarSesion(usuario.trim().toLowerCase(), password);
      notificar(`Bienvenido, ${autenticado.nombre}`, "ok");

      const destino = (ubicacion.state as { destino?: string } | null)?.destino;
      navegar(destino ?? rutaInicialPorRol(autenticado.rol), { replace: true });
    } catch (error) {
      const api = error as ErrorApi;
      setErrorGeneral(api.mensaje);
      if (api.errores) setErrores(api.errores);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <>
      <Seo
        titulo="Iniciar sesion"
        descripcion="Accede a la plataforma academica de EduCampus con tu cuenta institucional para administrar cursos o consultar el catalogo."
        ruta="/login"
        noIndexar
      />

      <div className="login">
        <aside className="login__lateral">
          <Marca />
          <div>
            <h2>Plataforma academica EduCampus</h2>
            <p style={{ color: "rgba(255,255,255,.85)" }}>
              Un unico acceso para el area academica y para los estudiantes del Instituto Tecnologico.
            </p>
            <ul className="login__lista">
              <li>
                <span aria-hidden="true">✓</span> Autenticacion con token JWT firmado en el servidor
              </li>
              <li>
                <span aria-hidden="true">✓</span> Permisos diferenciados por rol de usuario
              </li>
              <li>
                <span aria-hidden="true">✓</span> Sesion persistente mientras el token sea valido
              </li>
            </ul>
          </div>
          <p style={{ fontSize: "0.85rem", color: "rgba(255,255,255,.6)", margin: 0 }}>
            Proyecto final · Tecnologias Web II (SIS-215)
          </p>
        </aside>

        <main className="login__formulario" id="contenido">
          <div className="login__caja">
            <Link to="/" style={{ fontSize: "0.9rem", fontWeight: 600, textDecoration: "none" }}>
              ← Volver al sitio
            </Link>

            <h1 style={{ fontSize: "1.8rem", marginTop: "1rem" }}>Iniciar sesion</h1>
            <p style={{ color: "var(--texto-suave)" }}>Ingresa tus credenciales institucionales para continuar.</p>

            {errorGeneral && <Aviso tipo="error">{errorGeneral}</Aviso>}

            <form onSubmit={enviar} noValidate>
              <CampoTexto
                id="usuario"
                etiqueta="Usuario"
                requerido
                valor={usuario}
                onCambio={setUsuario}
                error={errores.usuario}
                placeholder="admin"
                autoComplete="username"
                ayuda="Minimo 4 caracteres, sin espacios."
              />

              <CampoTexto
                id="password"
                etiqueta="Contrasena"
                tipo="password"
                requerido
                valor={password}
                onCambio={setPassword}
                error={errores.password}
                placeholder="••••••••"
                autoComplete="current-password"
                ayuda="Minimo 6 caracteres."
              />

              <button type="submit" className="boton boton--primario boton--bloque" disabled={enviando}>
                {enviando ? "Verificando..." : "Ingresar"}
              </button>
            </form>

            <div className="login__credenciales">
              <strong>Cuentas de demostracion</strong>
              <p style={{ margin: "0.45rem 0 0" }}>
                Administrador: <code>admin</code> / <code>admin123</code>
                <br />
                Invitado: <code>invitado</code> / <code>invitado123</code>
              </p>
            </div>
          </div>
        </main>
      </div>
    </>
  );
}
