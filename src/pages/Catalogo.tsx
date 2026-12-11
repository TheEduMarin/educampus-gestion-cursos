import { useEffect, useMemo, useState } from "react";

import LayoutPanel from "../components/LayoutPanel";
import Seo from "../components/Seo";
import Cargador from "../components/Cargador";
import Aviso from "../components/Aviso";
import TarjetaCurso from "../components/TarjetaCurso";
import { CampoSelect, CampoTexto } from "../components/Campo";

import { useAuth } from "../hooks/useAuth";
import { normalizarError } from "../services/http";
import { listarCursos } from "../services/cursoService";
import { MODALIDADES } from "../types";
import type { Curso } from "../types";

/**
 * Pagina de visualizacion compartida.
 * El invitado solo consulta: no se renderiza ningun control de escritura.
 */
export default function Catalogo() {
  const { esAdmin } = useAuth();

  const [cursos, setCursos] = useState<Curso[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busqueda, setBusqueda] = useState("");
  const [modalidad, setModalidad] = useState("");

  useEffect(() => {
    listarCursos()
      .then(setCursos)
      .catch((e) => setError(normalizarError(e).mensaje))
      .finally(() => setCargando(false));
  }, []);

  const visibles = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();
    return cursos.filter((c) => {
      const texto = !termino || `${c.nombre} ${c.docente} ${c.categoria}`.toLowerCase().includes(termino);
      return texto && (!modalidad || c.modalidad === modalidad);
    });
  }, [cursos, busqueda, modalidad]);

  return (
    <LayoutPanel
      titulo="Catalogo de cursos"
      descripcion={
        esAdmin
          ? "Vista de consulta de la oferta academica registrada."
          : "Consulta la oferta academica disponible. Tu rol es de solo lectura."
      }
    >
      <Seo
        titulo="Catalogo de cursos"
        descripcion="Consulta el catalogo academico de EduCampus con detalle de modalidad, carga horaria, docente y cupos."
        ruta="/panel/catalogo"
        noIndexar
      />

      {!esAdmin && (
        <Aviso tipo="info">
          Tu sesion corresponde al rol <strong>invitado</strong>: puedes visualizar los registros, pero no crear,
          modificar ni eliminar informacion.
        </Aviso>
      )}

      <section className="tarjeta">
        <div className="tarjeta__cuerpo">
          <div className="barra-herramientas">
            <div className="barra-herramientas__filtros">
              <CampoTexto
                id="buscar-catalogo"
                etiqueta="Buscar curso"
                valor={busqueda}
                onCambio={setBusqueda}
                placeholder="Nombre, docente o categoria"
              />
              <CampoSelect
                id="modalidad-catalogo"
                etiqueta="Modalidad"
                valor={modalidad}
                onCambio={setModalidad}
                placeholder="Todas las modalidades"
                opciones={MODALIDADES.map((m) => ({ valor: m, texto: m }))}
              />
            </div>
            <p style={{ margin: 0, color: "var(--texto-suave)", fontSize: "0.9rem" }}>
              {visibles.length} de {cursos.length} cursos
            </p>
          </div>

          {cargando && <Cargador texto="Cargando catalogo..." />}
          {error && <Aviso tipo="error">{error}</Aviso>}

          {!cargando && !error && visibles.length === 0 && (
            <p className="tabla__vacia">No se encontraron cursos con los filtros aplicados.</p>
          )}
        </div>
      </section>

      {!cargando && !error && visibles.length > 0 && (
        <div className="rejilla rejilla--3">
          {visibles.map((curso) => (
            <TarjetaCurso key={curso.id} curso={curso} />
          ))}
        </div>
      )}
    </LayoutPanel>
  );
}
