import { useEffect, useMemo, useState } from "react";

import LayoutPanel from "../../components/LayoutPanel";
import Seo from "../../components/Seo";
import Modal from "../../components/Modal";
import ConfirmarDialogo from "../../components/ConfirmarDialogo";
import Cargador from "../../components/Cargador";
import Aviso from "../../components/Aviso";
import EstudianteFormulario from "../../components/EstudianteFormulario";
import { CampoTexto } from "../../components/Campo";

import { useNotificacion } from "../../hooks/useNotificacion";
import { normalizarError } from "../../services/http";
import {
  actualizarEstudiante,
  crearEstudiante,
  eliminarEstudiante,
  listarEstudiantes,
} from "../../services/estudianteService";
import type { DatosEstudiante, Estudiante } from "../../types";

/** CRUD de estudiantes del instituto. */
export default function Estudiantes() {
  const { notificar } = useNotificacion();

  const [estudiantes, setEstudiantes] = useState<Estudiante[]>([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);
  const [busqueda, setBusqueda] = useState("");

  const [modalAbierto, setModalAbierto] = useState(false);
  const [enEdicion, setEnEdicion] = useState<Estudiante | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [erroresServidor, setErroresServidor] = useState<Record<string, string>>({});

  const [porEliminar, setPorEliminar] = useState<Estudiante | null>(null);
  const [eliminando, setEliminando] = useState(false);

  const cargar = async () => {
    setCargando(true);
    setErrorCarga(null);
    try {
      setEstudiantes(await listarEstudiantes());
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
    if (!termino) return estudiantes;
    return estudiantes.filter((e) =>
      `${e.nombres} ${e.apellidos} ${e.email}`.toLowerCase().includes(termino)
    );
  }, [estudiantes, busqueda]);

  const guardar = async (datos: DatosEstudiante) => {
    setGuardando(true);
    setErroresServidor({});
    try {
      if (enEdicion) {
        const actualizado = await actualizarEstudiante(enEdicion.id, datos);
        setEstudiantes((previos) => previos.map((e) => (e.id === actualizado.id ? actualizado : e)));
        notificar("Estudiante actualizado correctamente", "ok");
      } else {
        const creado = await crearEstudiante(datos);
        setEstudiantes((previos) => [...previos, creado]);
        notificar("Estudiante registrado correctamente", "ok");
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
      await eliminarEstudiante(porEliminar.id);
      setEstudiantes((previos) => previos.filter((e) => e.id !== porEliminar.id));
      notificar("Estudiante eliminado correctamente", "ok");
      setPorEliminar(null);
    } catch (error) {
      notificar(normalizarError(error).mensaje, "error");
    } finally {
      setEliminando(false);
    }
  };

  return (
    <LayoutPanel
      titulo="Gestion de estudiantes"
      descripcion="Registro y mantenimiento de los estudiantes del instituto."
      acciones={
        <button
          type="button"
          className="boton boton--primario"
          onClick={() => {
            setEnEdicion(null);
            setErroresServidor({});
            setModalAbierto(true);
          }}
        >
          <span aria-hidden="true">+</span> Nuevo estudiante
        </button>
      }
    >
      <Seo
        titulo="Gestion de estudiantes"
        descripcion="Panel de administracion de estudiantes de EduCampus."
        ruta="/panel/estudiantes"
        noIndexar
      />

      <section className="tarjeta">
        <div className="tarjeta__cuerpo">
          <div className="barra-herramientas">
            <div className="barra-herramientas__filtros">
              <CampoTexto
                id="buscar-estudiante"
                etiqueta="Buscar"
                valor={busqueda}
                onCambio={setBusqueda}
                placeholder="Nombre, apellido o correo"
              />
            </div>
            <p style={{ margin: 0, color: "var(--texto-suave)", fontSize: "0.9rem" }}>
              {visibles.length} de {estudiantes.length} estudiantes
            </p>
          </div>

          {cargando && <Cargador texto="Cargando estudiantes..." />}
          {errorCarga && <Aviso tipo="error">{errorCarga}</Aviso>}

          {!cargando && !errorCarga && (
            <div className="tabla-scroll">
              <table className="tabla">
                <caption>Estudiantes registrados en el sistema</caption>
                <thead>
                  <tr>
                    <th scope="col">Estudiante</th>
                    <th scope="col">Correo</th>
                    <th scope="col">Telefono</th>
                    <th scope="col">Semestre</th>
                    <th scope="col">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {visibles.length === 0 && (
                    <tr>
                      <td colSpan={5} className="tabla__vacia">
                        No hay estudiantes que coincidan con la busqueda.
                      </td>
                    </tr>
                  )}

                  {visibles.map((e) => (
                    <tr key={e.id}>
                      <td>
                        <strong>
                          {e.apellidos}, {e.nombres}
                        </strong>
                      </td>
                      <td>
                        <a href={`mailto:${e.email}`}>{e.email}</a>
                      </td>
                      <td>{e.telefono}</td>
                      <td>{e.semestre}</td>
                      <td>
                        <div className="tabla__acciones">
                          <button
                            type="button"
                            className="boton boton--secundario boton--sm"
                            onClick={() => {
                              setEnEdicion(e);
                              setErroresServidor({});
                              setModalAbierto(true);
                            }}
                          >
                            Editar
                          </button>
                          <button type="button" className="boton boton--peligro boton--sm" onClick={() => setPorEliminar(e)}>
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
        titulo={enEdicion ? "Editar estudiante" : "Registrar nuevo estudiante"}
        onCerrar={() => !guardando && setModalAbierto(false)}
      >
        <EstudianteFormulario
          key={enEdicion?.id ?? "nuevo"}
          estudiante={enEdicion}
          enviando={guardando}
          erroresServidor={erroresServidor}
          onGuardar={guardar}
          onCancelar={() => setModalAbierto(false)}
        />
      </Modal>

      <ConfirmarDialogo
        abierto={porEliminar !== null}
        titulo="Eliminar estudiante"
        mensaje={`Se eliminara a ${porEliminar?.nombres} ${porEliminar?.apellidos} y sus inscripciones. Esta accion no se puede deshacer.`}
        procesando={eliminando}
        onConfirmar={confirmarEliminacion}
        onCancelar={() => setPorEliminar(null)}
      />
    </LayoutPanel>
  );
}
