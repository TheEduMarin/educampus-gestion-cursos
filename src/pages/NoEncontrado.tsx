import { Link } from "react-router-dom";
import LayoutPublico from "../components/LayoutPublico";
import Seo from "../components/Seo";

/** Pagina 404 para cualquier ruta no declarada en el enrutador. */
export default function NoEncontrado() {
  return (
    <LayoutPublico>
      <Seo
        titulo="Pagina no encontrada"
        descripcion="La pagina que buscas no existe o fue movida. Vuelve al inicio de EduCampus para seguir navegando."
        ruta="/404"
        noIndexar
      />

      <section className="error404">
        <div>
          <p className="error404__codigo">404</p>
          <h1>Esta pagina no existe</h1>
          <p>
            La direccion que ingresaste no corresponde a ninguna seccion de EduCampus. Puede que el
            enlace este desactualizado o que haya un error de escritura.
          </p>
          <div className="error404__acciones">
            <Link to="/" className="boton boton--primario">
              Volver al inicio
            </Link>
            <Link to="/login" className="boton boton--secundario">
              Ir a iniciar sesion
            </Link>
          </div>
        </div>
      </section>
    </LayoutPublico>
  );
}
