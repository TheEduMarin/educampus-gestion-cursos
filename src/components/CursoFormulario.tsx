import { useState } from "react";
import type { FormEvent } from "react";

import Aviso from "./Aviso";
import { CampoArea, CampoCheck, CampoNumero, CampoSelect, CampoTexto } from "./Campo";
import { MODALIDADES } from "../types";
import type { Curso, DatosCurso, Modalidad } from "../types";

interface Props {
  /** Curso a editar; si es null el formulario funciona en modo alta. */
  curso: Curso | null;
  enviando: boolean;
  erroresServidor?: Record<string, string>;
  onGuardar: (datos: DatosCurso) => void;
  onCancelar: () => void;
}

type Formulario = {
  nombre: string;
  descripcion: string;
  categoria: string;
  modalidad: Modalidad;
  duracionHoras: number | "";
  cupo: number | "";
  precio: number | "";
  docente: string;
  fechaInicio: string;
  publicado: boolean;
};

const VACIO: Formulario = {
  nombre: "",
  descripcion: "",
  categoria: "",
  modalidad: "Presencial",
  duracionHoras: "",
  cupo: "",
  precio: "",
  docente: "",
  fechaInicio: "",
  publicado: true,
};

/** Reglas de validacion equivalentes a las que aplica la API. */
function validar(f: Formulario): Record<string, string> {
  const e: Record<string, string> = {};

  if (!f.nombre.trim()) e.nombre = "El nombre del curso es obligatorio";
  else if (f.nombre.trim().length < 5) e.nombre = "Debe tener al menos 5 caracteres";
  else if (f.nombre.trim().length > 150) e.nombre = "No debe superar los 150 caracteres";

  if (!f.descripcion.trim()) e.descripcion = "La descripcion es obligatoria";
  else if (f.descripcion.trim().length < 20) e.descripcion = "Describe el curso con al menos 20 caracteres";
  else if (f.descripcion.trim().length > 500) e.descripcion = "No debe superar los 500 caracteres";

  if (!f.categoria.trim()) e.categoria = "La categoria es obligatoria";
  else if (f.categoria.trim().length < 3) e.categoria = "Debe tener al menos 3 caracteres";

  if (!MODALIDADES.includes(f.modalidad)) e.modalidad = "Selecciona una modalidad valida";

  if (f.duracionHoras === "") e.duracionHoras = "Indica la carga horaria";
  else if (f.duracionHoras < 1 || f.duracionHoras > 500) e.duracionHoras = "Debe estar entre 1 y 500 horas";

  if (f.cupo === "") e.cupo = "Indica el cupo maximo";
  else if (f.cupo < 1 || f.cupo > 500) e.cupo = "Debe estar entre 1 y 500 estudiantes";

  if (f.precio === "") e.precio = "Indica la inversion del curso";
  else if (f.precio < 0) e.precio = "No puede ser negativo";

  if (!f.docente.trim()) e.docente = "El docente asignado es obligatorio";
  else if (f.docente.trim().length < 5) e.docente = "Escribe nombre y apellido";

  if (!f.fechaInicio) e.fechaInicio = "La fecha de inicio es obligatoria";
  else if (!/^\d{4}-\d{2}-\d{2}$/.test(f.fechaInicio)) e.fechaInicio = "Use el formato AAAA-MM-DD";

  return e;
}

