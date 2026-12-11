import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import LayoutPanel from "../../components/LayoutPanel";
import Seo from "../../components/Seo";
import Cargador from "../../components/Cargador";
import Aviso from "../../components/Aviso";
import Etiqueta from "../../components/Etiqueta";

import { normalizarError } from "../../services/http";
import { listarCursos } from "../../services/cursoService";
import { listarEstudiantes } from "../../services/estudianteService";
import { listarInscripciones } from "../../services/inscripcionService";
import { formatearFecha } from "../../utils/formato";
import { RUTAS } from "../../routes/rutas";
import type { Curso, Estudiante, Inscripcion } from "../../types";

/** Vista inicial del administrador con indicadores del sistema. */
export default function Resumen() {
  const [cursos, setCursos] = useState<Curso[]>([]);
  const [estudiantes, setEstudiantes] = useState<Estudiante[]>([]);
  const [inscripciones, setInscripciones] = useState<Inscripcion[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([listarCursos(), listarEstudiantes(), listarInscripciones()])
      .then(([c, e, i]) => {
        setCursos(c);
        setEstudiantes(e);
        setInscripciones(i);
      })
      .catch((e) => setError(normalizarError(e).mensaje))
      .finally(() => setCargando(false));
  }, []);

  const confirmadas = inscripciones.filter((i) => i.estado === "Confirmada").length;
  const pendientes = inscripciones.filter((i) => i.estado === "Pendiente").length;

  const ocupacion = (curso: Curso) =>
    inscripciones.filter((i) => i.cursoId === curso.id && i.estado !== "Anulada").length;

  return (
    <LayoutPanel titulo="Resumen academico" descripcion="Indicadores generales de la gestion actual.">
      <Seo
        titulo="Resumen academico"
        descripcion="Panel principal de administracion de EduCampus con indicadores de cursos, estudiantes e inscripciones."
        ruta="/panel"
        noIndexar
      />

      {cargando && <Cargador />}
      {error && <Aviso tipo="error">{error}</Aviso>}

      {!cargando && !error && (
        <>
          <section className="estadisticas" aria-label="Indicadores generales">
            {[
              { titulo: "Cursos registrados", valor: cursos.length },
              { titulo: "Estudiantes activos", valor: estudiantes.length },
              { titulo: "Inscripciones confirmadas", valor: confirmadas },
              { titulo: "Inscripciones pendientes", valor: pendientes },
            ].map((e) => (
              <article className="tarjeta estadistica" key={e.titulo}>
                <p className="estadistica__valor">{e.valor}</p>
                <p className="estadistica__titulo">{e.titulo}</p>
              </article>
            ))}
          </section>

          <section className="tarjeta">
            <div className="tarjeta__cuerpo">
              <div className="barra-herramientas">
                <h2 style={{ margin: 0, fontSize: "1.1rem" }}>Ocupacion por curso</h2>
                <Link to={RUTAS.cursos} className="boton boton--secundario boton--sm">
                  Administrar cursos
                </Link>
              </div>

              <div className="tabla-scroll">
                <table className="tabla">
                  <caption>Cupos ocupados frente al cupo maximo de cada curso</caption>
                  <thead>
                    <tr>
                      <th scope="col">Curso</th>
                      <th scope="col">Docente</th>
                      <th scope="col">Inicio</th>
                      <th scope="col">Ocupacion</th>
                      <th scope="col">Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cursos.map((curso) => {
                      const ocupados = ocupacion(curso);
                      const porcentaje = Math.round((ocupados / curso.cupo) * 100);
                      return (
                        <tr key={curso.id}>
                          <td>
                            <strong>{curso.nombre}</strong>
                          </td>
                          <td>{curso.docente}</td>
                          <td>{formatearFecha(curso.fechaInicio)}</td>
                          <td>
                            {ocupados} / {curso.cupo}{" "}
                            <span style={{ color: "var(--texto-suave)" }}>({porcentaje}%)</span>
                          </td>
                          <td>
                            <Etiqueta variante={curso.publicado ? "ok" : "aviso"}>
                              {curso.publicado ? "Publicado" : "Borrador"}
                            </Etiqueta>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </>
      )}
    </LayoutPanel>
  );
}
