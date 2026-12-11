import { useNotificacion } from "../hooks/useNotificacion";

/** Pila de mensajes flotantes de exito y error. */
export default function Notificaciones() {
  const { notificaciones, descartar } = useNotificacion();

  if (notificaciones.length === 0) return null;

  return (
    <div className="notificaciones" aria-live="polite" aria-atomic="false">
      {notificaciones.map((n) => (
        <div key={n.id} className={`notificacion notificacion--${n.tipo}`} role={n.tipo === "error" ? "alert" : "status"}>
          <span aria-hidden="true">{n.tipo === "error" ? "⚠" : n.tipo === "ok" ? "✓" : "ℹ"}</span>
          <span className="notificacion__texto">{n.texto}</span>
          <button type="button" className="notificacion__cerrar" onClick={() => descartar(n.id)} aria-label="Cerrar notificacion">
            ×
          </button>
        </div>
      ))}
    </div>
  );
}
