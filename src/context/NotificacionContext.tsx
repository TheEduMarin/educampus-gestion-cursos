import { createContext, useCallback, useMemo, useState } from "react";
import type { ReactNode } from "react";

export type TipoNotificacion = "ok" | "error" | "info";

export interface Notificacion {
  id: number;
  tipo: TipoNotificacion;
  texto: string;
}

interface ValorNotificaciones {
  notificaciones: Notificacion[];
  notificar: (texto: string, tipo?: TipoNotificacion) => void;
  descartar: (id: number) => void;
}

// eslint-disable-next-line react-refresh/only-export-components
export const NotificacionContext = createContext<ValorNotificaciones | null>(null);

let contador = 0;

/** Mensajes de exito y error centralizados para toda la aplicacion. */
export function NotificacionProvider({ children }: { children: ReactNode }) {
  const [notificaciones, setNotificaciones] = useState<Notificacion[]>([]);

  const descartar = useCallback((id: number) => {
    setNotificaciones((previas) => previas.filter((n) => n.id !== id));
  }, []);

  const notificar = useCallback(
    (texto: string, tipo: TipoNotificacion = "ok") => {
      const id = ++contador;
      setNotificaciones((previas) => [...previas, { id, tipo, texto }]);
      window.setTimeout(() => descartar(id), 4500);
    },
    [descartar]
  );

  const valor = useMemo(() => ({ notificaciones, notificar, descartar }), [notificaciones, notificar, descartar]);

  return <NotificacionContext.Provider value={valor}>{children}</NotificacionContext.Provider>;
}
