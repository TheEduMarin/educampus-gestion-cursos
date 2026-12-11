import { useEffect, useMemo, useState } from "react";

import LayoutPanel from "../../components/LayoutPanel";
import Seo from "../../components/Seo";
import Modal from "../../components/Modal";
import ConfirmarDialogo from "../../components/ConfirmarDialogo";
import Cargador from "../../components/Cargador";
import Aviso from "../../components/Aviso";
import Etiqueta from "../../components/Etiqueta";
import CursoFormulario from "../../components/CursoFormulario";
import { CampoSelect, CampoTexto } from "../../components/Campo";

import { useNotificacion } from "../../hooks/useNotificacion";
import { normalizarError } from "../../services/http";
import { actualizarCurso, crearCurso, eliminarCurso, listarCursos } from "../../services/cursoService";
import { formatearBs, formatearFecha } from "../../utils/formato";
import { MODALIDADES } from "../../types";
import type { Curso, DatosCurso } from "../../types";

/**
 * CRUD completo de la entidad principal.
 * GET al montar, POST y PUT desde el modal y DELETE con confirmacion previa.
 */
export default function Cursos() {
  const { notificar } = useNotificacion();

  const [cursos, setCursos] = useState<Curso[]>([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);

  const [busqueda, setBusqueda] = useState("");
  const [filtroModalidad, setFiltroModalidad] = useState("");

  const [modalAbierto, setModalAbierto] = useState(false);
  const [enEdicion, setEnEdicion] = useState<Curso | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [erroresServidor, setErroresServidor] = useState<Record<string, string>>({});

  const [porEliminar, setPorEliminar] = useState<Curso | null>(null);
  const [eliminando, setEliminando] = useState(false);

  const cargar = async () => {
    setCargando(true);
    setErrorCarga(null);
    try {
      setCursos(await listarCursos());
    } catch (error) {
      setErrorCarga(normalizarError(error).mensaje);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const visibles = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();
    return cursos.filter((c) => {
      const coincideTexto =
        !termino ||
        c.nombre.toLowerCase().includes(termino) ||
        c.docente.toLowerCase().includes(termino) ||
        c.categoria.toLowerCase().includes(termino);
      const coincideModalidad = !filtroModalidad || c.modalidad === filtroModalidad;
      return coincideTexto && coincideModalidad;
    });
  }, [cursos, busqueda, filtroModalidad]);

  const abrirAlta = () => {
    setEnEdicion(null);
    setErroresServidor({});
    setModalAbierto(true);
  };

  const abrirEdicion = (curso: Curso) => {
    setEnEdicion(curso);
    setErroresServidor({});
    setModalAbierto(true);
  };

  /** POST cuando no hay curso en edicion, PUT cuando si lo hay. */
  const guardar = async (datos: DatosCurso) => {
    setGuardando(true);
    setErroresServidor({});
    try {
      if (enEdicion) {
        const actualizado = await actualizarCurso(enEdicion.id, datos);
        setCursos((previos) => previos.map((c) => (c.id === actualizado.id ? actualizado : c)));
        notificar("Curso actualizado correctamente", "ok");
      } else {
        const creado = await crearCurso(datos);
        setCursos((previos) => [...previos, creado]);
        notificar("Curso creado correctamente", "ok");
      }
      setModalAbierto(false);
    } catch (error) {
      const api = normalizarError(error);
      setErroresServidor(api.errores ?? {});
      notificar(api.mensaje, "error");
    } finally {
      setGuardando(false);
    }
  };

  const confirmarEliminacion = async () => {
    if (!porEliminar) return;
    setEliminando(true);
    try {
      await eliminarCurso(porEliminar.id);
      setCursos((previos) => previos.filter((c) => c.id !== porEliminar.id));
      notificar(`Curso "${porEliminar.nombre}" eliminado`, "ok");
      setPorEliminar(null);
    } catch (error) {
      notificar(normalizarError(error).mensaje, "error");
    } finally {
      setEliminando(false);
    }
  };

  return (
    <LayoutPanel
      titulo="Gestion de cursos"
      descripcion="Alta, edicion y baja de la oferta academica del instituto."
      acciones={
        <button type="button" className="boton boton--primario" onClick={abrirAlta}>
          <span aria-hidden="true">+</span> Nuevo curso
        </button>
      }
    >
      <Seo
        titulo="Gestion de cursos"
        descripcion="Panel de administracion de cursos de EduCampus: crear, editar y eliminar la oferta academica."
        ruta="/panel/cursos"
        noIndexar
      />

      <section className="tarjeta">
        <div className="tarjeta__cuerpo">
          <div className="barra-herramientas">
            <div className="barra-herramientas__filtros">
              <CampoTexto
                id="buscar-curso"
                etiqueta="Buscar"
                valor={busqueda}
                onCambio={setBusqueda}
                placeholder="Nombre, docente o categoria"
              />
              <CampoSelect
                id="filtrar-modalidad"
                etiqueta="Modalidad"
                valor={filtroModalidad}
                onCambio={setFiltroModalidad}
                placeholder="Todas las modalidades"
                opciones={MODALIDADES.map((m) => ({ valor: m, texto: m }))}
              />
            </div>
            <p style={{ margin: 0, color: "var(--texto-suave)", fontSize: "0.9rem" }}>
              {visibles.length} de {cursos.length} cursos
            </p>
          </div>

          {cargando && <Cargador texto="Cargando cursos..." />}
          {errorCarga && (
            <>
              <Aviso tipo="error">{errorCarga}</Aviso>
              <button type="button" className="boton boton--secundario" onClick={cargar}>
                Reintentar
              </button>
            </>
          )}

          {!cargando && !errorCarga && (
            <div className="tabla-scroll">
              <table className="tabla">
                <caption>Listado de cursos registrados en el sistema</caption>
                <thead>
                  <tr>
                    <th scope="col">Curso</th>
                    <th scope="col">Categoria</th>
                    <th scope="col">Modalidad</th>
                    <th scope="col">Horas</th>
                    <th scope="col">Cupo</th>
                    <th scope="col">Inversion</th>
                    <th scope="col">Inicio</th>
                    <th scope="col">Estado</th>
                    <th scope="col">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {visibles.length === 0 && (
                    <tr>
                      <td colSpan={9} className="tabla__vacia">
                        No se encontraron cursos con los filtros aplicados.
                      </td>
                    </tr>
                  )}

                  {visibles.map((curso) => (
                    <tr key={curso.id}>
                      <td>
                        <strong>{curso.nombre}</strong>
                        <br />
                        <span style={{ color: "var(--texto-suave)", fontSize: "0.85rem" }}>{curso.docente}</span>
                      </td>
                      <td>{curso.categoria}</td>
                      <td>{curso.modalidad}</td>
                      <td>{curso.duracionHoras}</td>
                      <td>{curso.cupo}</td>
                      <td>{formatearBs(curso.precio)}</td>
                      <td>{formatearFecha(curso.fechaInicio)}</td>
                      <td>
                        <Etiqueta variante={curso.publicado ? "ok" : "aviso"}>
                          {curso.publicado ? "Publicado" : "Borrador"}
                        </Etiqueta>
                      </td>
                      <td>
                        <div className="tabla__acciones">
                          <button
                            type="button"
                            className="boton boton--secundario boton--sm"
                            onClick={() => abrirEdicion(curso)}
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            className="boton boton--peligro boton--sm"
                            onClick={() => setPorEliminar(curso)}
                          >
                            Eliminar
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      <Modal
        abierto={modalAbierto}
        titulo={enEdicion ? `Editar: ${enEdicion.nombre}` : "Registrar nuevo curso"}
        onCerrar={() => !guardando && setModalAbierto(false)}
      >
        <CursoFormulario
          key={enEdicion?.id ?? "nuevo"}
          curso={enEdicion}
          enviando={guardando}
          erroresServidor={erroresServidor}
          onGuardar={guardar}
          onCancelar={() => setModalAbierto(false)}
        />
      </Modal>

      <ConfirmarDialogo
        abierto={porEliminar !== null}
        titulo="Eliminar curso"
        mensaje={`Se eliminara "${porEliminar?.nombre}" junto con sus inscripciones asociadas. Esta accion no se puede deshacer.`}
        procesando={eliminando}
        onConfirmar={confirmarEliminacion}
        onCancelar={() => setPorEliminar(null)}
      />
    </LayoutPanel>
  );
}
