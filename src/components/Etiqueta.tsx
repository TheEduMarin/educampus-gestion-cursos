import type { ReactNode } from "react";

type Variante = "neutra" | "ok" | "aviso" | "peligro";

/** Pildora de estado reutilizada en tablas y tarjetas. */
export default function Etiqueta({ variante = "neutra", children }: { variante?: Variante; children: ReactNode }) {
  return <span className={`etiqueta etiqueta--${variante}`}>{children}</span>;
}
