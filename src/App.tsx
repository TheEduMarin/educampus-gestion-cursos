import { AuthProvider } from "./context/AuthContext";
import { NotificacionProvider } from "./context/NotificacionContext";
import Notificaciones from "./components/Notificaciones";
import AppRoutes from "./routes/AppRoutes";

/** Raiz de la aplicacion: proveedores globales y enrutador. */
export default function App() {
  return (
    <NotificacionProvider>
      <AuthProvider>
        <AppRoutes />
        <Notificaciones />
      </AuthProvider>
    </NotificacionProvider>
  );
}
