import type { ReactNode } from "react";
import Navbar from "./Navbar";
import Footer from "./Footer";

/** Estructura de las paginas publicas: cabecera, contenido y pie. */
export default function LayoutPublico({ children }: { children: ReactNode }) {
  return (
    <div className="pagina">
      <a className="saltar-al-contenido" href="#contenido">
        Saltar al contenido principal
      </a>
      <Navbar />
      <main id="contenido">{children}</main>
      <Footer />
    </div>
  );
}
