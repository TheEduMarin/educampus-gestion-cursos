import { useEffect, useRef } from "react";
import type { ReactNode } from "react";

interface Props {
  titulo: string;
  abierto: boolean;
  onCerrar: () => void;
  children: ReactNode;
  pie?: ReactNode;
}

/**
 * Dialogo accesible: cierra con Escape, bloquea el scroll de fondo
 * y devuelve el foco al elemento que lo abrio.
 */
export default function Modal({ titulo, abierto, onCerrar, children, pie }: Props) {
  const contenedor = useRef<HTMLDivElement>(null);
  const focoPrevio = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!abierto) return;

    focoPrevio.current = document.activeElement as HTMLElement;
    document.body.style.overflow = "hidden";

    const alPresionar = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCerrar();
    };
    document.addEventListener("keydown", alPresionar);

    contenedor.current?.querySelector<HTMLElement>("input, select, textarea, button")?.focus();

    return () => {
      document.removeEventListener("keydown", alPresionar);
      document.body.style.overflow = "";
      focoPrevio.current?.focus();
    };
  }, [abierto, onCerrar]);

  if (!abierto) return null;

  return (
    <div
      className="modal-fondo"
      onMouseDown={(e) => e.target === e.currentTarget && onCerrar()}
    >
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="titulo-modal" ref={contenedor}>
        <div className="modal__cabecera">
          <h2 className="modal__titulo" id="titulo-modal">
            {titulo}
          </h2>
          <button type="button" className="modal__cerrar" onClick={onCerrar} aria-label="Cerrar ventana">
            ×
          </button>
        </div>
        <div className="modal__cuerpo">{children}</div>
        {pie && <div className="modal__pie">{pie}</div>}
      </div>
    </div>
  );
}
