/** Errores de validacion indexados por campo: { nombre: "mensaje" } */
export type ErroresValidacion = Record<string, string>;

const RE_EMAIL = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;
const RE_FECHA = /^\d{4}-\d{2}-\d{2}$/;
const RE_TELEFONO = /^[0-9+\s-]{7,15}$/;

export function texto(valor: unknown, campo: string, min: number, max: number, errores: ErroresValidacion) {
  const v = typeof valor === "string" ? valor.trim() : "";
  if (!v) errores[campo] = "Este campo es obligatorio";
  else if (v.length < min) errores[campo] = `Debe tener al menos ${min} caracteres`;
  else if (v.length > max) errores[campo] = `No debe superar los ${max} caracteres`;
  return v;
}

export function numero(valor: unknown, campo: string, min: number, max: number, errores: ErroresValidacion) {
  const n = Number(valor);
  if (valor === "" || valor === null || valor === undefined || Number.isNaN(n)) {
    errores[campo] = "Debe ser un valor numerico";
    return 0;
  }
  if (n < min || n > max) errores[campo] = `Debe estar entre ${min} y ${max}`;
  return n;
}

export function email(valor: unknown, campo: string, errores: ErroresValidacion) {
  const v = typeof valor === "string" ? valor.trim() : "";
  if (!v) errores[campo] = "Este campo es obligatorio";
  else if (!RE_EMAIL.test(v)) errores[campo] = "Formato de correo invalido";
  return v;
}

export function telefono(valor: unknown, campo: string, errores: ErroresValidacion) {
  const v = typeof valor === "string" ? valor.trim() : "";
  if (!v) errores[campo] = "Este campo es obligatorio";
  else if (!RE_TELEFONO.test(v)) errores[campo] = "Solo numeros, entre 7 y 15 digitos";
  return v;
}

export function fecha(valor: unknown, campo: string, errores: ErroresValidacion) {
  const v = typeof valor === "string" ? valor.trim() : "";
  if (!v) errores[campo] = "Este campo es obligatorio";
  else if (!RE_FECHA.test(v)) errores[campo] = "Use el formato AAAA-MM-DD";
  return v;
}

export function opcion<T extends string>(valor: unknown, campo: string, validas: readonly T[], errores: ErroresValidacion): T {
  const v = String(valor ?? "") as T;
  if (!validas.includes(v)) errores[campo] = `Valor no permitido. Opciones: ${validas.join(", ")}`;
  return v;
}
