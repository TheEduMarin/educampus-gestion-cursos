import { useEffect } from "react";

interface Props {
  /** Titulo propio de la pagina; se completa con el nombre del sitio. */
  titulo: string;
  descripcion: string;
  /** Ruta canonica relativa, por ejemplo "/cursos". */
  ruta?: string;
  imagen?: string;
  /** Evita que buscadores indexen rutas privadas. */
  noIndexar?: boolean;
}

const NOMBRE_SITIO = "EduCampus | Instituto Tecnologico";
const IMAGEN_POR_DEFECTO = "/og-educampus.svg";

/** Crea o actualiza una etiqueta <meta> del documento. */
function meta(atributo: "name" | "property", clave: string, contenido: string) {
  let etiqueta = document.head.querySelector<HTMLMetaElement>(`meta[${atributo}="${clave}"]`);
  if (!etiqueta) {
    etiqueta = document.createElement("meta");
    etiqueta.setAttribute(atributo, clave);
    document.head.appendChild(etiqueta);
  }
  etiqueta.setAttribute("content", contenido);
}

/**
 * Gestiona el SEO por pagina: titulo dinamico, meta description,
 * Open Graph, Twitter Card, canonical y control de indexacion.
 */
export default function Seo({ titulo, descripcion, ruta = "/", imagen = IMAGEN_POR_DEFECTO, noIndexar = false }: Props) {
  useEffect(() => {
    const tituloCompleto = `${titulo} | EduCampus`;
    const url = `${window.location.origin}${ruta}`;
    const urlImagen = `${window.location.origin}${imagen}`;

    document.title = tituloCompleto;

    meta("name", "description", descripcion);
    meta("name", "robots", noIndexar ? "noindex, nofollow" : "index, follow");
    meta("name", "author", "Eduardo Marin Espinoza");

    meta("property", "og:type", "website");
    meta("property", "og:site_name", NOMBRE_SITIO);
    meta("property", "og:title", tituloCompleto);
    meta("property", "og:description", descripcion);
    meta("property", "og:url", url);
    meta("property", "og:image", urlImagen);
    meta("property", "og:locale", "es_BO");

    meta("name", "twitter:card", "summary_large_image");
    meta("name", "twitter:title", tituloCompleto);
    meta("name", "twitter:description", descripcion);
    meta("name", "twitter:image", urlImagen);

    let canonico = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonico) {
      canonico = document.createElement("link");
      canonico.rel = "canonical";
      document.head.appendChild(canonico);
    }
    canonico.href = url;
  }, [titulo, descripcion, ruta, imagen, noIndexar]);

  return null;
}
