import { Link } from "react-router-dom";

/** Identidad visual reutilizada en cabecera, panel y pie. */
export default function Marca({ a = "/" }: { a?: string }) {
  return (
    <Link to={a} className="marca">
      <span className="marca__icono" aria-hidden="true">
        EC
      </span>
      <span className="marca__texto">
        EduCampus
        <small>Instituto Tecnologico</small>
      </span>
    </Link>
  );
}
