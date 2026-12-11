import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";

import LayoutPanel from "../../components/LayoutPanel";
import Seo from "../../components/Seo";
import Modal from "../../components/Modal";
import ConfirmarDialogo from "../../components/ConfirmarDialogo";
import Cargador from "../../components/Cargador";
import Aviso from "../../components/Aviso";
import Etiqueta from "../../components/Etiqueta";
import { CampoSelect, CampoTexto } from "../../components/Campo";

import { useNotificacion } from "../../hooks/useNotificacion";
import { normalizarError } from "../../services/http";
import { listarCursos } from "../../services/cursoService";
import { listarEstudiantes } from "../../services/estudianteService";
import {
  actualizarInscripcion,
  crearInscripcion,
  eliminarInscripcion,
  listarInscripciones,
} from "../../services/inscripcionService";
import { formatearFecha } from "../../utils/formato";
import { ESTADOS_INSCRIPCION } from "../../types";
import type { Curso, DatosInscripcion, EstadoInscripcion, Estudiante, Inscripcion } from "../../types";

const hoy = () => new Date().toISOString().slice(0, 10);

const VARIANTE: Record<EstadoInscripcion, "ok" | "aviso" | "peligro"> = {
  Confirmada: "ok",
  Pendiente: "aviso",
  Anulada: "peligro",
};

