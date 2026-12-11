import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import Landing from "../pages/Landing";
import Login from "../pages/Login";
import NoEncontrado from "../pages/NoEncontrado";
import Resumen from "../pages/admin/Resumen";
import Cursos from "../pages/admin/Cursos";
import Estudiantes from "../pages/admin/Estudiantes";
import Inscripciones from "../pages/admin/Inscripciones";
import Catalogo from "../pages/Catalogo";

import RutaProtegida from "./RutaProtegida";
import { RUTAS } from "./rutas";

/** Mapa de rutas de la aplicacion: publicas, privadas por rol y 404. */
export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Publicas */}
        <Route path={RUTAS.landing} element={<Landing />} />
        <Route path={RUTAS.login} element={<Login />} />

        {/* Privadas exclusivas del administrador */}
        <Route
          path={RUTAS.panel}
          element={
            <RutaProtegida roles={["admin"]}>
              <Resumen />
            </RutaProtegida>
          }
        />
        <Route
          path={RUTAS.cursos}
          element={
            <RutaProtegida roles={["admin"]}>
              <Cursos />
            </RutaProtegida>
          }
        />
        <Route
          path={RUTAS.estudiantes}
          element={
            <RutaProtegida roles={["admin"]}>
              <Estudiantes />
            </RutaProtegida>
          }
        />
        <Route
          path={RUTAS.inscripciones}
          element={
            <RutaProtegida roles={["admin"]}>
              <Inscripciones />
            </RutaProtegida>
          }
        />

        {/* Privada compartida: solo lectura para el invitado */}
        <Route
          path={RUTAS.catalogo}
          element={
            <RutaProtegida>
              <Catalogo />
            </RutaProtegida>
          }
        />

        <Route path="/admin" element={<Navigate to={RUTAS.panel} replace />} />
        <Route path="*" element={<NoEncontrado />} />
      </Routes>
    </BrowserRouter>
  );
}
