import type { ReactNode } from "react";

interface Props {
  tipo?: "error" | "ok" | "info";
  children: ReactNode;
}

/** Mensaje en linea para errores de formulario o informacion contextual. */
export default function Aviso({ tipo = "info", children }: Props) {
  return (
    <p className={`aviso aviso--${tipo}`} role={tipo === "error" ? "alert" : "status"}>
      <span aria-hidden="true">{tipo === "error" ? "⚠" : tipo === "ok" ? "✓" : "ℹ"}</span>
      <span>{children}</span>
    </p>
  );
}