/** Relaciona estudiantes con cursos: CRUD de inscripciones. */
export default function Inscripciones() {
  const { notificar } = useNotificacion();

  const [inscripciones, setInscripciones] = useState<Inscripcion[]>([]);
  const [cursos, setCursos] = useState<Curso[]>([]);
  const [estudiantes, setEstudiantes] = useState<Estudiante[]>([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);

  const [filtroCurso, setFiltroCurso] = useState("");

  const [modalAbierto, setModalAbierto] = useState(false);
  const [enEdicion, setEnEdicion] = useState<Inscripcion | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [errores, setErrores] = useState<Record<string, string>>({});

  const [formulario, setFormulario] = useState<DatosInscripcion>({
    cursoId: 0,
    estudianteId: 0,
    fecha: hoy(),
    estado: "Pendiente",
  });

  const [porEliminar, setPorEliminar] = useState<Inscripcion | null>(null);
  const [eliminando, setEliminando] = useState(false);

  const cargar = async () => {
    setCargando(true);
    setErrorCarga(null);
    try {
      const [i, c, e] = await Promise.all([listarInscripciones(), listarCursos(), listarEstudiantes()]);
      setInscripciones(i);
      setCursos(c);
      setEstudiantes(e);
    } catch (error) {
      setErrorCarga(normalizarError(error).mensaje);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const nombreCurso = (id: number) => cursos.find((c) => c.id === id)?.nombre ?? "Curso eliminado";
  const nombreEstudiante = (id: number) => {
    const e = estudiantes.find((x) => x.id === id);
    return e ? `${e.apellidos}, ${e.nombres}` : "Estudiante eliminado";
  };

  const visibles = useMemo(
    () => (filtroCurso ? inscripciones.filter((i) => i.cursoId === Number(filtroCurso)) : inscripciones),
    [inscripciones, filtroCurso]
  );

  const abrir = (inscripcion: Inscripcion | null) => {
    setEnEdicion(inscripcion);
    setErrores({});
    setFormulario(
      inscripcion
        ? { cursoId: inscripcion.cursoId, estudianteId: inscripcion.estudianteId, fecha: inscripcion.fecha, estado: inscripcion.estado }
        : { cursoId: 0, estudianteId: 0, fecha: hoy(), estado: "Pendiente" }
    );
    setModalAbierto(true);
  };

  const validar = (): Record<string, string> => {
    const e: Record<string, string> = {};
    if (!formulario.cursoId) e.cursoId = "Selecciona un curso";
    if (!formulario.estudianteId) e.estudianteId = "Selecciona un estudiante";
    if (!formulario.fecha) e.fecha = "La fecha es obligatoria";
    if (!ESTADOS_INSCRIPCION.includes(formulario.estado)) e.estado = "Selecciona un estado valido";
    return e;
  };

  const guardar = async (evento: FormEvent) => {
    evento.preventDefault();

    const encontrados = validar();
    setErrores(encontrados);
    if (Object.keys(encontrados).length > 0) return;

    setGuardando(true);
    try {
      if (enEdicion) {
        const actualizada = await actualizarInscripcion(enEdicion.id, formulario);
        setInscripciones((previas) => previas.map((i) => (i.id === actualizada.id ? actualizada : i)));
        notificar("Inscripcion actualizada correctamente", "ok");
      } else {
        const creada = await crearInscripcion(formulario);
        setInscripciones((previas) => [...previas, creada]);
        notificar("Inscripcion registrada correctamente", "ok");
      }
      setModalAbierto(false);
    } catch (error) {
      const api = normalizarError(error);
      setErrores(api.errores ?? {});
      notificar(api.mensaje, "error");
    } finally {
      setGuardando(false);
    }
  };

  const confirmarEliminacion = async () => {
    if (!porEliminar) return;
    setEliminando(true);
    try {
      await eliminarInscripcion(porEliminar.id);
      setInscripciones((previas) => previas.filter((i) => i.id !== porEliminar.id));
      notificar("Inscripcion eliminada correctamente", "ok");
      setPorEliminar(null);
    } catch (error) {
      notificar(normalizarError(error).mensaje, "error");
    } finally {
      setEliminando(false);
    }
  };

  return (
    <LayoutPanel
      titulo="Gestion de inscripciones"
      descripcion="Control de estudiantes inscritos por curso y estado de cada solicitud."
      acciones={
        <button type="button" className="boton boton--primario" onClick={() => abrir(null)}>
          <span aria-hidden="true">+</span> Nueva inscripcion
        </button>
      }
    >
      <Seo
        titulo="Gestion de inscripciones"
        descripcion="Panel de administracion de inscripciones de EduCampus."
        ruta="/panel/inscripciones"
        noIndexar
      />

      <section className="tarjeta">
        <div className="tarjeta__cuerpo">
          <div className="barra-herramientas">
            <div className="barra-herramientas__filtros">
              <CampoSelect
                id="filtrar-curso"
                etiqueta="Filtrar por curso"
                valor={filtroCurso}
                onCambio={setFiltroCurso}
                placeholder="Todos los cursos"
                opciones={cursos.map((c) => ({ valor: String(c.id), texto: c.nombre }))}
              />
            </div>
            <p style={{ margin: 0, color: "var(--texto-suave)", fontSize: "0.9rem" }}>
              {visibles.length} de {inscripciones.length} inscripciones
            </p>
          </div>

          {cargando && <Cargador texto="Cargando inscripciones..." />}
          {errorCarga && <Aviso tipo="error">{errorCarga}</Aviso>}

          {!cargando && !errorCarga && (
            <div className="tabla-scroll">
              <table className="tabla">
                <caption>Inscripciones registradas en el sistema</caption>
                <thead>
                  <tr>
                    <th scope="col">#</th>
                    <th scope="col">Estudiante</th>
                    <th scope="col">Curso</th>
                    <th scope="col">Fecha</th>
                    <th scope="col">Estado</th>
                    <th scope="col">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {visibles.length === 0 && (
                    <tr>
                      <td colSpan={6} className="tabla__vacia">
                        Aun no hay inscripciones registradas para este filtro.
                      </td>
                    </tr>
                  )}

                  {visibles.map((i) => (
                    <tr key={i.id}>
                      <td>{i.id}</td>
                      <td>
                        <strong>{nombreEstudiante(i.estudianteId)}</strong>
                      </td>
                      <td>{nombreCurso(i.cursoId)}</td>
                      <td>{formatearFecha(i.fecha)}</td>
                      <td>
                        <Etiqueta variante={VARIANTE[i.estado]}>{i.estado}</Etiqueta>
                      </td>
                      <td>
                        <div className="tabla__acciones">
                          <button type="button" className="boton boton--secundario boton--sm" onClick={() => abrir(i)}>
                            Editar
                          </button>
                          <button type="button" className="boton boton--peligro boton--sm" onClick={() => setPorEliminar(i)}>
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
        titulo={enEdicion ? "Editar inscripcion" : "Registrar nueva inscripcion"}
        onCerrar={() => !guardando && setModalAbierto(false)}
      >
        <form onSubmit={guardar} noValidate>
          {Object.keys(errores).length > 0 && <Aviso tipo="error">Revisa los campos marcados en rojo.</Aviso>}

          <CampoSelect
            id="ins-estudiante"
            etiqueta="Estudiante"
            requerido
            valor={String(formulario.estudianteId || "")}
            onCambio={(v) => setFormulario((f) => ({ ...f, estudianteId: Number(v) }))}
            error={errores.estudianteId}
            placeholder="Selecciona un estudiante"
            opciones={estudiantes.map((e) => ({ valor: String(e.id), texto: `${e.apellidos}, ${e.nombres}` }))}
          />

          <CampoSelect
            id="ins-curso"
            etiqueta="Curso"
            requerido
            valor={String(formulario.cursoId || "")}
            onCambio={(v) => setFormulario((f) => ({ ...f, cursoId: Number(v) }))}
            error={errores.cursoId}
            placeholder="Selecciona un curso"
            opciones={cursos.map((c) => ({ valor: String(c.id), texto: `${c.nombre} (${c.modalidad})` }))}
          />

          <div className="rejilla-campos">
            <CampoTexto
              id="ins-fecha"
              etiqueta="Fecha de inscripcion"
              tipo="date"
              requerido
              valor={formulario.fecha}
              onCambio={(v) => setFormulario((f) => ({ ...f, fecha: v }))}
              error={errores.fecha}
            />

            <CampoSelect
              id="ins-estado"
              etiqueta="Estado"
              requerido
              valor={formulario.estado}
              onCambio={(v) => setFormulario((f) => ({ ...f, estado: v as EstadoInscripcion }))}
              error={errores.estado}
              opciones={ESTADOS_INSCRIPCION.map((e) => ({ valor: e, texto: e }))}
            />
          </div>

          <div className="modal__pie" style={{ padding: "0.8rem 0 0", borderTop: "1px solid var(--borde)" }}>
            <button type="button" className="boton boton--secundario" onClick={() => setModalAbierto(false)} disabled={guardando}>
              Cancelar
            </button>
            <button type="submit" className="boton boton--primario" disabled={guardando}>
              {guardando ? "Guardando..." : enEdicion ? "Guardar cambios" : "Registrar inscripcion"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmarDialogo
        abierto={porEliminar !== null}
        titulo="Eliminar inscripcion"
        mensaje="Se eliminara el registro de inscripcion seleccionado. Esta accion no se puede deshacer."
        procesando={eliminando}
        onConfirmar={confirmarEliminacion}
        onCancelar={() => setPorEliminar(null)}
      />
    </LayoutPanel>
  );
}
