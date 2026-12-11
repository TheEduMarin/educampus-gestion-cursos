import type { ReactNode } from "react";

interface PropsBase {
  id: string;
  etiqueta: string;
  error?: string;
  ayuda?: string;
  requerido?: boolean;
}

/** Envoltorio comun: label asociado, texto de ayuda y mensaje de error. */
function Contenedor({ id, etiqueta, error, ayuda, requerido, children }: PropsBase & { children: ReactNode }) {
  return (
    <div className="campo">
      <label className="campo__etiqueta" htmlFor={id}>
        {etiqueta}
        {requerido && (
          <span className="campo__requerido" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {ayuda && !error && (
        <span className="campo__ayuda" id={`${id}-ayuda`}>
          {ayuda}
        </span>
      )}
      {error && (
        <span className="campo__error" id={`${id}-error`} role="alert">
          {error}
        </span>
      )}
    </div>
  );
}

/** Atributos de accesibilidad compartidos por todos los controles. */
function accesibilidad({ id, error, ayuda }: PropsBase) {
  return {
    id,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-error` : ayuda ? `${id}-ayuda` : undefined,
  } as const;
}

interface PropsTexto extends PropsBase {
  valor: string;
  onCambio: (valor: string) => void;
  tipo?: "text" | "email" | "password" | "date" | "tel";
  placeholder?: string;
  autoComplete?: string;
}

export function CampoTexto({ valor, onCambio, tipo = "text", placeholder, autoComplete, ...base }: PropsTexto) {
  return (
    <Contenedor {...base}>
      <input
        {...accesibilidad(base)}
        className="campo__control"
        type={tipo}
        value={valor}
        placeholder={placeholder}
        autoComplete={autoComplete}
        onChange={(e) => onCambio(e.target.value)}
      />
    </Contenedor>
  );
}

interface PropsNumero extends PropsBase {
  valor: number | "";
  onCambio: (valor: number | "") => void;
  min?: number;
  max?: number;
  paso?: number;
}

export function CampoNumero({ valor, onCambio, min, max, paso = 1, ...base }: PropsNumero) {
  return (
    <Contenedor {...base}>
      <input
        {...accesibilidad(base)}
        className="campo__control"
        type="number"
        value={valor}
        min={min}
        max={max}
        step={paso}
        onChange={(e) => onCambio(e.target.value === "" ? "" : Number(e.target.value))}
      />
    </Contenedor>
  );
}

interface PropsArea extends PropsBase {
  valor: string;
  onCambio: (valor: string) => void;
  filas?: number;
}

export function CampoArea({ valor, onCambio, filas = 4, ...base }: PropsArea) {
  return (
    <Contenedor {...base}>
      <textarea
        {...accesibilidad(base)}
        className="campo__control"
        rows={filas}
        value={valor}
        onChange={(e) => onCambio(e.target.value)}
      />
    </Contenedor>
  );
}

interface PropsSelect<T extends string | number> extends PropsBase {
  valor: T;
  onCambio: (valor: string) => void;
  opciones: { valor: T; texto: string }[];
  placeholder?: string;
}

export function CampoSelect<T extends string | number>({ valor, onCambio, opciones, placeholder, ...base }: PropsSelect<T>) {
  return (
    <Contenedor {...base}>
      <select {...accesibilidad(base)} className="campo__control" value={valor} onChange={(e) => onCambio(e.target.value)}>
        {placeholder && <option value="">{placeholder}</option>}
        {opciones.map((o) => (
          <option key={o.valor} value={o.valor}>
            {o.texto}
          </option>
        ))}
      </select>
    </Contenedor>
  );
}

interface PropsCheck {
  id: string;
  etiqueta: string;
  valor: boolean;
  onCambio: (valor: boolean) => void;
  ayuda?: string;
}

export function CampoCheck({ id, etiqueta, valor, onCambio, ayuda }: PropsCheck) {
  return (
    <div className="campo">
      <div className="campo--check">
        <input
          id={id}
          type="checkbox"
          checked={valor}
          onChange={(e) => onCambio(e.target.checked)}
          aria-describedby={ayuda ? `${id}-ayuda` : undefined}
        />
        <label htmlFor={id}>{etiqueta}</label>
      </div>
      {ayuda && (
        <span className="campo__ayuda" id={`${id}-ayuda`}>
          {ayuda}
        </span>
      )}
    </div>
  );
}