/** Formulario compartido por las operaciones de alta (POST) y edicion (PUT). */
export default function CursoFormulario({ curso, enviando, erroresServidor, onGuardar, onCancelar }: Props) {
  const [f, setF] = useState<Formulario>(curso ? { ...curso } : VACIO);
  const [errores, setErrores] = useState<Record<string, string>>({});

  const actualizar = <C extends keyof Formulario>(campo: C, valor: Formulario[C]) => {
    setF((previo) => ({ ...previo, [campo]: valor }));
    setErrores((previos) => {
      const { [campo]: _descartado, ...resto } = previos;
      return resto;
    });
  };

  const enviar = (evento: FormEvent) => {
    evento.preventDefault();

    const encontrados = validar(f);
    setErrores(encontrados);
    if (Object.keys(encontrados).length > 0) return;

    onGuardar({
      nombre: f.nombre.trim(),
      descripcion: f.descripcion.trim(),
      categoria: f.categoria.trim(),
      modalidad: f.modalidad,
      duracionHoras: Number(f.duracionHoras),
      cupo: Number(f.cupo),
      precio: Number(f.precio),
      docente: f.docente.trim(),
      fechaInicio: f.fechaInicio,
      publicado: f.publicado,
    });
  };

  const error = (campo: string) => errores[campo] ?? erroresServidor?.[campo];
  const hayErrores = Object.keys(errores).length > 0;

  return (
    <form onSubmit={enviar} noValidate id="formulario-curso">
      {hayErrores && <Aviso tipo="error">Hay campos con errores. Revisa los mensajes en rojo.</Aviso>}

      <CampoTexto
        id="curso-nombre"
        etiqueta="Nombre del curso"
        requerido
        valor={f.nombre}
        onCambio={(v) => actualizar("nombre", v)}
        error={error("nombre")}
        ayuda="Entre 5 y 150 caracteres."
      />

      <CampoArea
        id="curso-descripcion"
        etiqueta="Descripcion"
        requerido
        valor={f.descripcion}
        onCambio={(v) => actualizar("descripcion", v)}
        error={error("descripcion")}
        ayuda={`${f.descripcion.trim().length}/500 caracteres (minimo 20).`}
      />

      <div className="rejilla-campos">
        <CampoTexto
          id="curso-categoria"
          etiqueta="Categoria"
          requerido
          valor={f.categoria}
          onCambio={(v) => actualizar("categoria", v)}
          error={error("categoria")}
          placeholder="Desarrollo de Software"
        />

        <CampoSelect
          id="curso-modalidad"
          etiqueta="Modalidad"
          requerido
          valor={f.modalidad}
          onCambio={(v) => actualizar("modalidad", v as Modalidad)}
          error={error("modalidad")}
          opciones={MODALIDADES.map((m) => ({ valor: m, texto: m }))}
        />

        <CampoNumero
          id="curso-duracion"
          etiqueta="Duracion (horas)"
          requerido
          min={1}
          max={500}
          valor={f.duracionHoras}
          onCambio={(v) => actualizar("duracionHoras", v)}
          error={error("duracionHoras")}
        />

        <CampoNumero
          id="curso-cupo"
          etiqueta="Cupo maximo"
          requerido
          min={1}
          max={500}
          valor={f.cupo}
          onCambio={(v) => actualizar("cupo", v)}
          error={error("cupo")}
        />

        <CampoNumero
          id="curso-precio"
          etiqueta="Inversion (Bs)"
          requerido
          min={0}
          paso={10}
          valor={f.precio}
          onCambio={(v) => actualizar("precio", v)}
          error={error("precio")}
        />

        <CampoTexto
          id="curso-fecha"
          etiqueta="Fecha de inicio"
          tipo="date"
          requerido
          valor={f.fechaInicio}
          onCambio={(v) => actualizar("fechaInicio", v)}
          error={error("fechaInicio")}
        />

        <div className="campo--ancho">
          <CampoTexto
            id="curso-docente"
            etiqueta="Docente asignado"
            requerido
            valor={f.docente}
            onCambio={(v) => actualizar("docente", v)}
            error={error("docente")}
            placeholder="Maria Fernanda Lopez"
          />
        </div>
      </div>

      <CampoCheck
        id="curso-publicado"
        etiqueta="Publicar en el catalogo publico"
        valor={f.publicado}
        onCambio={(v) => actualizar("publicado", v)}
        ayuda="Los cursos sin publicar solo son visibles dentro de la plataforma."
      />

      <div className="modal__pie" style={{ padding: "0.8rem 0 0", borderTop: "1px solid var(--borde)" }}>
        <button type="button" className="boton boton--secundario" onClick={onCancelar} disabled={enviando}>
          Cancelar
        </button>
        <button type="submit" className="boton boton--primario" disabled={enviando}>
          {enviando ? "Guardando..." : curso ? "Guardar cambios" : "Crear curso"}
        </button>
      </div>
    </form>
  );
}
