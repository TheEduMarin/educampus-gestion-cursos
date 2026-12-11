import { useState } from "react";
import type { FormEvent } from "react";

import Aviso from "./Aviso";
import { CampoSelect, CampoTexto } from "./Campo";
import type { DatosEstudiante, Estudiante } from "../types";

const SEMESTRES = [
  "Primer semestre",
  "Segundo semestre",
  "Tercer semestre",
  "Cuarto semestre",
  "Quinto semestre",
  "Sexto semestre",
];

interface Props {
  estudiante: Estudiante | null;
  enviando: boolean;
  erroresServidor?: Record<string, string>;
  onGuardar: (datos: DatosEstudiante) => void;
  onCancelar: () => void;
}

const VACIO: DatosEstudiante = { nombres: "", apellidos: "", email: "", telefono: "", semestre: "" };

function validar(f: DatosEstudiante): Record<string, string> {
  const e: Record<string, string> = {};

  if (!f.nombres.trim()) e.nombres = "Los nombres son obligatorios";
  else if (f.nombres.trim().length < 3) e.nombres = "Debe tener al menos 3 caracteres";

  if (!f.apellidos.trim()) e.apellidos = "Los apellidos son obligatorios";
  else if (f.apellidos.trim().length < 3) e.apellidos = "Debe tener al menos 3 caracteres";

  if (!f.email.trim()) e.email = "El correo es obligatorio";
  else if (!/^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(f.email.trim())) e.email = "Formato de correo invalido";

  if (!f.telefono.trim()) e.telefono = "El telefono es obligatorio";
  else if (!/^[0-9+\s-]{7,15}$/.test(f.telefono.trim())) e.telefono = "Solo numeros, entre 7 y 15 digitos";

  if (!f.semestre) e.semestre = "Selecciona el semestre";

  return e;
}

/** Formulario de alta y edicion de estudiantes. */
export default function EstudianteFormulario({ estudiante, enviando, erroresServidor, onGuardar, onCancelar }: Props) {
  const [f, setF] = useState<DatosEstudiante>(estudiante ? { ...estudiante } : VACIO);
  const [errores, setErrores] = useState<Record<string, string>>({});

  const actualizar = (campo: keyof DatosEstudiante, valor: string) => {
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
      nombres: f.nombres.trim(),
      apellidos: f.apellidos.trim(),
      email: f.email.trim().toLowerCase(),
      telefono: f.telefono.trim(),
      semestre: f.semestre,
    });
  };

  const error = (campo: string) => errores[campo] ?? erroresServidor?.[campo];

  return (
    <form onSubmit={enviar} noValidate>
      {Object.keys(errores).length > 0 && <Aviso tipo="error">Revisa los campos marcados en rojo.</Aviso>}

      <div className="rejilla-campos">
        <CampoTexto id="est-nombres" etiqueta="Nombres" requerido valor={f.nombres} onCambio={(v) => actualizar("nombres", v)} error={error("nombres")} />
        <CampoTexto id="est-apellidos" etiqueta="Apellidos" requerido valor={f.apellidos} onCambio={(v) => actualizar("apellidos", v)} error={error("apellidos")} />
        <CampoTexto id="est-email" etiqueta="Correo electronico" tipo="email" requerido valor={f.email} onCambio={(v) => actualizar("email", v)} error={error("email")} placeholder="nombre@estudiante.edu" />
        <CampoTexto id="est-telefono" etiqueta="Telefono" tipo="tel" requerido valor={f.telefono} onCambio={(v) => actualizar("telefono", v)} error={error("telefono")} ayuda="Entre 7 y 15 digitos." />
        <div className="campo--ancho">
          <CampoSelect
            id="est-semestre"
            etiqueta="Semestre"
            requerido
            valor={f.semestre}
            onCambio={(v) => actualizar("semestre", v)}
            error={error("semestre")}
            placeholder="Selecciona un semestre"
            opciones={SEMESTRES.map((s) => ({ valor: s, texto: s }))}
          />
        </div>
      </div>

      <div className="modal__pie" style={{ padding: "0.8rem 0 0", borderTop: "1px solid var(--borde)" }}>
        <button type="button" className="boton boton--secundario" onClick={onCancelar} disabled={enviando}>
          Cancelar
        </button>
        <button type="submit" className="boton boton--primario" disabled={enviando}>
          {enviando ? "Guardando..." : estudiante ? "Guardar cambios" : "Registrar estudiante"}
        </button>
      </div>
    </form>
  );
}
